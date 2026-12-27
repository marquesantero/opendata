import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html')+'#/pt/home')
 await p.evaluate(()=>loadWorkshops())
 const checks=await p.evaluate(async online=>{
  const problems=[],suite=IngestLessons.make(0),english=IngestLessons.make(1)
  let count=0,dir={next:1,rows:[]}
  if(online)while(!dir.done)dir=await Delivery.page(dir,AbortSignal.timeout(20000))
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||!other.tip||!other.why)problems.push([k,'EN'])
   // Monetary contracts switch accepted and foreign currencies together.
   for(const field of ['code','solution','checks']){
    const en=item[field]?.replace(/\b(BRL|USD)\b/g,code=>code==='BRL'?'USD':'BRL').replace('aceitos.json','accepted.json')
    if(en!==other[field])problems.push([k,'EN',field])
   }
   if(!item.kind)continue
   if(item.kind==='sql'){
    if(item.panel==='live'&&!online)continue
    const data=await SqlEngine.run({files:{...Delivery.sqlFilesFor(Delivery.report),'directory.json':JSON.stringify(dir.rows)},setup:item.extra,sql:item.solution||item.code})
    const exp=item.panel==='live'?[[dir.total,dir.total,dir.rows.filter(x=>x.region==='Aggregates').length]]:item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Delivery.files,source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
    count++
    if(res.kind!=='done'||!!res.result.pass!==good)problems.push([k,good,JSON.stringify(res).slice(0,300)])
    if(item.project&&good&&JSON.stringify(JSON.parse(res.result.files['aceitos.json']))!==JSON.stringify(Delivery.report))problems.push([k,'report'])
   }
  }
  return {count,problems}
 },process.argv.includes('--online'))
 console.log(checks.count,'SQL / Python');assert.deepEqual(checks.problems,[])
 const e2e=await p.evaluate(async()=>{
  const db=IngestBench
  const sample=await db.operate('new',{name:'events.jsonl',text:ingestFiles['events.jsonl']})
  const first=await db.operate('commit',null,sample.revision)
  let abort=false
  try{await db.operate('abort',null,first.revision)}catch(e){abort=e.message==='aborted'}
  const restored=await db.operate('read')
  const all=await db.operate('all',null,restored.revision)
  const repeat=await db.operate('replay',null,all.revision)
  await db.operate('delete',null,repeat.revision)
  const fault=db.advance(db.example(),db.empty(),11)
  const sequence=actions=>actions.reduce((s,a)=>Delivery.api(a,s),Delivery.api('init'))
  const api=sequence(['commit','crash','lost','commit','commit'])
  const limit=sequence(['limit','wait','limit','wait','limit'])
  return [first.pos,abort,JSON.stringify(restored)===JSON.stringify(first),repeat.quarantine.length,repeat.history.length,
   repeat.state.reduce((a,x)=>a+(x.amount||0),0),fault.quarantine.map(x=>x.decision),api.rows.length,api.cursor,limit.clock,limit.tries,limit.cursor]
 })
 assert.deepEqual(e2e,[3,true,true,1,16,140,['conflict','invalid_amount','invalid_json'],8,3,7,3,0])
 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of [...syllabus.ingestion.units.map(u=>u.id),'05.02/files','05.03/api']){
    history.replaceState(null,'','#/'+l+'/grade/'+id)
    render()
    for(let i=0;i<(id.includes('/')?1:4);i++){
     if(!id.includes('/'))main.querySelector('.pathway [data-ig-step="'+i+'"]').click()
     await Promise.resolve()
     main.querySelectorAll('details').forEach(x=>x.open=true)
     const a=main.querySelector('.activity')
     if(!a||main.innerText.includes('undefined')||document.documentElement.scrollWidth>innerWidth||a.scrollWidth>a.clientWidth+1)issues.push([l,id,i])
    }
   }
   return issues
  })
  assert.deepEqual(bad,[],width+': '+JSON.stringify(bad))
 }
 console.log('PT/EN · 28 etapas · 6 larguras · falhas, cursor, checkpoint e replay OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
