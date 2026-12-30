import assert from 'node:assert/strict'

// Independent browser contexts and real Auth/Firestore emulators. No calls to SQL Connect.
export async function verifyWithoutSQL(browser){
  const pages=[],errors=[]
  let sql=0, writes=0
  async function device(lang){
    const page=await browser.newPage({viewport:{width:lang==='pt'?360:1120,height:800}})
    pages.push(page)
    page.setDefaultTimeout(6500)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const target=new URL(route.request().url())
      if(target.protocol.startsWith('http')&&target.hostname!=='127.0.0.1'){
        errors.push('unexpected origin');return route.abort()
      }
      if(target.pathname.includes('/connectors/')){sql++;return route.abort()}
      if(target.pathname.endsWith(':commit'))writes++
      return route.continue()
    })
    await page.goto('http://127.0.0.1:19376/index.html?no-sql#/'+lang+'/learning')
    const panel=page.locator('academy-enrollment')
    const wait=s=>page.locator('academy-enrollment[data-state="'+s+'"]').waitFor()
    const click=(action,n=0)=>panel.locator('[data-action='+action+']').nth(n).click()
    const login=async(n=0,state='profile')=>{await click('login',n);await wait(state)}
    const leave=async()=>{await click('leave');await wait('guest')}
    const sync=async()=>{
      await page.waitForFunction(()=>!pilotTest.book.pending(),null,{timeout:12000})
      assert.equal(await panel.locator('[data-study-action=sync]').count(),0)
    }
    const marks=()=>page.evaluate(()=>pilotTest.book?.snapshot().units??null)
    await wait('guest')
    return {page,panel,click,login,leave,sync,marks,wait}
  }
  try{
    const a=await device('pt'), b=await device('en')
    await a.login(2,'restricted')
    assert.equal(await a.marks(),null)
    assert.equal(await a.panel.locator('.sync-area').count(),0)
    await a.leave()
    await a.page.route('**/documents:batchGet',route=>route.abort('failed'),{times:1})
    await a.login(0,'unavailable')
    assert.equal(await a.marks(),null)
    assert.equal(writes,0)
    await a.click('read');await a.wait('profile')
    assert.match(await a.panel.innerText(),/matrículas estão pausadas/)
    assert.equal(await a.panel.locator('[data-action=enroll],[data-action=withdraw]').count(),0)
    await a.page.evaluate(()=>pilotTest.book.mark('12.06',3))
    await a.page.click('.profileToggle')
    await a.page.click('[data-profile=edit]')
    await a.page.fill('.profilePanel [name=nickname]','Vela')
    await a.page.check('.profilePanel [name=avatar][value="1"]')
    await a.page.click('.profilePrimary')
    await a.page.locator('.profileWho h2').filter({hasText:'Vela'}).waitFor()
    await a.page.keyboard.press('Escape')
    await a.sync()
    await b.login()
    assert.match(await b.panel.innerText(),/Enrollment is paused/)
    assert.deepEqual(await b.page.evaluate(()=>pilotTest.book.appearance()),{nickname:'Vela',avatar:1})
    const before=writes
    await b.sync()
    assert.equal((await b.marks())['12.06'],3)
    assert.equal(writes,before)
    await b.leave()
    assert.equal(await b.marks(),null)
    await b.login(1)
    assert.notEqual(await b.page.evaluate(()=>pilotTest.book.appearance().nickname),'Vela')
    assert.equal(sql,0)
    assert.deepEqual(errors,[])
    console.log('No SQL OK · authorization, outage, profile and progress in two browsers, zero enrollment calls')
  }finally{await Promise.all(pages.map(p=>p.close()))}
}
