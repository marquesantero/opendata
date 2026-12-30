import {bucket,kinds,terms,toolNames} from '../../framework/search-index.mjs'
import {curriculum} from './syllabus.mjs'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// Fixed portal sources only. Course files never supply executable code or URLs.
const read=name=>readFileSync(new URL('../../docs/'+name+'.js',import.meta.url),'utf8')
const {tracks,Study,concepts,tasks,toolsByTopic,fields,phases,addShortTopics,shortQuestions,caseNotes,method,environments,progression}=runInNewContext(
  ['curriculo','mapa','grade/base','grade/edition','grade/study'].map(read).join('\n;')+'\n;({tracks,Study,concepts,tasks,toolsByTopic,fields,phases,addShortTopics,shortQuestions,caseNotes,method,environments,progression})')
export function paths(lang){
  const n=Number(lang==='en')
  return Object.entries(tracks).map(([id,row])=>({id,title:row[n],goal:row[2+n],
    units:Study.short[id].map(code=>({id:code,title:curriculum.get(code)[lang][0]}))}))
}

// Compile typed text and choices once per language. No executable course input.
export function pathContent(lang){
  const n=Number(lang==='en'),t=(pt,en)=>n?en:pt
  const topics={}
  addShortTopics((id,parent,title,body,keys,related,example)=>{topics[id]={title,body,example}},t)
  const quiz=shortQuestions(t)
  for(const [id,d] of Object.entries(concepts))topics[id]={title:d[n],body:d[2+n],example:d[4+n]}
  for(const [id,d] of Object.entries(tasks)){
    topics[id]={title:d[n],body:d[2+n]}
    quiz[id]=[d[4+n],d[6+n],d[8],d[9+n]]
  }
  for(const [id,[title,labels,correct,feedback]] of Object.entries(quiz)){
    if(!labels[correct]||labels.length!==feedback.length)throw Error('Invalid practice '+id)
    topics[id].quiz={title,correct,options:labels.map((label,i)=>({label,feedback:feedback[i]}))}
  }
  const paths=Object.fromEntries(Object.entries(tracks).map(([id,row])=>{
    if(row[6].some(code=>!Object.hasOwn(topics,code)))throw Error('Missing step '+id)
    return [id,{before:row[4+n],after:row[7+n],steps:row[6]}]
  }))
  const areas=fields.map((a,i)=>({id:a[0],title:a[1+n],phase:phases[Math.floor(i/3)][n],body:a[3+n],
    challenge:a[5+n],requires:a[7],paths:a[8],environment:environments[i][n],
    assessment:diagnostic(Study.questions[i],n)}))
  const guides=Object.values(toolsByTopic).map(d=>({title:d[0],goal:d[1+n],body:d[3+n],code:d[5],expected:d[6],url:d[7],topics:d[8]}))
  return {paths,topics,areas,guides,notes:caseNotes.map(row=>row[n]),method:method.map(row=>row[n]),
    phases:progression.map(row=>({title:row[0]+' · '+row[1+n],body:row[3+n]}))}
}

function diagnostic(q,n){
  const options=q.slice(2,4).map(value=>value.split('|')[n]??value)
  return {title:q[n],options,correct:q[4],review:q[5],feedback:q[6+n]}
}

export function describe(index){
  const {id,edition,title,goal,minutes,units}=index
  const extras=units.filter(u=>u.id==='X01').length
  const projects=units.filter(u=>u.id.startsWith('P')&&(!u.progressKey||u.id===u.progressKey)).length
  const graded=units.filter(u=>u.area)
  const hours=graded.length&&graded.every(u=>u.range)?[0,1].map(i=>Math.round(graded.reduce((n,u)=>n+u.range[i],0)/60)):undefined
  const optional=graded.filter(u=>u.optional).length
  return {id,edition,title,goal,minutes,hours,projects,extras,optional:optional||undefined,lessons:units.length-projects-extras-optional}
}
export function discover(index,units,save){
  const {id,edition}=index
  const items=[]
  for(const {id:unit,title,progressKey,optional} of index.units){
    items.push({unit,title,progressKey:progressKey??unit,optional:optional||undefined,type:unit==='X01'?'practice':unit.startsWith('P')?'project':'lesson'})
    for(const b of units[unit]){
      // Only self-contained activities. Handoff requires evidence from earlier steps.
      if(!b.title||!(b.kind||['sql','python','algorithm','collection','desk'].includes(b.type)||b.preset==='incident'||b.type==='logic'&&b.assessed))continue
      const tool=b.kind||b.type
      items.push({unit,title:b.title,type:'lab',activity:b.id,tool})
      save(id+'/'+edition+'/labs/'+unit+'-'+b.id,b)
    }
  }
  save(id+'/'+edition+'/outline',items.filter(i=>i.type!=='lab'))
  return {id,edition,items}
}

// Each lookup fetches only routing information and small, independently cacheable pages.
// The prefix of a partial word may occur anywhere, e.g. "culo" in "cálculo".
export function publishSearch(lang,catalog,groups,save){
  const t=(pt,en)=>lang==='pt'?pt:en
  const labels=kinds(t),tools=toolNames(t)
  const postings=Array.from({length:32},()=>new Map())
  const pages=[]
  for(const [i,group] of groups.entries()){
    const course=catalog[i],key=group.id+'/'+group.edition
    if(key!==course.id+'/'+course.edition)throw Error('Mismatched course index')
    const items=[{type:'course',title:course.title,body:course.goal},...group.items]
    for(let offset=0;offset<items.length;offset+=32){
      const page=items.slice(offset,offset+32)
      const id=pages.length
      pages.push({key,types:[...new Set(page.map(r=>r.type))]})
      save('page-'+id,page)
      const grams=new Set()
      for(const item of page){
        for(const word of terms(item,course,labels,tools).split(/\s+/)){
          for(let k=0;k<word.length-1;k++){
            grams.add(word.slice(k,k+2))
            if(k+2<word.length)grams.add(word.slice(k,k+3))
          }
        }
      }
      for(const gram of grams){
        const part=postings[bucket(gram)]
        if(!part.has(gram))part.set(gram,[])
        part.get(gram).push(id)
      }
    }
  }
  save('pages',pages)
  postings.forEach((map,n)=>save('keys-'+n,Object.fromEntries(map)))
}
