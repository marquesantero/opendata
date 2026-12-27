const Delivery=(()=>{
 const source=ingestFiles['events.jsonl'].trimEnd().split('\n').map(s=>JSON.parse(s))
 const corrected={batch:'C',id:'E02',version:3,op:'UPSERT',event_time:'10:31',arrival:'10:35',amount:95}
 function ledger(passes,fix=false,forget=false){
  const state=new Map(),history=[],quarantine=new Map()
  const commit=(row,line,attempt)=>{
   const {id,version,op,event_time,amount=null}=row
   const old=state.get(id)
   let decision
   if(old&&version<old.version)decision='stale'
   else if(old&&version===old.version)decision=op===old.op&&amount===old.amount&&event_time===old.event_time?'retry':'conflict'
   else{
    if(forget&&op==='DELETE')state.delete(id)
    else state.set(id,{id,op,version,amount,event_time})
    decision=op==='DELETE'?'deleted':'applied'
   }
   const entry={attempt,line_no:line,id,decision}
   history.push(entry)
   if(decision==='conflict'&&!quarantine.has(line))quarantine.set(line,{...entry,raw:ingestFiles['events.jsonl'].split('\n')[line-1]})
  }
  passes.forEach((n,j)=>source.slice(0,n).forEach((r,i)=>commit(r,i+1,j+1)))
  if(fix)commit(corrected,9,passes.length+1)
  const rows=[...state.values()]
  return {state:rows,history,quarantine:[...quarantine.values()],balance:rows.reduce((s,x)=>s+(x.amount??0),0)}
 }
 const report=ledger([5,8,8])
 function sqlFilesFor(report){
  return {'current.json':JSON.stringify(report.state),'history.json':JSON.stringify(report.history),
   'quarantine.json':JSON.stringify(report.quarantine),'events.jsonl':ingestFiles['events.jsonl']}
 }
 const sqlSetup=`LOAD json;
CREATE VIEW events AS
SELECT row_number() OVER () AS line_no, *
FROM read_json_auto('events.jsonl', format='newline_delimited');
CREATE VIEW decisions AS SELECT * FROM read_json_auto('history.json');
CREATE VIEW positions AS SELECT * FROM read_json_auto('current.json');
CREATE VIEW rejected AS SELECT * FROM read_json_auto('quarantine.json');`
 const files={...ingestFiles,'orders.csv':sqlFiles['orders.csv']}
 function manifest(s){
  return {rows:s===''?0:s.replace(/\n$/,'').split('\n').length,bytes:new TextEncoder().encode(s).length}
 }
 // Uma página só avança o cursor após o commit. Os tempos deste exercício são virtuais.
 function api(action,state){
  const s=structuredClone(state||{cursor:0,rows:[],log:[],wait:0,tries:0,clock:0})
  if(action==='reset')return api('init')
  if(action==='init'||s.cursor===3||s.tries===3)return s
  if(s.wait){
   if(action==='wait'){s.clock+=s.wait;s.wait=0}
   return s
  }
  const page=s.cursor+1
  if(action==='limit'){
   s.tries++
   if(s.tries<3)s.wait=Math.max(3,2**s.tries)
   s.log.push([page,429,s.clock,s.rows.length,s.tries===3?'stop':'retry'])
  }else if(['commit','crash','lost'].includes(action)){
   if(action!=='crash')s.rows=[...new Set([...s.rows,...farolData.orders.slice(s.cursor*3,page*3).map(x=>x.order_id)])]
   s.log.push([page,200,s.clock,s.rows.length,action])
   if(action==='commit')s.cursor++
   s.tries=0
  }
  return s
 }
 const endpoint='https://api.worldbank.org/v2/country?format=json&per_page=100&page='
 async function page(snapshot,signal,local=false){
  const current=snapshot.next
  const response=await fetch(local?'samples/country.json':endpoint+current,{signal,credentials:'omit'})
  if(!response.ok)throw Error('HTTP '+response.status)
  let [meta,items]=await response.json()
  if(local){
   meta={...meta,page:current,pages:Math.ceil(items.length/100)}
   items=items.slice((current-1)*100,current*100)
  }
  if(!items?.length||Number(meta.page)!==current||!Number.isInteger(+meta.pages)||+meta.pages<current||
   !Number.isInteger(+meta.total)||+meta.total<=0||snapshot.total&&snapshot.total!==+meta.total)throw Error('pagination')
  const incoming=items.map(({id,name,region})=>({id,name,region:region?.value?.trim(),page:current}))
  const rows=snapshot.rows.concat(incoming)
  if(rows.some(x=>!x.id||!x.name)||new Set(rows.map(x=>x.id)).size!==rows.length)throw Error('key')
  const done=current===Number(meta.pages)
  if(done?rows.length!==+meta.total:rows.length>=+meta.total)throw Error('total')
  return {rows,next:current+1,done,pages:+meta.pages,total:+meta.total}
 }
 const ptFiles={...files,'ingest.py':files['ingest.py'].replace('"accepted.json"','"aceitos.json"')}
 const filesFor=lang=>lang?files:ptFiles
 return {source,corrected,ledger,report,sqlFilesFor,sqlSetup,files,filesFor,manifest,api,endpoint,page}
})()
