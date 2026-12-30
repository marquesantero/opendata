import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {requireField as check} from './edition.mjs'

// Only lesson text and editable code come from authors. The runtime, files,
// grading rules and allowed API endpoint are fixed by the platform.
const reference=['aulas/dados','sql/files','ingest/data','ingest/engine','ingest/lessons'].map(readPortal).join('\n;')
const {lessons,orders}=runInNewContext(reference+`
;({lessons:[0,1].map(IngestLessons.make),orders:farolData.orders.map(({order_id})=>({order_id}))})`,{TextEncoder})

export function compileIngest(source,id,lang,fields,local){
  const {type,mode,test}=source
  if(type==='ingest-note'){
    fields(source,'type mode')
    check(['trace','publish','delete','conflict','adapter'].includes(mode),'mode')
    return {type,id,mode,draft:true}
  }
  check(typeof test==='string'&&/^05\.0[1-6]-[1-4]$/.test(test),'test')
  const chapter=Number(test[4])
  const row=lessons[Number(lang==='en')][chapter-1][Number(test.at(-1))-1]
  fields(source,'type test hint'+(row.kind?' starter':'')+(row.solution?' solution':''))
  const block={type,id,test,assessed:!!row.kind,hint:local(source.hint),label:row.label}
  for(const field of ['panel','expected','extra','start','limit','correction','forget']){
    if(Object.hasOwn(row,field))block[field]=row[field]
  }
  if(row.kind){
    block.kind=row.kind==='py'?'python':'sql'
    block.starter=local(source.starter)
    if(row.solution)block.solution=local(source.solution)
    if(row.checks)block.check=row.checks
    block.previews=chapter===4||row.panel==='live'?[]:chapter===3?['orders.csv']:
      chapter===2?['A.jsonl','B.jsonl']:['events.jsonl',...(row.kind==='py'?['ingest.py']:[])]
  }
  return structuredClone(block)
}

export function ingestionData(){
  return `import {sqlFiles} from './sql-data.mjs'
const farolData={orders:${JSON.stringify(orders)}}
${readPortal('ingest/data')}
${readPortal('ingest/engine')}
export {Delivery}
export function workbench(t,Learning,sessionStorage){
${readPortal('ingest/bench')}
return IngestBench
}`
}

export function fieldLabs(){
  return `import {CaseFormat} from './join.mjs'
import {kitZip} from './zip.mjs'
export function fieldLabs(t,lang,url,location){
${readPortal('field/light/lab')}
${readPortal('field/porto/report')}
return {LabAccess,Porto}
}`
}
