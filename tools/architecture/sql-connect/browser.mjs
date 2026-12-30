import {verifyPortfolio} from './portfolio-browser.mjs'
import {verifyWithoutSQL} from './no-sql-browser.mjs'
import {createHash} from 'node:crypto'
import {matchesAccount} from './google.mjs'
import {maskedAccount} from './panel.mjs'
import {verifyPreferences} from './profile-browser.mjs'
import {verifyDevices} from './device-browser.mjs'
import {verifySync} from "./sync-browser.mjs"
import {chromium} from '../../sql-web/node_modules/playwright-core/index.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const expectedAccount=createHash('sha256').update('first_123').digest('hex')
assert.equal(await matchesAccount('first_123',expectedAccount),true)
assert.equal(await matchesAccount('second_456',expectedAccount),false)
assert.equal(await matchesAccount('first_123',''),false)
assert.equal(maskedAccount('learner@example.invalid'),'l•••@example.invalid')
assert.equal(maskedAccount(null),'')
assert.equal(maskedAccount('bad address'),'')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base='http://127.0.0.1:19376/index.html'
const errors=[],requests=[]
try {
  const page=await browser.newPage({viewport:{width:1200,height:850}, reducedMotion:'reduce'})
  page.setDefaultTimeout(5500)
  page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('net::ERR_FAILED'))errors.push(m.text().slice(0,155))})
  let drop=false
  await page.route('**/*',async route=>{
    const req=route.request(), target=new URL(req.url())
    if (target.protocol.startsWith('http') && target.hostname!=='127.0.0.1') {
      errors.push(target.hostname)
      return route.abort()
    }
    if (target.pathname.includes('connectors/pilot:') && req.method()==='POST'){
      const {operationName:op,variables}=req.postDataJSON()
      assert.deepEqual(Object.keys(variables),op==='Withdraw'?['enrolledAt']:[])
      requests.push(op)
      if (drop && op==='Enroll'){
        drop=false
        const response=await route.fetch()
        assert.ok((await response.json()).data.enrollment_insert)
        return route.abort('failed')
      }
    }
    return route.continue()
  })
  const go=async path=>page.goto(base+'#/'+path)
  const panel=page.locator('academy-enrollment')
  const wait=async state=>{
    try{await page.waitForSelector('academy-enrollment[data-state="'+state+'"]')}
    catch(e){console.error(await panel.textContent({timeout:500}));throw e}
  }
  const click=async (name,num=0)=>panel.locator('[data-action="'+name+'"]').nth(num).click()
  await go('pt/learning')
  await wait('guest')
  assert.equal(requests.length,0)
  await page.evaluate(readFileSync(new URL('../../sql-web/node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  for (const [w,theme] of [[1200,'light'],[390,'pink'],[320,'dark']]) {
    await page.setViewportSize({width:w,height:850})
    await page.evaluate(v=>document.documentElement.dataset.theme=v,theme)
    const issues=await page.evaluate(async()=> (await axe.run('academy-enrollment')).violations.map(v=>v.id))
    assert.deepEqual(issues,[])
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if (process.env.ODA_SNAPSHOT) await panel.screenshot({path:process.env.ODA_SNAPSHOT+'/'+theme+'.png'})
  }
  // Header sign-in must keep work in progress intact, even outside My learning.
  const menu=page.locator('.profilePanel')
  await go('pt/data-engineering/2026.12/03.01')
  const editor=page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.insertText('-- rascunho')
  await page.click('.profileToggle')
  await menu.locator('[data-profile=login-first]').click()
  await menu.locator('[data-profile=edit]').waitFor()
  assert.equal(await menu.locator('h2').innerText(),'Ana')
  await menu.locator('[data-profile=edit]').click()
  await menu.locator('[name=nickname]').fill('Aninha')
  await menu.locator('[name=avatar][value="1"]').check()
  await menu.locator('.profilePrimary').click()
  await menu.locator('[data-profile=edit]').waitFor()
  assert.equal(await menu.locator('h2').innerText(),'Aninha')
  await page.evaluate(async()=>{
    const {owner}=await import('./framework/study.mjs')
    const {checkpoint}=await import('./framework/progress.mjs')
    const index={id:'data-engineering',edition:'2026.12'}
    await checkpoint(owner(),index,'BRL',()=>({pos:3}))
    try{await checkpoint(owner(),index,'BRL',()=>{throw Error('aborted')})}catch{}
    if((await checkpoint(owner(),index,'BRL')).pos!==3)throw Error('rollback')
  })
  assert.equal(await page.evaluate(()=>pilotTest.book.pending()),null)
  assert.ok(!JSON.stringify(await page.evaluate(()=>pilotTest.book.snapshot())).includes('Aninha'))
  assert.match(await editor.innerText(),/rascunho/)
  await menu.locator('[data-profile=leave]').click()
  await menu.locator('[data-profile=login-third]').waitFor()
  assert.match(await editor.innerText(),/rascunho/)
  assert.equal(await menu.locator('h2').innerText(),'Visitante')
  assert.equal(await page.evaluate(async()=> (await import('./framework/study.mjs')).owner()),'')
  assert.equal(await page.locator('.recordStudy').count(),0)
  await menu.locator('[data-profile=login-third]').click()
  await menu.locator('[data-profile=leave]').waitFor()
  assert.equal(await menu.locator('[data-profile=sync]').count(),0)
  await menu.locator('[data-profile=account]').click()
  await wait('restricted')
  assert.match(await panel.innerText(),/conta de teste está sem convite/)
  assert.doesNotMatch(await panel.innerText(),/Google/)
  assert.ok(await panel.evaluate(el=>el===document.activeElement))
  assert.equal(await panel.locator('.sync-area').count(),0)
  await click('read'); await wait('restricted')
  assert.equal(await panel.locator('[data-action=enroll]').count(),0)
  await click('leave')
  await wait('guest');await click('login');await wait('available')
  drop=true
  await click('enroll');await wait('pending')
  assert.equal(await panel.locator('[data-action=enroll]').count(),0)
  await click('read');await wait('enrolled')
  assert.equal(requests.filter(x=>x==='Enroll').length,1)
  await go('en/learning'); await wait('enrolled')
  assert.match(await panel.innerText(),/Enrollment confirmed on/)
  // Two courses use 01.01. Studying Logic must never update the Engineering document.
  const logic=write=>page.evaluate(async write=>{
    const {getBook}=await import('./framework/study.mjs')
    const index=await (await fetch('content/en/logic/2026.12/index.json')).json()
    const before=JSON.stringify(pilotTest.book.snapshot())
    const book=await getBook(index)
    if(write){
      book.record({unit:'01.01',activity:'decision',passed:true})
      await book.flush()
    }
    if(before!==JSON.stringify(pilotTest.book.snapshot()))throw Error('Course collision')
    return book.snapshot().units['01.01']?.passed??[]
  },write)
  assert.deepEqual(await logic(true),['decision'])
  await click('confirm');await click('keep'); await wait('enrolled')
  await click('leave'); await wait('guest')
  await click('login',1);await wait('available')
  await page.click('.profileToggle')
  assert.equal(await menu.locator('h2').innerText(),'Sam')
  assert.deepEqual(await logic(false),[])
  await page.keyboard.press('Escape')
  assert.ok(!(await panel.innerText()).includes('Ana'))
  await click('leave');await wait('guest')
  await click('login');await wait('enrolled')
  assert.deepEqual(await logic(false),['decision'])
  await click('confirm');await click('withdraw');await wait('available')
  await page.reload();await wait('guest')
  assert.deepEqual(errors,[])
  console.log('Browser OK · PT/EN, 3 themes, mobile, sign-in, isolation, lost response, cancel, in-memory sign-out')
  await verifyPreferences(browser)
  await verifySync(browser)
  await verifyDevices(browser)
  await verifyWithoutSQL(browser)
  await verifyPortfolio(browser)
} finally {await browser.close()}
