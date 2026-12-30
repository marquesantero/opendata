import {chromium} from '../../sql-web/node_modules/playwright-core/index.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base='http://127.0.0.1:19379'
const errors=[], activity=[], summaries=[]
async function openPage(){
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  page.on('pageerror',error=>errors.push(error.message))
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.protocol.startsWith('http')&&url.origin!==base){
      errors.push(url.hostname)
      return route.abort()
    }
    if(url.pathname.includes('/v1/projects/'))activity.push(url.pathname)
    if(url.pathname.endsWith(':commit')){
      const doc=route.request().postDataJSON().writes[0].update
      if(doc.name.includes('/documents/progress/'))summaries.push(doc.fields)
    }
    return route.continue()
  })
  return page
}
const page=await openPage()
const dialog=page.locator('.academyLogin')
const click=key=>dialog.locator('[data-access="'+key+'"]').click()
const panel=page.locator('academy-enrollment')
const action=key=>panel.locator('[data-action="'+key+'"]').click()
const wait=state=>page.locator('academy-enrollment[data-state="'+state+'"]').waitFor()
const login=async method=>{await action('login');await click(method)}
const leave=async()=>{await action('leave');await wait('guest')}
const message=pattern=>dialog.getByRole('status').filter({hasText:pattern}).waitFor()
try{
  await page.goto(base+'/index.html#/pt/learning')
  await wait('guest')
  // Only the fictional inbox and the two fixture addresses are available.
  for(const [path,body] of [['/demo-mail',{email:'other@example.invalid',kind:'VERIFY_EMAIL'}],
      ['/identitytoolkit.googleapis.com/v1/accounts:signUp',{email:'other@example.invalid',password:'Demo-12345'}]]){
    const status=await page.evaluate(async([path,body])=>(await fetch(path,{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).status,[path,body])
    assert.equal(status,400)
  }
  await page.evaluate(readFileSync(new URL('../../sql-web/node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  assert.equal(await panel.locator('[data-action=login]').innerText(),'Entrar')
  await page.locator('header').getByRole('button',{name:'Entrar',exact:true}).click()
  await dialog.waitFor()
  const brands=['Google','Microsoft','GitHub']
  const choices=dialog.locator('.provider')
  assert.deepEqual(await choices.allTextContents(),brands)
  for(const brand of brands)await dialog.getByRole('button',{name:'Entrar com '+brand,exact:true}).waitFor()
  for(const [width,height,theme] of [[1200,800,'light'],[390,844,'pink'],[320,568,'dark'],[640,360,'dark']]){
    await page.setViewportSize({width,height})
    await page.evaluate(v=>document.documentElement.dataset.theme=v,theme)
    if(process.env.ODA_SNAPSHOT)await dialog.screenshot({path:process.env.ODA_SNAPSHOT+'/access-'+theme+'-'+width+'.png'})
    assert.deepEqual(await page.evaluate(async()=> (await axe.run('.academyLogin')).violations.map(v=>v.id)),[])
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth&&el.offsetWidth<=innerWidth&&el.scrollHeight<=el.clientHeight))
    assert.ok(await choices.evaluateAll(buttons=>buttons.every(b=>b.offsetTop===buttons[0].offsetTop&&
      b.offsetWidth>=44&&b.offsetHeight>=44&&b.scrollWidth<=b.clientWidth&&b.querySelector('img').naturalWidth>0)))
  }
  await page.setViewportSize({width:390,height:844})
  await page.keyboard.press('Tab')
  assert.equal(await page.locator(':focus').getAttribute('data-access'),'email')
  await page.keyboard.press('Enter')
  await dialog.getByRole('button',{name:'Voltar'}).waitFor()
  assert.deepEqual(await page.evaluate(async()=> (await axe.run('.academyLogin')).violations.map(v=>v.id)),[])
  await click('back')
  await dialog.getByRole('button',{name:'Usar e-mail'}).waitFor()
  await page.keyboard.press('Escape')
  await page.setViewportSize({width:1200,height:800})
  await wait('guest')
  assert.equal(activity.length,0)
  await login('google');await wait('available')
  await action('enroll');await wait('enrolled')
  assert.equal(await panel.locator('[data-study-action=sync]').count(),0)
  await page.goto(base+'/index.html#/pt/data-engineering/2026.12/01.01')
  await page.waitForSelector('.recordStudy')
  assert.equal(await page.locator('[data-record]').count(),0)
  assert.deepEqual(await page.evaluate(()=>pilotTest.book.snapshot().units),{})
  const select=(id,n)=>page.locator('[data-activity="'+id+'"] button').nth(n).click()
  const step=async n=>{
    await page.selectOption('.stepBar select',String(n))
    await page.waitForFunction(n=>document.querySelector('main:not([aria-busy]) .stepBar select')?.selectedIndex===n,n)
  }
  await step(1)
  await page.waitForFunction(()=>pilotTest.book.snapshot().units['01.01']===1)
  await step(0)
  await page.context().setOffline(true)
  await page.evaluate(()=>window.dispatchEvent(new Event('offline')))
  await select('checkout',1)
  await page.waitForFunction(()=>pilotTest.book.snapshot().units['01.01']===2)
  await page.locator('.lessonSyncNote').filter({hasText:'Sem conexão'}).waitFor()
  await step(2);await select('equal',1);await step(3)
  await select('bookings',1);await select('revenue',1)
  await page.waitForFunction(()=>pilotTest.book.passed('01.01').q14===true)
  assert.equal(await page.evaluate(()=>pilotTest.book.snapshot().units['01.01']),2)
  await step(0);await select('checkout',0)
  await page.waitForFunction(()=>pilotTest.book.snapshot().units['01.01']===3)
  assert.equal(await page.locator('[data-lesson-sync]:visible').count(),0)
  const review=Date.now()+3*86400000
  await page.evaluate(async due=>{
    await pilotTest.book.mark('01.04',1)
    await pilotTest.book.assess('03.01',0,true,pilotTest.criteria('03.01'))
    await pilotTest.book.schedule('P03',due)
  },review)
  assert.equal(activity.filter(key=>key.endsWith(':commit')).length,0)
  await page.context().setOffline(false)
  await page.evaluate(()=>window.dispatchEvent(new Event('online')))
  await page.waitForFunction(()=>!pilotTest.book.pending())
  assert.equal(activity.filter(key=>key.endsWith(':commit')).length,1)
  assert.equal(summaries.length,1)
  assert.deepEqual(Object.keys(summaries[0]).sort(),['areas','catalogVersion','continuation','courses','generation','revision','schemaVersion'])
  const extra=summaries[0].continuation.mapValue.fields
  assert.deepEqual(Object.keys(extra).sort(),['bookmark','due','flags'])
  assert.match(extra.flags.stringValue,/^[01]{430}$/)
  assert.deepEqual(Object.keys(extra.due.mapValue.fields).sort(),['P03','P06','P09','P12'])
  await page.goto(base+'/index.html#/pt/learning')
  await wait('enrolled')
  if(process.env.ODA_SNAPSHOT)await page.locator('main h1').screenshot({path:process.env.ODA_SNAPSHOT+'/resume.png'})
  await page.click('.profileToggle')
  await page.click('[data-profile=edit]')
  await page.fill('.profilePanel [name=nickname]','Brisa')
  await page.check('.profilePanel [name=avatar][value="2"]')
  await page.click('.profilePrimary')
  await page.locator('.profileWho h2').filter({hasText:'Brisa'}).waitFor()
  assert.equal(await page.locator('[data-profile=sync]').count(),0)
  await page.locator('.sync-status').filter({hasText:/Progresso salvo/}).waitFor()
  await page.keyboard.press('Escape')
  await leave()
  const beforeLogin=activity.filter(key=>key.endsWith(':commit')).length
  // Another browser context cannot reuse the first device's IndexedDB.
  const fresh=await openPage()
  await fresh.goto(base+'/index.html#/en/learning')
  await fresh.click('[data-action=login]')
  await fresh.click('[data-access=microsoft]')
  await fresh.waitForSelector('academy-enrollment[data-state=enrolled]')
  assert.equal(await fresh.evaluate(()=>pilotTest.book.appearance().nickname),'Brisa')
  assert.equal(await fresh.evaluate(()=>pilotTest.book.appearance().avatar),2)
  await fresh.locator('.sync-status').filter({hasText:/Progress saved/}).waitFor()
  assert.deepEqual(await fresh.evaluate(()=>pilotTest.book.snapshot().units),{'01.01':3,'01.04':1,'03.01':2})
  assert.equal(await fresh.evaluate(()=>pilotTest.book.due('P03')),review)
  assert.equal(await fresh.evaluate(()=>pilotTest.book.passed('03.01')[0]),true)
  assert.match(await fresh.locator('a[href$="/data-engineering/2026.12/resume"] .subject').innerText(),/03\.01/)
  assert.equal(activity.filter(key=>key.endsWith(':commit')).length,beforeLogin)
  // The first commit uses the version read on sign-in. A second edit must
  // survive the cooldown, even across multiple changes and visibility events.
  await fresh.evaluate(async()=>{
    await pilotTest.book.assess('03.01',1,true,pilotTest.criteria('03.01'))
    if(!pilotTest.book.pending())throw Error('same-stage progress was lost')
  })
  await fresh.waitForFunction(()=>!pilotTest.book.pending(),null,{timeout:15000})
  const sent=activity.filter(key=>key.endsWith(':commit')).length
  // An actual Logic answer shares the Engineering batch and survives a language/provider change.
  await fresh.goto(base+'/index.html#/en/logic/2026.12/01.01')
  await fresh.locator('[data-activity="decision"] button').nth(1).click()
  await fresh.waitForFunction(()=>pilotTest.book.courses().logic__2026_12?.units['01.01']?.passed.includes('decision'))
  await fresh.goto(base+'/index.html#/en/learning')
  await fresh.waitForSelector('academy-enrollment[data-state=enrolled]')
  await fresh.evaluate(async()=>{
    await pilotTest.book.mark('01.03',1)
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await fresh.locator('.sync-status').filter({hasText:/Next automatic sync/}).waitFor()
  assert.equal(activity.filter(key=>key.endsWith(':commit')).length,sent)
  await fresh.evaluate(()=>{
    const before=Date.now
    Date.now=()=>before()+901000
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await fresh.waitForFunction(()=>!pilotTest.book.pending())
  assert.equal(activity.filter(key=>key.endsWith(':commit')).length,sent+1)
  await fresh.close()
  const restored=await openPage()
  await restored.goto(base+'/index.html#/pt/learning')
  await restored.click('[data-action=login]')
  await restored.click('[data-access=google]')
  await restored.locator('.sync-status').filter({hasText:/Progresso salvo/}).waitFor()
  assert.deepEqual(await restored.evaluate(()=>pilotTest.book.passed('03.01')),{0:true,1:true})
  assert.equal(await restored.evaluate(()=>pilotTest.book.snapshot().last),'01.03')
  assert.equal(await restored.evaluate(()=>pilotTest.book.due('P03')),review)
  assert.equal(summaries.length,3)
  await restored.locator('a[href$="/logic/2026.12/resume"]').first().click()
  await restored.waitForSelector('.recordStudy[data-unit="01.01"]')
  assert.match(await restored.locator('.recordStudy').innerText(),/1 de 3 verificações/)
  assert.deepEqual(await restored.evaluate(()=>pilotTest.book.courses().logic__2026_12.units['01.01'].passed),['decision'])
  await restored.close()
  await login('github');await wait('available')
  assert.notEqual(await page.evaluate(()=>pilotTest.book.appearance()?.nickname),'Brisa')
  assert.deepEqual(await page.evaluate(()=>pilotTest.book.snapshot().units),{})
  assert.deepEqual(await page.evaluate(()=>pilotTest.book.passed('03.01')),{})
  assert.deepEqual(await page.evaluate(()=>pilotTest.book.courses()),{})
  assert.equal(await page.evaluate(()=>pilotTest.book.due('P03')),0)
  await leave()
  const before=activity.length
  await login('email');await click('signin')
  await message(/caixa de teste/)
  await page.keyboard.press('Escape');await wait('guest')
  assert.equal(await page.evaluate(()=>pilotTest.book),null)
  await login('email');await click('signin')
  await message(/caixa de teste/)
  await click('resend');await message(/caixa de teste/)
  assert.equal(activity.length,before)
  await click('verify');await wait('available')
  await action('enroll');await wait('enrolled');await leave()
  await login('email');await click('forgot');await click('reset')
  await message(/Senha alterada/)
  await dialog.locator('[name=password]').selectOption('Demo-12345')
  await click('signin');await message(/Não foi possível/)
  await dialog.locator('[name=password]').selectOption('Demo-67890')
  await click('signin');await wait('enrolled');await leave()
  await login('email');await click('switch');await click('signup')
  await message(/caixa de teste/)
  await click('verify');await wait('restricted')
  assert.equal(await panel.locator('[data-action=enroll],.sync-area').count(),0)
  await leave()
  await page.goto(base+'/index.html#/en/learning')
  await panel.getByRole('button',{name:'Sign in',exact:true}).waitFor()
  await page.locator('header').getByRole('button',{name:'Sign in',exact:true}).click()
  await dialog.waitFor()
  await page.keyboard.press('Escape')
  await wait('guest')
  await action('login')
  assert.deepEqual(await choices.allTextContents(),brands)
  for(const brand of brands)await dialog.getByRole('button',{name:'Sign in with '+brand,exact:true}).waitFor()
  await dialog.getByRole('button',{name:'Use email'}).click()
  await dialog.getByText('Forgot password').waitFor()
  await click('back');await click('guest');await wait('guest')
  assert.deepEqual(errors,[])
  console.log('Auth OK · PT/EN, three themes, verified identities, linked UID, isolation, resend, reset, invitation')
}catch(error){
  console.error(errors,activity,await page.evaluate(()=>[navigator.onLine,customElements.get('academy-enrollment')?.profile().syncState,document.querySelector('.recordStudy')?.innerText]),await panel.innerText().catch(()=>''),await dialog.allInnerTexts())
  throw error
}finally{await browser.close()}
