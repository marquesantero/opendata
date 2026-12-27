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
  const problems=[],suite=OpsLessons.make(0),english=OpsLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||item.code!==other.code||other.solution!==item.solution||!other.tip||!other.why)problems.push([k,'EN'])
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:Ops.files(),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Ops.files(),source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
    count++
    if(res.kind!=='done'||!!res.result.pass!==good)problems.push([k,good,JSON.stringify(res).slice(0,300)])
   }
  }
  return {count,problems}
 })
 console.log(checks.count,'SQL / Python');assert.deepEqual(checks.problems,[])
 const go=async id=>{
  await p.goto((process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html')+'#/pt/grade/'+id)
  await p.waitForSelector(`[data-ingest="${id}"]`)
 }
 const press=k=>p.locator(`[data-ops="${k}"]`).click()
 const step=n=>p.locator(`.pathway [data-ig-step="${n}"]`).click()
 const panel=()=>p.innerText('.igPanel')
 await go('07.01')
 await press('finish');assert.match(await panel(),/07:07/)
 await press('mode-1');await press('finish');assert.match(await panel(),/07:09/)
 await press('mode-2');await press('fail-1');await press('finish');assert.match(await panel(),/90/)
 await press('mode-0');await press('finish');assert.match(await panel(),/reprovada/)
 await press('mode-3');assert.match(await panel(),/Ciclo/)
 await go('07.02');await press('interval-1');assert.match(await panel(),/3 linhas/)
 await press('relative-1');await press('day-1');assert.match(await panel(),/0 linhas/)
 await step(2);await press('guard-1');await press('write-1');await press('write-2');assert.match(await panel(),/Conflito/)
 await go('07.03');await press('budget-2');assert.match(await panel(),/6 s/)
 await step(1);await press('append');assert.match(await panel(),/duplicada/)
 await go('07.04');await step(1);await press('build');assert.match(await panel(),/205/)
 await go('07.05');await press('shared-1');assert.match(await panel(),/bloqueado/)
 await go('07.06');await step(2);await press('test');assert.match(await panel(),/260/)
 assert.ok(await p.isDisabled('[data-ops=approve]'))
 await press('image-1');await press('test');await press('approve');await press('deploy')
 assert.match(await panel(),/promovida/)
 await go('P07')
 for(const k of ['before','inspect','after'])await press(k)
 await p.reload()
 assert.ok(await p.isDisabled('[data-ops=resume]'))
 await press('inspect');await press('resume');await step(1)
 for(const k of ['preview','build','reject','promote','rollback'])await press(k)
 await step(2)
 await p.click('[data-ing="run"]');await p.waitForSelector('.igFeedback')
 assert.match(await p.innerText('.igFeedback'),/✓/)
 await step(3);await p.fill('#igMemo','R$ 140, v1.')
 const [file]=await Promise.all([p.waitForEvent('download'),press('export')])
 const chunks=[]
 for await(const part of await file.createReadStream())chunks.push(part)
 const report=JSON.parse(Buffer.concat(chunks))
 assert.deepEqual(report.attempts.map(a=>a.writes),[0,1,1,2,2])
 assert.deepEqual(report.editions.map(v=>[v.a,v.b,v.conflicts]),[[200,140,[7]],[205,140,[7]]])
 assert.equal(report.active,'v1')

 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.delivery.units.map(u=>u.id)){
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
 console.log('PT/EN · 28 etapas · 6 larguras · orquestração OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
