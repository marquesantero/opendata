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
  const problems=[],suite=CloudLessons.make(0),english=CloudLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||item.code!==other.code||other.solution!==item.solution||!other.tip||!other.why)problems.push([k,'EN'])
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:CloudLab.files(),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:CloudLab.files(),source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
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
 const button=k=>p.locator(`[data-cloud="${k}"]`)
 const press=k=>button(k).click()
 const step=n=>p.locator(`.pathway [data-ig-step="${n}"]`).click()
 const panel=()=>p.innerText('.igPanel')
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({animations:'disabled',path:process.env.SHOTS+'/sql10'+name+'.png'})}
 const file=async key=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),press(key)])
  const parts=[]
  for await(const data of await dl.createReadStream())parts.push(data)
  return Buffer.concat(parts).toString()
 }
 await p.setViewportSize({width:1350,height:1050})
 await go('10.01');await p.evaluate(()=>document.fonts.ready)
 await press('node-2');assert.match(await panel(),/sequência/)
 await press('back');for(const i of [0,1,2,3])await press('node-'+i)
 assert.match(await panel(),/entregou/);await shot('path')
 await step(1)
 for(const [i,v] of [1,2,0].entries()){
  await press('shift-'+i);await press('answer-'+v);assert.match(await panel(),/✓ /)
 }
 await step(2);await press('probe');assert.match(await panel(),/TIMEOUT/)
 await press('route-1');await press('probe');assert.match(await panel(),/403 DENY/)
 await press('grant-2');await press('probe');assert.match(await panel(),/inclui contatos/)
 await press('grant-1');await press('probe');assert.match(await panel(),/protegidos/)
 await step(3);await press('rate-0');assert.match(await panel(),/filial · Δ/)
 await go('10.02');await press('run-3');assert.match(await panel(),/0,4000/)
 await step(2);await press('unit-1');await press('fail-1');assert.match(await panel(),/1\.998\.000/)
 await go('10.03');await press('answer-1');assert.match(await panel(),/60 s/)
 await step(2);await press('cache-1');await press('order-2');assert.match(await panel(),/90 s/);assert.match(await panel(),/30 s/)
 await step(3);for(const n of [0,1,2])await press('claim'+n+'-'+n);assert.match(await panel(),/B3 levou/)
 await go('10.04');await press('layout-2');assert.match(await panel(),/40 MB/)
 await press('days-1');assert.match(await panel(),/120 MB/);await shot('files')
 await step(1);await press('scan');await press('scan');assert.match(await panel(),/Quente/);await press('evict');assert.match(await panel(),/remota/)
 await step(2);await press('reads-2');assert.match(await panel(),/0,0000/);await press('warm-1');assert.match(await panel(),/0,4890/)
 await go('10.05');await press('start-1');assert.match(await panel(),/1 \/ 3/)
 await p.setViewportSize({width:375,height:855});await p.emulateMedia({colorScheme:'dark'});await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('clock')
 await step(1);await press('bill-0');assert.match(await panel(),/1,3000/);await press('bill-1');assert.match(await panel(),/1,5500/)
 await step(2);await press('idle-2');assert.equal((await panel()).match(/1,5500/g).length,2)
 await go('10.06');await press('allocation-1');assert.match(await panel(),/Soma conferida/);await step(1);await press('budget-3');assert.match(await panel(),/72,0%/)
 await step(3);for(const k of ['owner-0','proof-1','pending-0'])await press(k);assert.match(await panel(),/preserva/)
 await p.setViewportSize({width:1280,height:980});await p.emulateMedia({colorScheme:'light'})
 await go('P10');await press('criterion-1');await step(1)
 for(const [i,v] of [0,1,1,2].entries()){
  await press('case-'+i);await press('decision-'+v);assert.match(await panel(),/compatível/)
 }
 await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('decision')
 await step(2);await press('margin-2');assert.match(await panel(),/150 s ✓/);await press('margin-3');assert.match(await panel(),/151 s ×/)
 await press('experiment-1');await p.reload();await step(3);assert.ok(await button('csv').isDisabled())
 await p.fill('#igMemo','Team review = 42')
 const csv=await file('csv'),doc=JSON.parse(await file('json'))
 assert.equal(csv.trim().split('\n').length,13);assert.equal(csv.includes('Team review'),false)
 assert.deepEqual(doc.recommendations.map(x=>x.selection),['A','B','B','none']);assert.equal(doc.review,'Team review = 42')
 await step(1);await press('case-0');await press('decision-1');await step(3);assert.ok(await button('json').isDisabled())
 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.infra.units.map(u=>u.id)){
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
 console.log('PT/EN · 28 etapas · 6 larguras · infra OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
