import assert from 'node:assert/strict'
const base='http://127.0.0.1:19376/index.html?manual#/'
export async function verifySync(browser) {
  const devices=[],errors=[]
  let writes=0, reads=0, profileReads=0, profileWrites=0
  async function device(lang,context) {
    const page=context ? await context.newPage() : await browser.newPage({viewport:{width:lang==='pt'?380:1140,height:870}})
    page.setDefaultTimeout(6500)
    devices.push(page)
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',async route=>{
      const req=route.request(),target=new URL(req.url())
      if (target.protocol.startsWith('http') && target.hostname!=='127.0.0.1') {
        errors.push(target.hostname);return route.abort()
      }
      if(target.pathname.includes('/documents:')){
        const body=req.postDataJSON()
        if((body.documents?.[0]||body.writes?.[0]?.update?.name)?.includes('/profiles/')){
          if(body.documents)profileReads++
          else profileWrites++
          return route.continue()
        }
      }
      if (target.pathname.endsWith(':batchGet'))reads++
      if (target.pathname.endsWith(':commit')){
        writes++
        const {writes:[op]}=req.postDataJSON()
        assert.deepEqual(Object.keys(op.update.fields).sort(),['areas','catalogVersion','continuation','courses','generation','revision','schemaVersion'])
        assert.equal(Object.keys(op.update.fields.areas.mapValue.fields).length,12)
        assert.ok(op.currentDocument.updateTime || op.currentDocument.exists===false)
      }
      return route.continue()
    })
    await page.goto(base+lang+'/learning')
    const panel=page.locator('academy-enrollment')
    const wait=state=>page.waitForSelector('academy-enrollment[data-state="'+state+'"]')
    await wait('guest')
    async function login(n=0) {
      await panel.locator('[data-action=login]').nth(n).click()
      await wait('available')
    }
    async function leave(){
      await panel.locator('[data-action=leave]').click()
      await wait('guest')
    }
    const study=name=>panel.locator('[data-study-action="'+name+'"]').click()
    async function sync(expected) {
      await study('sync')
      try {await panel.locator('.sync-status').filter({hasText:expected}).waitFor()}
      catch(e){console.log('Sync status',await panel.innerText());throw e}
    }
    const mark=(id,stage)=>page.evaluate(([id,stage])=>pilotTest.book.mark(id,stage),[id,stage])
    const units=()=>page.evaluate(()=>pilotTest.book?.snapshot().units??null)
    const later=()=>page.evaluate(()=>{const before=Date.now;Date.now=()=>before()+901000})
    return {page,panel,login,leave,sync,study,mark,units,later}
  }
  try {
    const a=await device('pt'),b=await device('en')
    assert.equal(await a.units(),null)
    const operations=()=>[profileReads,profileWrites,reads,writes]
    assert.deepEqual(operations(),[0,0,0,0])
    await a.login()
    assert.deepEqual(operations(),[1,0,0,0])
    assert.deepEqual(await a.units(),{})
    assert.equal(await a.panel.locator('[data-study-action=ask]').count(),0)
    await a.mark('01.01',3)
    await a.panel.locator('[data-study-action=sync]').waitFor()
    assert.deepEqual(await a.units(),{'01.01':3})
    assert.equal(reads+writes,0)
    await a.page.click('.profileToggle')
    await a.page.click('[data-profile=edit]')
    await a.page.fill('.profilePanel [name=nickname]','Brisa')
    await a.page.click('.profilePrimary')
    await a.page.locator('.profileWho h2').filter({hasText:'Brisa'}).waitFor()
    assert.deepEqual(operations(),[1,1,0,0])
    await a.page.click('[data-profile=sync]')
    await a.page.locator('.profilePanel [role=status]').filter({hasText:/Progresso sincronizado/}).waitFor()
    assert.equal(await a.page.locator('.profileStudy progress').getAttribute('value'),'1')
    await a.page.keyboard.press('Escape')
    if(process.env.ODA_SNAPSHOT) await a.panel.screenshot({path:process.env.ODA_SNAPSHOT+"/phone-account.png"})
    assert.match(await a.panel.locator('.sync-receipt').innerText(),/1 etapa salva/)
    assert.equal(writes,1)
    await a.sync(/poderá sincronizar de novo/)
    assert.match(await a.panel.locator('.sync-status').innerText(),/\d{2}:\d{2}:\d{2}/)
    assert.deepEqual(operations(),[1,1,1,1])
    await b.login();await b.sync(/Progress synced/)
    assert.deepEqual(operations(),[2,1,2,1])
    assert.equal(await b.page.evaluate(()=>pilotTest.book.appearance().nickname),'Brisa')
    console.log('Combined requests OK · guest 0, profile edit + sync 2 reads/2 writes, repeat blocked, second browser +2 reads only')
    if(process.env.ODA_SNAPSHOT) await b.panel.screenshot({path:process.env.ODA_SNAPSHOT+"/desktop-account.png"})
    assert.deepEqual(await b.units(),{'01.01':3})
    assert.equal(writes,1)
    await a.mark('02.01',2);await b.mark('02.02',3)
    await a.later();await b.later()
    // Hold the first commit until the second device has read the same revision.
    let release
    const gate=new Promise(r=>{release=r})
    await a.page.route('**/documents:commit',async route=>{await gate;await route.fallback()},{times:1})
    const saving=a.sync(/Progresso sincronizado/)
    await a.page.waitForRequest('**/documents:commit')
    try {await b.sync(/Progress synced/)}finally{release()}
    await saving
    assert.deepEqual(await a.units(),{'01.01':3,'02.01':2,'02.02':3})
    assert.equal(writes,4)
    await b.later();await b.sync(/Progress synced/)
    assert.deepEqual(await a.units(),await b.units())
    assert.equal(writes,4)
    await a.page.evaluate(()=>sessionStorage.setItem('open-data.sql.v1.01.01','private-example'))
    const backup=await a.page.evaluate(()=>pilotTest.backup())
    assert.deepEqual(Object.keys(backup).sort(),['format','study'])
    assert.deepEqual(backup.study.units,await a.units())
    await a.leave()
    assert.equal(await a.units(),null)
    await a.login(1)
    assert.equal(await a.panel.locator('.sync-receipt').count(),0)
    assert.deepEqual(await a.units(),{})
    await a.sync(/Ainda não há progresso salvo/)
    assert.equal(writes,4)
    await a.leave()
    await a.login()
    assert.deepEqual(await a.units(),await b.units())
    await a.later()
    await a.mark('03.01',1)
    await a.page.route('**/documents:commit',async route=>{
      const saved=await route.fetch()
      assert.ok(saved.ok())
      return route.abort('failed')
    },{times:1})
    await a.sync(/Não conseguimos confirmar/)
    await a.later(); await a.sync(/Progresso sincronizado/)
    assert.equal(writes,4)
    await a.later();await a.sync(/poderá sincronizar de novo/)
    await b.later();await b.sync(/Progress synced/)
    assert.equal((await b.units())['03.01'],1)
    // Release a read only after signing out and signing in as someone else.
    const c=await device('en',await browser.newContext({viewport:{width:1140,height:870}}))
    await c.login()
    let finish, captured
    const pause=new Promise(resolve=>{finish=resolve})
    const received=new Promise(resolve=>{captured=resolve})
    await c.page.route('**/documents:batchGet',async route=>{
      const response=await route.fetch()
      captured()
      await pause
      await route.fulfill({response})
    },{times:1})
    await c.study('sync')
    await received
    await c.leave()
    await c.login(1)
    const done=c.page.waitForResponse('**/documents:batchGet')
    finish()
    await done
    await c.sync(/No progress saved/)
    assert.match(await c.panel.locator('.sync-receipt').innerText(),/0 steps saved/)
    assert.deepEqual(await c.units(),{})
    assert.equal(await c.panel.locator('[data-action=leave]').count(),1)
    // An unavailable Firestore must not break the SQL connector or consume its results.
    await c.later()
    await c.page.route('**/documents:batchGet',route=>route.abort('failed'),{times:1})
    await c.sync(/couldn’t confirm/)
    await c.panel.locator('[data-action=read]').click()
    await c.page.waitForSelector('academy-enrollment[data-state="available"]')
    // Two different Google sessions can also share one browser's IndexedDB.
    const otherTab=await device('pt',c.page.context())
    await otherTab.login()
    await otherTab.mark('01.01',1)
    await c.mark('01.02',1)
    assert.deepEqual(await otherTab.units(),{'01.01':1})
    assert.deepEqual(await c.units(),{'01.02':1})
    await otherTab.page.route('**/connectors/pilot:executeQuery',route=>route.fulfill({
      status:200,json:{errors:[{message:'PILOT_ONLY'}]}
    }),{times:1})
    await otherTab.panel.locator('[data-action=read]').click()
    await otherTab.page.waitForSelector('academy-enrollment[data-state="restricted"]')
    assert.equal(await otherTab.panel.locator('.sync-area').count(),0)
    assert.equal(await otherTab.units(),null)
    assert.deepEqual(await c.units(),{'01.02':1})
    await otherTab.panel.locator('[data-action=read]').click()
    await otherTab.page.waitForSelector('academy-enrollment[data-state="available"]')
    assert.deepEqual(await otherTab.units(),{'01.01':1})
    const reader=await device('en')
    let refreshes=0,remoteReads=0
    const beforeWrites=writes
    reader.page.on('request',req=>{
      if(req.url().includes('/securetoken.googleapis.com/v1/token'))refreshes++
      if(req.url().includes('documents:batchGet'))remoteReads++
      if(req.url().includes('connectors/pilot:'))errors.push('SQL in recovery')
    })
    await reader.page.goto(base.replace('?manual#/','?restore#/')+'en/learning')
    const restoreAction=action=>reader.panel.locator('[data-action='+action+']').click()
    const restoreState=state=>reader.page.waitForSelector('academy-enrollment[data-state="'+state+'"]')
    await restoreAction('login')
    await restoreState('ready')
    assert.deepEqual(await reader.units(),{})
    await restoreAction('restore')
    await restoreState('restored')
    assert.deepEqual(await reader.units(),await b.units())
    assert.equal(refreshes,1)
    assert.equal(remoteReads,1)
    await reader.leave()
    await restoreAction('login')
    await restoreState('occupied')
    assert.equal(await reader.panel.locator('[data-action=restore]').count(),0)
    assert.equal(remoteReads,1)
    // The server completed the read but the browser lost the response. Reloading
    // must not bypass the attempt window or consume another request immediately.
    const retry=await device('pt')
    const retryAction=action=>retry.panel.locator('[data-action='+action+']').click()
    const retryState=state=>retry.page.waitForSelector('academy-enrollment[data-state="'+state+'"]')
    let requests=0
    retry.page.on('request',req=>{
      if(req.url().includes('documents:batchGet'))requests++
      if(req.url().includes('connectors/pilot:')||req.url().includes('documents:commit'))errors.push('unexpected recovery call')
    })
    await retry.page.goto(base.replace('?manual#/','?restore#/')+'pt/learning')
    await retryAction('login');await retryState('ready')
    await retry.page.route('**/documents:batchGet',async route=>{
      assert.ok((await route.fetch()).ok())
      return route.abort('failed')
    },{times:1})
    await retryAction('restore');await retryState('unavailable')
    assert.deepEqual(await retry.units(),{})
    await retry.page.reload()
    await retryAction('login');await retryState('budget')
    assert.equal(await retry.panel.locator('[data-action=restore]').count(),0)
    assert.match(await retry.panel.innerText(),/tentar de novo em .*\d{2}:\d{2}:\d{2}/)
    assert.equal(requests,1)
    await retry.later()
    await retry.page.evaluate(()=>window.dispatchEvent(new Event('focus')))
    await retryState('ready')
    await retryAction('restore');await retryState('restored')
    assert.deepEqual(await retry.units(),await b.units())
    assert.equal(requests,2)
    console.log('Interrupted recovery OK · no partial marks, reload respects interval, timed retry succeeds')
    const rehearsal=await device('pt')
    let attempts=0
    rehearsal.page.on('request',req=>{
      if(req.url().includes('documents:batchGet'))attempts++
      if(req.url().includes('connectors/pilot:')||req.url().includes('documents:commit'))errors.push('unexpected rehearsal call')
    })
    await rehearsal.page.goto(base.replace('?manual#/','?interrupt#/')+'pt/learning')
    const button=action=>rehearsal.panel.locator('[data-action='+action+']')
    await button('login').click()
    await button('restore').click()
    await rehearsal.page.waitForSelector('academy-enrollment[data-state="interrupted"]')
    assert.match(await rehearsal.panel.innerText(),/nenhuma foi gravada/)
    assert.deepEqual(await rehearsal.units(),{})
    assert.equal(attempts,1)
    await rehearsal.page.reload()
    await button('login').click()
    await rehearsal.page.waitForSelector('academy-enrollment[data-state="budget"]')
    await rehearsal.later()
    await rehearsal.page.evaluate(()=>window.dispatchEvent(new Event('focus')))
    await button('restore').click()
    await rehearsal.page.waitForSelector('academy-enrollment[data-state="restored"]')
    assert.deepEqual(await rehearsal.units(),await b.units())
    assert.equal(attempts,2)
    console.log('One-shot interruption OK · same tab after reload, two reads and zero writes')
    // Simulate an edit from a different tab while the remote read is still in flight.
    const occupied=await device('pt')
    await occupied.page.goto(base.replace('?manual#/','?restore#/')+'pt/learning')
    await occupied.panel.locator('[data-action=login]').click()
    await occupied.page.waitForSelector('academy-enrollment[data-state="ready"]')
    await occupied.page.route('**/documents:batchGet',async route=>{
      const response=await route.fetch()
      await occupied.mark('04.01',1)
      await route.fulfill({response})
    },{times:1})
    await occupied.panel.locator('[data-action=restore]').click()
    await occupied.page.waitForSelector('academy-enrollment[data-state="occupied"]')
    assert.deepEqual(await occupied.units(),{'04.01':1})
    assert.equal(writes,beforeWrites)
    console.log('Recovery OK · empty device, token refresh, no SQL or writes, occupied profile protected')
    assert.deepEqual(errors,[])
    for (const {page} of [a,b])assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log('Firestore browser OK · account-only progress, separate profiles, two devices, concurrent writes, lost response, account switch during read, independent outage, backups, budget')
  } finally {await Promise.all([...new Set(devices.map(p=>p.context()))].map(context=>context.close()))}
}
