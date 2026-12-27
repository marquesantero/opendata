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
  const problems=[],suite=QualityLessons.make(0),english=QualityLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||item.code!==other.code||other.solution!==item.solution||!other.tip||!other.why)problems.push([k,'EN'])
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:Quality.files(),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Quality.files(),source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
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
 const press=k=>p.locator(`[data-dq="${k}"]`).click()
 const step=n=>p.locator(`.pathway [data-ig-step="${n}"]`).click()
 const panel=()=>p.innerText('.igPanel')
 const capture=async name=>{
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/sql'+name+'.png'})
 }
 await go('08.01');await p.evaluate(()=>document.fonts.ready);await capture('8first');await press('show-2')
 assert.match(await panel(),/\+10/)
 await p.setViewportSize({width:375,height:880});await p.emulateMedia({colorScheme:'dark'})
 await p.locator('.igPanel').scrollIntoViewIfNeeded();await capture('8diff')
 await go('08.02');await step(1);await press('mode-1');assert.match(await panel(),/8 \/ 8/)
 await go('08.03');await step(2);await press('check')
 await p.waitForSelector('.dqResult table')
 assert.match(await panel(),/amount/)
 const input=await p.evaluate(()=>Quality.raw)
 await p.locator('#dqUpload').setInputFiles({name:'base.csv',mimeType:'text/csv',buffer:Buffer.from(input)})
 await p.waitForFunction(()=>document.getElementById('dqCSV').value===Quality.raw)
 await press('check');await p.waitForFunction(()=>document.querySelector('.dqResult').innerText.includes('Publicar'))
 await p.fill('#dqCSV',input.replace('2026-01-30','2026-02-30'));await press('check')
 await p.waitForSelector('.dqResult table');assert.match(await panel(),/invalid_date/)
 await go('08.04');await press('ge-1');assert.match(await p.innerText('.dqRule'),/Bloquear/)
 await press('ge-0');assert.match(await p.innerText('.dqRule'),/Isolar/)
 await go('08.05');await press('alarms-10');assert.match(await panel(),/83,33/)
 await press('unchecked-1');assert.match(await panel(),/960/);await p.locator('.igPanel').scrollIntoViewIfNeeded();await capture('8tax')
 await go('08.06');await press('preset-3');assert.match(await panel(),/98,5%/)
 await press('goal-98');assert.match(await panel(),/Dentro da meta/);await step(1);await press('phase-1');await press('phase-2');assert.match(await panel(),/98,5%/)
 await p.setViewportSize({width:1320,height:990});await p.emulateMedia({colorScheme:'light'})
 await go('P08')
 await p.waitForSelector('.cm-editor')
 await p.click('.activity details.deeper summary')
 await p.click('[data-ing="use"]')
 for(const i of [0,1]){
  if(i)await step(1)
  await p.click('[data-ing="run"]')
  await p.waitForSelector('.igFeedback')
  assert.match(await p.innerText('.igFeedback'),/✓/)
 }
 await step(2)
 await press('answer-block')
 assert.match(await panel(),/0 \/ 8/)
 for(const ans of ['release','block','block','block','block','isolate','release','release'])await press('answer-'+ans)
 await p.reload();await press('publish')
 assert.match(await panel(),/v2 publicada/)
 await step(3);await press('plan-0');await p.fill('#igMemo','E01 +10 e E02 -10.')
 await p.reload();await p.locator('.igPanel').scrollIntoViewIfNeeded();await capture('8release')
 const [file]=await Promise.all([p.waitForEvent('download'),press('file-review.json')])
 const chunks=[]
 for await(const part of await file.createReadStream())chunks.push(part)
 const report=JSON.parse(Buffer.concat(chunks))
 assert.equal(report.decisions.length,8)
 assert.deepEqual([report.monthly_cost.a,report.monthly_cost.b,report.active,report.monthly_cost.choice],[740,760,'v2','A'])
 await step(0);await p.click('[data-ing="reset-code"]');await step(3)
 assert.ok(await p.isDisabled('[data-dq="file-review.json"]'))

 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.trust.units.map(u=>u.id)){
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
 console.log('PT/EN · 28 etapas · 6 larguras · qualidade OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
