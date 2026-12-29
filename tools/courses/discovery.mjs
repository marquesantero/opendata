import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// Fixed portal sources only. Course files never supply executable code or URLs.
const read=name=>readFileSync(new URL('../../docs/'+name+'.js',import.meta.url),'utf8')
const {tracks,Study,modulesByCourse}=runInNewContext(
  ['curriculo','grade/edition','grade/study','modulos'].map(read).join('\n;')+'\n;({tracks,Study,modulesByCourse})')
const grades=runInNewContext(['base','01-data','02-code','03-storage','04-modeling','05-ingestion','06-processing','07-delivery','08-trust','09-security','10-infra','11-arch','12-product']
  .map(name=>read('grade/'+name)).join('\n;')+'\n;Object.values(syllabus)',{syllabus:{}})
const titles={
  sql:['SQL avançado no Databricks','Advanced Databricks SQL'],
  ingest:['Ingestão de dados','Data ingestion'],
  quality:['Qualidade de dados','Data quality'],
  model:['Modelagem de dados e métricas','Data modeling and metrics']
}
export function resources(lang){
  const n=Number(lang==='en')
  return {
    tracks:Object.entries(tracks).map(([id,row])=>({id,title:row[n],goal:row[2+n],units:Study.short[id].map(code=>({id:code,title:grades.flatMap(g=>g.units).find(u=>u.id===code)[lang][0]}))})),
    notebooks:Object.entries(modulesByCourse).map(([id,book])=>({
      id,title:titles[id][n],source:book.source[n],
      modules:book.modules.map(m=>({code:m[0],title:m[n+1],unit:Study.companion(id,m[0])}))
    }))
  }
}

export function describe(index){
  const {id,edition,title,goal,minutes,units}=index
  const extras=units.filter(u=>u.progressKey&&u.progressKey!==u.id).length
  const projects=units.filter(u=>u.id.startsWith('P')&&(!u.progressKey||u.id===u.progressKey)).length
  return {id,edition,title,goal,minutes,projects,extras,lessons:units.length-projects-extras}
}
export function discover(index,units,save){
  const {id,edition}=index
  const items=[]
  for(const {id:unit,title,progressKey} of index.units){
    items.push({unit,title,progressKey,type:progressKey&&progressKey!==unit?'practice':unit.startsWith('P')?'project':'lesson'})
    for(const b of units[unit]){
      // Only self-contained activities. Handoff requires evidence from earlier steps.
      if(!b.title||!(b.kind||['sql','python'].includes(b.type)||b.preset==='incident'))continue
      const tool=b.kind||b.type
      items.push({unit,title:b.title,type:'lab',activity:b.id,tool})
      save(id+'/'+edition+'/labs/'+unit+'-'+b.id,b)
    }
  }
  return {id,edition,items}
}
