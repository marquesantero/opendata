import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,downloadsPath:process.env.PLAYWRIGHT_DOWNLOADS})
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto((process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html')+'#/pt/home')
 await p.evaluate(()=>loadWorkshops())
 const checks=await p.evaluate(async()=>{
  const problems=[],suite=ProcessLessons.make(0),english=ProcessLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||item.code?.replaceAll("'Centro'","'Downtown'").replaceAll("'Praia'","'Beach'")!==other.code||other.solution!==item.solution||!other.tip||!other.why)problems.push([k,'EN'])
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:ProcessUI.files(()=>null),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Delivery.files,source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
    count++
    if(res.kind!=='done'||!!res.result.pass!==good)problems.push([k,good,JSON.stringify(res).slice(0,300)])
   }
  }
  return {count,problems}
 })
 console.log(checks.count,'SQL / Python');assert.deepEqual(checks.problems,[])
 const model=await p.evaluate(async()=>{
  const E=ProcessEngine
  for(const delay of [5,15])for(let split=0;split<=8;split++){
   const state=E.advance(E.fresh(delay),split)
   const resumed=E.flush(E.advance(JSON.parse(JSON.stringify(state)),8))
   if(JSON.stringify(resumed)!==JSON.stringify(E.complete(delay)))throw Error('replay '+delay+'/'+split)
  }
  const parallel=await E.profile({workers:2,volume:100},new AbortController().signal)
  return [E.schedule(4,false,false,0).total,E.schedule(2,false,false,0).total,E.schedule(2,true,false,0).total,
   E.join(2,32).moved,E.join(2,32).shuffle,E.join(256,32).fits,E.join(257,32).fits,E.skew(800).ratio,
   parallel.parts.reduce((n,x)=>n+x.amount,0)]
 })
 assert.deepEqual(model,[14,16,14,5,384,true,false,16,6500000])
 const step=i=>p.locator(`.pathway [data-ig-step="${i}"]`).click()
 const proc=k=>p.locator(`[data-proc="${k}"]`).click()
 await p.goto((process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html')+'#/pt/grade/P06')
 await proc('run-2')
 await p.waitForSelector('.igReceipt')
 await step(1)
 for(const delay of [5,15]){
  await proc('delay-'+delay)
  await proc('save')
  await p.reload()
  await proc('resume')
  await proc('flush')
 }
 await step(2)
 await p.waitForSelector('.cm-editor')
 await p.click('.activity details.deeper summary')
 await p.click('[data-ing="use"]')
 await p.click('[data-ing="run"]')
 await p.waitForSelector('.igFeedback')
 assert.match(await p.innerText('.igFeedback'),/✓/)
 await step(3)
 await p.fill('#igMemo','Revisão da operação')
 for(const [minute,count] of [[5,3],[15,4],[20,7],[30,8]]){
  await proc('minute-'+minute)
  assert.equal(await p.locator('.igNumbers b').last().innerText(),count+' / 8')
 }
 const [file]=await Promise.all([p.waitForEvent('download'),proc('file-profile.json')])
 const chunks=[]
 for await(const part of await file.createReadStream())chunks.push(part)
 const report=JSON.parse(Buffer.concat(chunks))
 assert.deepEqual(report.runs.map(r=>[r.delay,r.minutes,r.closed[0].at,r.late]),[[5,28,17,[6,8]],[15,39,28,[]]])
 assert.deepEqual(report.workers.parts.map(x=>x.windows),[[2,2],[3,1]])
 await step(1);await proc('reset');await step(3)
 assert.ok(await p.locator('[data-proc="file-profile.json"]').isDisabled())

 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.processing.units.map(u=>u.id)){
    history.replaceState(null,'','#/'+l+'/grade/'+id)
    render()
    for(let i=0;i<4;i++){
     main.querySelector('.pathway [data-ig-step="'+i+'"]').click()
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
 console.log('PT/EN · 28 etapas · 6 larguras · processamento OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
