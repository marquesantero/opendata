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
  const problems=[],suite=ProductLessons.make(0),english=ProductLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||item.code!==other.code||other.solution!==item.solution||!other.tip||!other.why)problems.push([k,'EN'])
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:Capstone.files(),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Capstone.files(),source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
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
 const button=k=>p.locator(`[data-product="${k}"]`)
 const press=k=>button(k).click()
 const step=n=>p.locator(`.pathway [data-ig-step="${n}"]`).click()
 const panel=()=>p.innerText('.igPanel')
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({animations:'disabled',path:process.env.SHOTS+'/sql12'+name+'.png'})}
 const file=async key=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),press(key)])
  const parts=[]
  for await(const data of await dl.createReadStream())parts.push(data)
  return Buffer.concat(parts).toString()
 }
 const waitText=async x=>p.locator('.igPanel').getByText(x).first().waitFor({timeout:45000})
 const write=async key=>p.fill('[data-writing="'+key+'"]','Revisão · '+key+' <teste> & R$ 630')
 await p.setViewportSize({width:1320,height:1000})
 await go('12.01');await p.evaluate(()=>document.fonts.ready);await shot('intro')
 for(let i=0;i<2;i++){await press('person-'+i);for(let j=0;j<3;j++)await press('ask-'+j)}
 assert.match(await panel(),/6\/6/)
 await step(1);await press('owner-0');await press('rule-0');assert.match(await panel(),/✓/)
 await step(2);for(const i of [0,1,2])await press('scope-'+i)
 assert.match(await panel(),/5\/5/)
 await go('12.02')
 for(const i of [0,1]){
  await step(i)
  for(const j of [0,1,2]){await press('test-'+j);await press('prediction-'+[[0,0,1],[2,3,3]][i][j]);assert.match(await panel(),/✓ Evidência/)}
 }
 await step(3);await press('answer-1');assert.match(await panel(),/✓/)
 await go('12.03');await press('mistake-1');assert.match(await panel(),/Bloqueado/)
 await step(2);await press('write');await press('again');assert.match(await panel(),/Replay/);await press('mutate');assert.match(await panel(),/Bloqueado/)
 await go('12.04');await step(1);await press('missing');await waitText(/items.csv ausente/)
 await press('full');await waitText(/Ambiente novo conferido/);await step(2);await press('pointer-1');assert.match(await panel(),/histórica/)
 await go('12.05');await press('view-1');assert.match(await panel(),/E02/);await press('answer-1')
 await go('12.06');await step(1);await press('rate-2');assert.match(await panel(),/18,0 min/);await press('workers-1');assert.match(await panel(),/13,0 min/)
 await go('P12');await press('access-0');assert.ok(await button('publish').isDisabled());await press('access-1')
 await press('publish');await button('repeat').waitFor({timeout:45000});await press('repeat');await step(1);await press('offset');await press('compare')
 await press('initial-0');assert.ok(await button('confirm').isDisabled());await press('initial-1');await write('impact')
 await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('shift')
 await press('confirm');await press('crash');assert.match(await panel(),/v1 · 17:30/);await p.reload()
 await press('retry');assert.match(await panel(),/v3 · 17:40/);await press('lookup');await write('evidence')
 await p.setViewportSize({width:375,height:890});await p.emulateMedia({colorScheme:'dark'})
 await step(2);assert.match(await panel(),/v1 · 17:30/)
 await press('route-1');await press('notice-2');await press('time-1');await step(3);assert.match(await panel(),/Mudança/)
 await step(2);await press('time-0');await write('notice');await write('decision');await p.locator('.pdScreen').scrollIntoViewIfNeeded();await shot('deadline')
 await p.evaluate(async()=>{
  const book=Notebook.profile('capstone-test',Learning.refresh)
  await book.ready()
  Learning.selectProfile(book)
 })
 await step(3);await press('mode-1');await press('method-2')
 for(let i=0;i<4;i++)await press('score'+i+'-2')
 assert.ok(await button('export').isDisabled());await write('executive')
 const draft=await file('export');assert.ok(draft.includes('P12.json')&&draft.includes('draft'))
 assert.equal(await p.evaluate(()=>Learning.book.snapshot().units.P12),2)
 await press('method-0')
 await p.waitForFunction(()=>Learning.book.snapshot().units.P12===3)
 await p.reload()
 const result=await file('export')
 for(const archive of [draft,result])for(const name of ['verify.py','release.py','README.md','payments.csv','delivery.csv','resend.csv','P12.json','P12.txt'])assert.ok(archive.includes(name),name)
 assert.ok(result.includes('submitted_for_review')&&result.includes('Revisão · impact <teste>')&&result.startsWith('PK'))
 assert.equal(await p.locator('.igPanel teste').count(),0)
 await step(0);await p.locator('.igPanel details summary').click();await press('restart');await step(3);assert.equal(await button('export').count(),0)
 await p.emulateMedia({colorScheme:'light'})

 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.product.units.map(u=>u.id)){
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
 console.log('PT/EN · 28 etapas · 6 larguras · produto OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
