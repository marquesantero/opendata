// An adapter for the reviewed Farol sources. No file name comes from a course.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

export const readPortal=name=>readFileSync(new URL('../../docs/'+name+'.js',import.meta.url),'utf8')
const files=['grade/base','mapa','grade/edition','grade/study','grade/notebook',
  ...['data','code','storage','modeling','ingestion','processing','delivery','trust','security','infra','arch','product']
    .map((name,i)=>'grade/'+String(i+1).padStart(2,'0')+'-'+name)]
const {syllabus,fields,Edition,Study,Notebook}=runInNewContext(files.map(readPortal).join('\n;')+'\n;({syllabus,fields,Edition,Study,Notebook})')
export const areas=fields.map(([key,pt,en],i)=>({key,pt,en,units:syllabus[key].units.map(u=>u.id),number:i+1}))
export const curriculum=new Map()
for(const area of areas){
  for(const u of syllabus[area.key].units){
    const project=u.id.startsWith('P')
    const [min,max]=Study.time(area.number-1,project)
    curriculum.set(u.id,{...u,area:area.number,min,max,optional:Edition.extensions.includes(u.id),
      checks:Notebook.criteria(u.id).map(String)})
  }
}
export function reference(id,lang){
  const u=curriculum.get(id)
  if(!u)return
  const [title,goal,practice,challenge,criteria]=u[lang]
  const order=[...curriculum.keys()]
  const next=curriculum.get(order[order.indexOf(id)+1])
  return {title,goal,practice,challenge,criteria,previous:u.requires,next:next&&{id:next.id,title:next[lang][0]}}
}
export function expand(manifest){
  const units=manifest.units.map(u=>{
    if(!u.workshop)return u
    const source=curriculum.get(u.id)
    if(!source||u.workshop!==true||Object.keys(u).sort().join(' ')!=='id status workshop')throw Error('Oficina inválida: '+u.id)
    const pair=n=>({pt:source.pt[n],en:source.en[n]})
    return {...u,minutes:source.max,title:pair(0),criteria:pair(4),requires:[...source.requires]}
  })
  return {...manifest,units}
}
