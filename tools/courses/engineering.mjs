import {runInNewContext} from 'node:vm'
import {mkdirSync,writeFileSync,cpSync} from 'node:fs'
import {join} from 'node:path'
import {readPortal,areas,curriculum} from './syllabus.mjs'
import {requireField as check} from './edition.mjs'

// Reviewed simulator inputs. A course can choose a test, never a module or a URL.
const labs=[
  ['processing','Process','central',[]],
  ['delivery','Ops','estacao',['processing/engine','delivery/data']],
  ['trust','Quality','observatorio',['trust/data']],
  ['security','Security','ponte',[]],
  ['infra','Cloud','guindaste',['infra/data']],
  ['arch','Arch','radar',['infra/data']],
  ['product','Product','travessia',['trust/data','trust/engine','infra/data','arch/engine','product/data']]
]
const scripts=paths=>paths.map(readPortal).join('\n;\n')
const inputs=new Map(),resources=new Map()
for(const [name,prefix,,deps] of labs){
  const source=scripts(['locale','aulas/dados','sql/files','ingest/data','ingest/engine',...deps,name+'/engine',name+'/lessons'])
  const ref=runInNewContext(source+'\n;'+prefix+'Lessons',{TextEncoder})
  const localized=[ref.make(0),ref.make(1)]
  const ids=areas.find(a=>a.key===name).units
  ids.forEach((id,n)=>{
    localized[0][n].forEach((_,i)=>{
      const {checks}=curriculum.get(id)
      const delivery=checks.includes('delivery')&&i===3
      const reflection=!checks.length&&i===3
      inputs.set(id+'-'+(i+1),{name,unit:id,n,i,delivery,reflection,
        assessed:delivery||reflection||checks.includes(String(i)),rows:localized.map(r=>r[n][i])})
    })
  })
  resources.set(name,Object.fromEntries(['stream','auditSetup','run'].filter(k=>typeof ref[k]==='string').map(k=>[k,ref[k]])))
}
export function compileEngineering(source,id,lang,fields,local){
  const input=inputs.get(source.test)
  check(input,'test')
  const {name,unit,n,i,delivery,reflection,assessed,rows}=input
  const row=rows[Number(lang==='en')]
  fields(source,'type test hint'+(row.kind?' starter':'')+(row.solution?' solution':''))
  const block={type:'engineering',id,test:source.test,name,unit,n,i,delivery,reflection,assessed,
    hint:local(source.hint),label:row.label}
  for(const k of ['panel','memo','files','expected','extra'])if(Object.hasOwn(row,k))block[k]=row[k]
  if(row.memo)block.draft=true
  if(row.kind){
    block.kind=row.kind==='py'?'python':'sql'
    block.starter=local(source.starter)
    if(row.solution)block.solution=local(source.solution)
    if(row.checks)block.check=row.checks
  }
  return structuredClone(block)
}
export function packageLabs(destination,docs){
  const root=join(destination,'framework','engineering')
  mkdirSync(root,{recursive:true})
  const write=(file,s)=>writeFileSync(join(root,file+'.mjs'),s+'\n')
  const {orders}=runInNewContext(readPortal('aulas/dados')+'\n;farolData')
  write('orders','export const farolData='+JSON.stringify({orders}))
  for(const [name,prefix,asset,deps] of labs){
    const art=readPortal('assets/'+asset)
    const symbols={processing:'ProcessEngine',delivery:'Ops,jobFiles,ProcessEngine',trust:'Quality,qualitySuite',
      security:'Safeguards',infra:'CloudLab',arch:'Architecture',product:'Capstone,Architecture,Quality,productGuideEN,productKit'}
    write(name+'-data',`import {kitZip} from '../zip.mjs'
import {sqlFiles} from '../sql-data.mjs'
import {Delivery} from '../ingestion-data.mjs'
import {farolData} from './orders.mjs'
const ingestFiles=Delivery.files
${scripts([...deps,name+'/engine'])}
${art}
export const art=${art.match(/const (\w+Art)=/)[1]}.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
export const ${prefix}Lessons=${JSON.stringify(resources.get(name))}
export {${symbols[name]}}`)
    cpSync(join(docs,name,'course.css'),join(root,name+'.css'))
  }
}
