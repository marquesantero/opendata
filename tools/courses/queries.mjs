// Resolve the exercise against platform-owned DuckDB fixtures. Course authors
// supply SQL and prose, never a module path, loader or grading function.
import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {requireField as check} from './edition.mjs'
const data=runInNewContext(['aulas/dados','grade/base','sql/files','sql/lessons'].map(readPortal).join('\n;')+
  '\n;({...SqlLessons,units:[SqlLessons.make(0),SqlLessons.make(1)],review:fieldCases[2]})')
export const querySetup=data.setup
export function compileQuery(source,id,lang,fields,local){
  const en=Number(lang==='en')
  const {type,mode,test}=source
  if(type==='query-note'){
    fields(source,'type mode')
    check(['index','plan','prefix','strategies','handoff'].includes(mode),'mode')
    const note={type,id,mode,draft:true,assessed:mode==='handoff'}
    if(note.assessed)note.answer=data.review[2+en]
    return note
  }
  check(typeof test==='string'&&/^(03\.0[2-8]|P03)-[1-4]$/.test(test),'test')
  const item=data.units[en][test.startsWith('P')?8:Number(test[4])-1][Number(test.at(-1))-1]
  const linked=item.scenario==='report'
  const keys=['answer','moreSQL','moreLabel','switchLabel'].filter(k=>item[k])
  fields(source,['type','test','hint',linked?'shared':'starter',...keys].join(' '))
  const b={type,id,test,kind:'sql',assessed:true,hint:local(source.hint)}
  if(linked){
    check(source.shared==='sales','shared')
    b.shared=source.shared
  }else b.starter=local(source.starter)
  for(const k of keys)b[k]=local(source[k])
  for(const k of ['expected','baseline','visual','extra','tie','failure','moreExpected','scenario']){
    if(Object.hasOwn(item,k))b[k]=item[k]
  }
  const labels=rows=>rows.map(([label,...rest])=>[label.split('|')[en],...rest])
  if(item.scenario)b.scenariosSQL=labels(data.scenarios)
  if(item.sessions)b.actions=labels(data.sessionActions)
  return JSON.parse(JSON.stringify(b))
}

export function linkQueries(parts){
  for(const [i,b] of parts.entries()){
    const before=(test,id)=>parts.slice(0,i).find(p=>p.type==='query'&&p.test===test&&p.id===id)
    if(b.type==='query'&&b.shared){
      const sales=before('P03-1',b.shared)
      check(sales,'P03 · shared')
      b.starter=sales.starter
    }
    if(b.type!=='query-note'||!b.assessed)continue
    const note=parts.slice(0,i).find(p=>p.type==='query-note'&&p.mode==='strategies')
    const report=before('P03-3','stress')
    check(note&&report,'P03 · notes')
    note.pair=b.id
    b.pair=note.id
    b.changes=report.scenariosSQL.slice(1).map(([label,sql])=>[label,sql])
    b.queries=['sales','audit','stress','cash'].map((id,k)=>{
      const query=before('P03-'+(k+1),id)
      const title=query&&parts.slice(0,parts.indexOf(query)).findLast(p=>p.type==='heading')
      check(title,'P03 · '+id)
      return {id,title:title.body,starter:query.starter}
    })
  }
}
