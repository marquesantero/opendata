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
  const problems=[],suite=ArchLessons.make(0),english=ArchLessons.make(1)
  let count=0
  for(const [i,group] of suite.entries())for(const [j,item] of group.entries()){
   const other=english[i][j],k=[i,j]
   if(!other.title||!other.body||!other.tip||!other.why)problems.push([k,'EN'])
   // Monetary contracts switch accepted and foreign currencies together.
   for(const field of ['code','solution','checks']){
    const en=item[field]?.replace(/\b(BRL|USD)\b/g,code=>code==='BRL'?'USD':'BRL')
    if(en!==other[field])problems.push([k,'EN',field])
   }
   if(!item.kind)continue
   if(item.kind==='sql'){
    const data=await SqlEngine.run({files:Architecture.files(),setup:item.extra,sql:item.solution||item.code})
    const exp=item.expected
    if(data.kind!=='result'||JSON.stringify(data.result.rows)!==JSON.stringify(exp))problems.push([k,JSON.stringify(data).slice(0,350)])
    count++
    continue
   }
   for(const good of item.solution?[true,false]:[true]){
    const res=await new Promise(resolve=>PythonRunner.launch({files:Architecture.files(),source:good?item.solution||item.code:item.code,checks:item.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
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
 const button=k=>p.locator(`[data-arch="${k}"]`)
 const press=k=>button(k).click()
 const step=n=>p.locator(`.pathway [data-ig-step="${n}"]`).click()
 const panel=()=>p.innerText('.igPanel')
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({animations:'disabled',path:process.env.SHOTS+'/sql11'+name+'.png'})}
 const file=async key=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),press(key)])
  const parts=[]
  for await(const data of await dl.createReadStream())parts.push(data)
  return Buffer.concat(parts).toString()
 }
 await p.setViewportSize({width:1320,height:1000})
 await go('11.01');await p.evaluate(()=>document.fonts.ready);await shot('intro')
 await press('party-1');await press('answer-1');assert.match(await panel(),/✓/)
 await step(1);assert.match(await panel(),/13 min 59 s/);await press('period-2');assert.match(await panel(),/18 min 59 s/)
 await step(2);await press('retry-1');assert.match(await panel(),/17 min/);await press('period-0');assert.match(await panel(),/15 min/)
 await go('11.02');await press('extra-1');assert.match(await panel(),/8,76 GB/);await step(1)
 assert.match(await panel(),/60\.000/);await p.locator('[data-minute]').press('ArrowLeft');assert.match(await panel(),/54\.000/)
 await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('curve')
 await press('speed-0');assert.match(await panel(),/∞/);await step(2);assert.match(await panel(),/5 min/)
 await go('11.03');await press('requirements-1');assert.match(await panel(),/foto/);await press('archive-1');assert.match(await panel(),/✓/)
 await step(1);await press('part-1');assert.match(await panel(),/170/);await press('publication-1');assert.match(await panel(),/200/)
 await go('11.04');await press('key-1');await press('owner-1');assert.match(await panel(),/estorno/)
 await step(1)
 for(const [i,j] of [2,0,3,1].entries()){await press('consumer-'+i);await press('interface-'+j);assert.match(await panel(),/✓/)}
 await step(2);await press('break');assert.match(await panel(),/8\.000/);await press('parallel');await press('retire');assert.match(await panel(),/Bloqueado/)
 for(const x of ['client-0','client-1','observe','retire'])await press(x)
 assert.match(await panel(),/v1 retirada/)
 await go('11.05');await press('display-1');assert.match(await panel(),/10h03/);await press('now-3');assert.match(await panel(),/10h28/)
 await step(1);await press('lost');await press('online-0');await press('same');assert.match(await panel(),/pendente/)
 await press('online-1');await press('same');assert.match(await panel(),/80,00/);await press('changed');assert.match(await panel(),/Recusado/)
 await press('extra');assert.match(await panel(),/160,00/);await step(2)
 for(const [i,money] of [200,140,140,145].entries()){await press('replay-'+i);assert.ok((await panel()).includes(money+',00'))}
 await go('11.06');await press('loss-1');await press('downtime-1');assert.match(await panel(),/excedeu/)
 await step(1);await press('restore-1');assert.match(await panel(),/✓/);await step(3)
 await press('restore-1');await p.fill('#igMemo','Approved');await p.locator('[data-review]').fill('2027-02-01')
 assert.equal(JSON.parse(await file('adr')).review_date,'2027-02-01')
 await go('P11');await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('design')
 await step(1);await press('choice-0');assert.match(await panel(),/passa de/)
 await step(2);assert.match(await panel(),/Primeiro/)
 await step(1);await press('choice-1');await step(2)
 await press('loss-1');assert.ok(await button('cut').isDisabled());await press('buffer-2');await press('cut');await press('policy-0');assert.ok(await button('isolate').isDisabled())
 await press('policy-1');await press('isolate');await p.reload();await p.waitForSelector('[data-arch=connect]')
 await p.setViewportSize({width:375,height:900});await p.emulateMedia({colorScheme:'dark'});await p.locator('.igPanel').scrollIntoViewIfNeeded();await shot('oncall')
 for(const act of ['connect','repeat','correct','book-0'])await press(act)
 assert.ok(await button('reconcile').isDisabled());await press('book-1');assert.ok(await button('reconcile').isDisabled())
 await press('book-2');await press('reconcile');await step(3)
 await press('restore-1');await press('owner-1');assert.ok(await button('json').isDisabled());await p.fill('#igMemo','REVIEW ONLY <script>')
 const svg=await file('svg'),csv=await file('csv'),doc=JSON.parse(await file('json'))
 assert.ok(!svg.includes('REVIEW ONLY')&&svg.includes('Warehouse SQL')&&svg.includes('versionadas'))
 assert.equal(csv.trim().split('\n').length,42);assert.equal(doc.selected,'B');assert.equal(doc.incident.measurements[1].budget_s,960)
 assert.deepEqual(doc.replay,[200,140,140,145]);assert.equal(doc.statement.mismatch,0)
 await step(0);await press('tab-0');await press('speed-1');await press('freq-0');await step(3);assert.ok(await button('svg').isDisabled())
 await step(1);await press('choice-0');assert.match(await panel(),/✓ Prazo/)
 await p.emulateMedia({colorScheme:'light'})

 for(const width of [320,375,600,801,980,1280]){
  await p.setViewportSize({width,height:900})
  const bad=await p.evaluate(async()=>{
   const issues=[]
   for(const l of ['pt','en'])for(const id of syllabus.arch.units.map(u=>u.id)){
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
 console.log('PT/EN · 28 etapas · 6 larguras · arquitetura OK')

 assert.deepEqual(errors,[])
}finally{await browser.close()}
