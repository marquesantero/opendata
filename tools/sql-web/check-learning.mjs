import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:19374/navegacao.html'
const errors=[],remote=[]
try{
 const context=await browser.newContext({reducedMotion:'reduce',viewport:{width:1150,height:840}})
 const page=await context.newPage()
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',route=>{
  const target=new URL(route.request().url())
  if(target.protocol.startsWith('http')&&target.origin!==new URL(base).origin){
   remote.push(target.hostname)
   return route.abort()
  }
  return route.continue()
 })
 const go=async path=>{await page.goto(base+'#/'+path)}
 await go('pt/learning')
 await page.waitForSelector('.journal')
 page.setDefaultTimeout(8000)
 assert.equal(await page.locator('.logBody,.logCounts,.transfer input,.transfer button').count(),0)
 assert.equal(await page.evaluate(()=>Learning.book),null)
 assert.equal(await page.evaluate(()=>Learning.summary({units:{'01.05':2},last:null}).resume.id),'01.05')
 const profile=page.locator('.profileToggle'),menu=page.locator('#profilePanel')
 await profile.focus()
 await page.keyboard.press('Enter')
 assert.equal(await menu.locator('[data-profile=edit],[data-profile=sync],[data-profile=account],progress').count(),0)
 await page.keyboard.press('Escape')
 assert.ok(await profile.evaluate(el=>el===document.activeElement))
 await profile.click()
 await menu.locator('[data-profile=backup]').click()
 assert.ok(await page.locator('.transfer[open]').count())
 await page.reload()
 await page.waitForSelector('.journal')
 await page.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
 for(const lang of ['pt','en']){
  await go(lang+'/learning')
  await page.waitForFunction(l=>document.documentElement.lang.startsWith(l),lang)
  for(const theme of ['dark','pink','light']){
   await page.evaluate(v=>appearance.choose(v),theme)
   await profile.click()
   assert.match(await menu.innerText(),lang==='pt'?/Ver as aulas/:/View lessons/)
   for(const width of [320,366,390,560,850,975,1024,1171,1440]){
    await page.setViewportSize({width,height:800})
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    assert.ok(await menu.evaluate(el=>{
     const rect=el.getBoundingClientRect()
     return rect.left>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight&&
       el.contains(document.elementFromPoint(rect.left+30,rect.bottom-30))&&
       Math.abs(document.querySelector('.logo').getBoundingClientRect().top-document.querySelector('.profileToggle').getBoundingClientRect().top)<20
    }),'Profile at '+width)
   }
   const violations=await page.evaluate(async()=> (await axe.run(document,{runOnly:{type:'rule',values:['color-contrast','link-name','button-name','aria-valid-attr-value','label']}})).violations.map(v=>[v.id,v.nodes.map(x=>[x.target,x.failureSummary]).slice(0,3)]))
   assert.deepEqual(violations,[])
   await page.keyboard.press('Escape')
   assert.ok(await menu.isHidden())
  }
 }
 await go('pt/grade/01.01')
 await page.click('[data-stage="1"]')
 assert.equal(await page.locator('.recordStudy').count(),0)
 assert.deepEqual(await page.evaluate(async()=>[Learning.book,await indexedDB.databases(),Object.keys(localStorage).filter(k=>k.includes('farol'))]),[null,[],[]])
 await page.reload()
 await page.waitForSelector('[data-stage="1"]')
 assert.equal(await page.evaluate(()=>Learning.book),null)
 // A test notebook exercises the signed-in views without loading any network SDK.
 const signIn=target=>target.evaluate(async()=>{
  const book=Notebook.profile('test-user',Learning.refresh)
  await book.ready()
  Learning.selectProfile(book)
 })
 await signIn(page)
 const counters=await page.evaluate(()=>{
  const {done,total,lessons,projects,optional}=Learning.summary({units:{'01.01':3,'02.02':3,P01:3},last:null})
  return {done,total,lessons,projects,optional}
 })
 assert.deepEqual(counters,{done:2,total:78,lessons:{done:1,total:66},projects:{done:1,total:12},optional:{done:1,total:8}})
 await go('pt/grade/02.01')
 await page.waitForSelector('.recordStudy')
 assert.equal(await page.evaluate(()=>Learning.book.snapshot().last),null)
 assert.equal(await page.locator('[data-record]').count(),0)
 await page.click('.pathway [data-py-step="1"]')
 await page.waitForFunction(()=>Learning.book.snapshot().units['02.01']===1)
 await profile.click()
 assert.match(await menu.locator('[data-profile=resume]').innerText(),/Continuar · 02.01/)
 assert.equal(await menu.locator('.profileStudy progress').getAttribute('max'),'78')
 assert.match(await menu.locator('.profileStudy').innerText(),/0\/66.*0\/12.*0\/8/)
 await page.locator('.themeSwitch summary').click()
 assert.ok(await menu.isHidden())
 await page.keyboard.press('Escape')
 await page.click('[data-tool="run"]')
 await page.waitForFunction(()=>Learning.book.snapshot().units['02.01']===2)
 await page.waitForFunction(()=>Object.hasOwn(Learning.book.passed('02.01'),1),null,{timeout:20000})
 assert.equal(await page.locator('[data-finish]:visible').count(),0)
 await page.evaluate(async()=>{
  for(const part of [0,1,2])await Learning.assess('02.01',part)(true)
  await Learning.assess('02.01',3)(false)
  if(Learning.book.snapshot().units['02.01']!==2)throw Error('failed check counted')
  await Learning.assess('02.01',3)(true)
 })
 await page.waitForFunction(()=>Learning.book.snapshot().units['02.01']===3)
 await go('en/grade/P03')
 await page.waitForSelector('.recordStudy[data-unit="P03"]')
 await page.click('[data-sql="run"]')
 await page.waitForFunction(()=>Learning.book.snapshot().last==='P03')
 await page.reload()
 await signIn(page)
 await page.waitForSelector('.recordStudy')
 assert.equal(await page.evaluate(()=>Learning.book.snapshot().units.P03),2)
 await page.evaluate(()=>Learning.book.schedule('P03',1))
 await go('en/learning')
 await page.waitForSelector('.journal')
 assert.equal(await page.locator('.logCounts strong').first().textContent(),'1 / 66')
 assert.match(await page.innerText('.journal aside'),/Ready for another try/)
 assert.match(await page.getAttribute('.logHead a','href'),/P03$/)
 await page.click('[data-backup]')
 assert.ok(await page.isVisible('.transfer>button'))
 assert.equal(await page.locator('.logBody details a').count(),86)
 const upload={name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({
  format:'open-data-study',study:{version:await page.evaluate(()=>Edition.version),units:{'01.01':2},last:null}
 }))}
 await page.setInputFiles('.transfer input',{...upload,buffer:Buffer.from('{}')})
 await page.locator('.transfer [role=status]').filter({hasText:/Invalid backup/}).waitFor()
 assert.ok(await page.isHidden('.importReview'))
 await page.setInputFiles('.transfer input',upload)
 await page.waitForSelector('.importReview:not([hidden])')
 assert.equal(await page.innerText('.importReview strong'),'1 step')
 assert.equal(await page.innerText('[data-accept]'),'Import')
 await page.click('[data-cancel]')
 assert.equal(await page.evaluate(()=>Learning.book.snapshot().units['01.01']),undefined)
 await page.setInputFiles('.transfer input',upload)
 await page.click('[data-accept]')
 await page.waitForFunction(()=>Learning.book.snapshot().units['01.01']===2)
 for(const lang of ['pt','en']){
  await go(lang+'/grade/11.05')
  await page.waitForSelector('.outage')
  await page.click('.outage summary')
  await page.selectOption('.outage select','2')
  await page.fill('.outage [type=number]','80')
  await page.check('.outage [value="1"]')
  await page.click('[data-check-outage]')
  await page.click('[data-repeat]')
  await page.click('[data-read]')
  assert.match(await page.innerText('.outage [role=status]'),/Uma matrícula|One enrollment/)
 }
 await go('pt/grade/08.01')
 await page.waitForSelector('.recordStudy[data-unit="08.01"]')
 assert.ok(await page.locator('[data-finish]').isHidden())
 await page.click('.pathway [data-ig-step="3"]')
 await page.getByRole('button',{name:/Concluir e avançar/}).click()
 await page.waitForSelector('.recordStudy[data-unit="08.02"]')
 assert.equal(await page.evaluate(()=>Learning.book.snapshot().units['08.01']),3)
 assert.equal(await page.evaluate(()=>Learning.book.snapshot().units['08.02']),undefined)
 await page.evaluate(async()=>{
  await loadWorkshops()
  for(const l of ['pt','en'])for(const unit of sequence){
   history.replaceState(null,'','#/'+l+'/grade/'+unit.id)
   render()
   if(main.querySelector('.recordStudy')?.dataset.unit!==unit.id)throw Error(unit.id)
   if(/^((0[5-9])|1[0-2])\./.test(unit.id)&&
      JSON.stringify(IngestCourse.criteria(unit.id))!==JSON.stringify(Notebook.criteria(unit.id)))
     throw Error('Checklist changed: '+unit.id)
  }
  await Learning.book.assess('03.01',0,true,Notebook.criteria('03.01'))
  await Learning.book.assess('03.01',0,false,Notebook.criteria('03.01'))
  const data=await Progress.backup()
  const details=data.study.details
  if(details.due.P03!==1||details.flags.length!==430||!details.flags.includes('1'))throw Error('missing details')
  const invalid=[{...details,flags:'0'},{...details,flags:'1'.repeat(430)},
   {...details,due:{...details.due,P03:-1}},{...details,answer:'hidden'}]
  for(const bad of [{...data,study:{...data.study,units:{P12:7}}},{...data,files:{}},{...data,format:'unknown'},
    ...invalid.map(details=>({...data,study:{...data.study,details}}))]){
   let rejected=false
   try{await Progress.restore(bad)}catch{rejected=true}
   if(!rejected||JSON.stringify(data)!==JSON.stringify(await Progress.backup()))throw Error('unsafe import')
  }
  const device=Notebook.profile('in-flight',()=>{},true)
  const parts=Notebook.criteria('03.01')
  await device.assess('03.01',1,true,parts)
  await device.schedule('P03',2)
  const sent=device.checkpoint()
  const merged=Notebook.reconcileStudy(sent.summary,data.study,sent.move)
  await device.assess('03.01',2,true,parts)
  await device.mark('03.02',1)
  await device.acceptRemote({...merged,version:Edition.version},sent.change,'demo',null)
  if(device.snapshot().last!=='03.02'||device.due('P03')!==2||
     ![0,1,2].every(k=>device.passed('03.01')[k])||!device.unsynced().includes('03.01'))throw Error('lost edit')
  const after=device.checkpoint()
  await device.acceptRemote(after.summary,after.change,'demo','demo')
  if(device.pending())throw Error('duplicate pending')
  await device.schedule('P03',3)
  if(!device.unsynced().includes('P03'))throw Error('missing reminder')
  await device.assess('03.01',3,true,parts)
  if(device.snapshot().units['03.01']!==3)throw Error('lost completion')
  device.close()
  const a=Notebook.profile('test-A'),b=Notebook.profile('test-B'),c=Notebook.profile('test-A')
  await Promise.all([a.mark('01.01',3),c.mark('01.02',2)])
  const d=Notebook.profile('test-A')
  await d.ready()
  const pending=d.pending()
  await d.mark('01.03',1)
  await d.acknowledge(pending.change)
  if(!d.pending()||pending.summary.units['01.01']!==3||pending.summary.units['01.02']!==2||b.pending())throw Error('profile')
  for(const profile of [a,b,c,d])profile.close()
 })
 // Emulate a second Pages origin without contacts outside the loopback test server.
 const second=await page.context().newPage()
 const origin=new URL(base).origin
 const alias=origin==='http://127.0.0.1:19237'?'http://127.0.0.1:19238':'http://127.0.0.1:19237'
 await second.route('**/*',async route=>{
  const requestURL=new URL(route.request().url())
  if(requestURL.origin!==alias)return route.abort()
  const response=await route.fetch({url:origin+requestURL.pathname+requestURL.search})
  await route.fulfill({response})
 })
 const transferred=await page.evaluate(()=>Progress.backup())
 await second.goto(alias+new URL(base).pathname+'#/en/learning')
 await second.waitForSelector('.journal')
 await signIn(second)
 assert.equal(await second.evaluate(()=>Learning.book.snapshot().last),null)
 await second.evaluate(data=>Progress.restore(data),transferred)
 assert.deepEqual(await second.evaluate(()=>Learning.book.snapshot().units),transferred.study.units)
 assert.equal(await second.evaluate(()=>Learning.book.due('P03')),1)
 assert.equal(await second.evaluate(()=>Learning.book.passed('03.01')[0]),true)
 await second.goto(alias+new URL(base).pathname+'#/en/grade/03.01')
 await second.getByRole('button',{name:'Continue at step 2'}).click()
 await second.waitForSelector('.pathway [data-sql-step="1"][aria-current="step"]')
 assert.equal(await second.locator('[data-continue-step]:visible').count(),0)
 // The optional review schedules a reminder without completing the project
 // or putting the student's explanation into an account backup.
 await second.goto(alias+new URL(base).pathname+'#/en/grade/P03')
 await second.click('.reviewCase summary')
 const challenge=second.locator('.reviewCase')
 await challenge.locator('[type=number]').fill('84')
 await challenge.locator('[type=radio][value="1"]').check()
 await challenge.locator('[data-reason]').fill('local review evidence')
 await challenge.locator('[data-verify]').click()
 assert.equal(await second.evaluate(()=>Learning.book.due('P03')),1)
 await challenge.locator('[type=radio][value="0"]').check()
 const before=await second.evaluate(()=>Date.now())
 await challenge.locator('[data-verify]').click()
 await second.waitForFunction(()=>Learning.book.due('P03')>Date.now())
 const reminder=await second.evaluate(()=>Learning.book.due('P03'))
 assert.ok(reminder>=before+3*86400000&&reminder<=await second.evaluate(()=>Date.now()+3*86400000))
 await challenge.locator('[data-verify]').click()
 const copy=await second.evaluate(()=>Progress.backup())
 assert.equal(await second.evaluate(()=>Learning.book.due('P03')),reminder)
 assert.equal(copy.study.units.P03,2)
 assert.ok(!JSON.stringify(copy).includes('local review evidence'))
 await second.evaluate(async()=>{
  const real=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(){throw new DOMException('full','QuotaExceededError')}
  try{
   await Learning.book.mark('P12',3)
   if(!Learning.book.temporary()||Learning.book.snapshot().units.P12!==3)throw Error('lost change')
  }finally{IDBObjectStore.prototype.put=real}
 })
 await second.close()
 await page.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw new Error('unavailable')}}))
 await page.reload()
 await signIn(page)
 await page.waitForSelector('.recordStudy')
 await page.click('[data-product="access-0"]')
 await page.waitForFunction(()=>Learning.book.snapshot().units.P12===2)
 assert.match(await page.innerText('.recordStudy'),/Only in this tab/)
 assert.equal(await page.evaluate(async()=>(await Progress.backup()).study.units.P12),2)
 assert.deepEqual(remote,[])
 assert.deepEqual(errors,[])
 console.log('Learning · PT/EN · 86 units · 3 themes · profile menu · 9 widths · account backup, no guest history · outage · isolated profiles · memory fallback OK')
}finally{await browser.close()}
