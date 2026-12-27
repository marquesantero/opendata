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
  const problems=[],suite=SecurityLessons.make(0),english=SecurityLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||item.code!==other.code||other.solution!==item.solution||!other.tip||!other.why)problems.push([k,'EN'])
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:Safeguards.files(),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Safeguards.files(),source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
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
 const button=k=>p.locator(`[data-sec="${k}"]`)
 const press=k=>button(k).click()
 const step=n=>p.locator(`.pathway [data-ig-step="${n}"]`).click()
 const panel=()=>p.innerText('.igPanel')
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({animations:'disabled',path:process.env.SHOTS+'/sql9'+name+'.png'})}
 const file=async key=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),press(key)])
  const parts=[]
  for await(const data of await dl.createReadStream())parts.push(data)
  return Buffer.concat(parts).toString()
 }
 await p.setViewportSize({width:1350,height:1050})
 await go('09.01');await p.evaluate(()=>document.fonts.ready);await shot('first')
 for(const k of ['contact','ordered_on','order_id','amount'])await press('field-'+k)
 assert.match(await panel(),/Só os quatro/)
 await press('field-due_on');assert.match(await panel(),/Faltam campos/)
 await step(1);await press('field-7');await press('answer-0');assert.match(await panel(),/✓/)
 await go('09.02');await press('who-2');await press('cell-20');assert.match(await panel(),/Permitido/)
 await p.setViewportSize({width:375,height:850});await p.emulateMedia({colorScheme:'dark'})
 await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('matrix')
 await step(1);await press('order-1');assert.match(await panel(),/Negado/)
 await step(2);await press('ask');await press('approve');await press('hour-10')
 assert.match(await panel(),/Permitido/);await press('hour-11');assert.match(await panel(),/Negado/)
 await press('disable');assert.match(await panel(),/inativa/)
 await go('09.03');await press('path-1');assert.match(await panel(),/negado/)
 await step(1);for(const n of [2,3,4])await press('redact-'+n)
 assert.match(await panel(),/Restaram/)
 await step(2);await press('failed');assert.ok(await button('switch').isDisabled())
 for(const k of ['advance','switch','probe','retire'])await press(k)
 assert.match(await panel(),/concluída/)
 await go('09.04');await step(1);await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('lineage')
 assert.match(await panel(),/partner_report/);await press('asset-4');assert.doesNotMatch(await panel(),/partner_report/)
 await step(2);for(const k of ['method-1','notify-on_time','notify-dashboard','notify-partner_report'])await press(k)
 assert.match(await panel(),/preservado/)
 await go('09.05');await press('mask-1');assert.match(await panel(),/example.invalid/)
 await press('mask-2');assert.doesNotMatch(await panel(),/example.invalid/)
 await step(2);await press('recover');await press('open');assert.match(await panel(),/Bloqueado/)
 await press('purge');await press('open');assert.match(await panel(),/concluída/)
 await press('hold-1');assert.match(await panel(),/Só um caso/);await press('day-37');assert.doesNotMatch(await panel(),/Só um caso/)
 await go('09.06');await step(1);await press('selected-5');assert.match(await panel(),/legacy_group/)
 await step(2);await press('expire');await press('unlink');await press('attempt')
 assert.match(await panel(),/Permitido/);await press('renew');await press('attempt');assert.match(await panel(),/Negado/)
 await p.setViewportSize({width:1250,height:970});await p.emulateMedia({colorScheme:'light'})
 await go('P09');await press('save');assert.match(await panel(),/Recusado/)
 for(const key of ['scope-1','action-1','until-1','author-1','save'])await press(key)
 await step(1);await press('stores');assert.match(await panel(),/Bloqueado/)
 await press('network');await step(2);assert.match(await panel(),/dois cenários/);await step(1)
 await press('prior-1');await press('hold')
 for(const prior of [0,1]){
  await press('prior-'+prior);await press('network')
  if(prior){assert.match(await panel(),/Bloqueado/);await press('hold')}
  await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('share'+prior)
  await step(2);for(const key of ['test-0','test-1','test-2','plan-1'])await press(key)
  await p.reload();await step(3);await p.fill('#igMemo','INTERNAL_COMMENT')
  const csv=await file('external'),privateData=JSON.parse(await file('internal'))
  assert.equal(csv,prior?'cutoff,scope,eligible,on_time,status\n2026-02-08,network,,,WITHHELD\n':'cutoff,scope,eligible,on_time,status\n2026-02-08,network,7,4,AGGREGATE_ONLY\n')
  assert.equal(privateData.review,'INTERNAL_COMMENT')
  assert.deepEqual(privateData.audit.map(a=>a.decision),['allow','deny','deny'])
  assert.deepEqual(privateData.eligible_groups.map(a=>a.n),[4,3])
  await step(1)
 }
 await step(0);await press('scope-0');await step(3);assert.ok(await button('external').isDisabled())

 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.security.units.map(u=>u.id)){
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
 console.log('PT/EN · 28 etapas · 6 larguras · segurança OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
