import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// One touch viewport and one desktop. A simulated phone is not physical-device evidence.
export async function verifyDevices(browser){
  const base='http://127.0.0.1:19376/index.html?manual#/'
  const phone=await browser.newPage({viewport:{width:360,height:800},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const laptop=await browser.newPage({viewport:{width:1280,height:820}})
  const errors=[]
  let reads=0,writes=0
  const lesson=(page,key)=>page.locator('.recordStudy[data-unit="'+key+'"]')
  const go=async(page,key)=>{
    await page.goto(base+(page===phone?'pt':'en')+'/data-engineering/2026.12/'+key)
    await lesson(page,key).waitFor()
  }
  try{
    for(const page of [phone,laptop]){
      page.setDefaultTimeout(6500)
      page.on('pageerror',e=>errors.push(e.message))
      await page.route('**/*',route=>{
        const url=new URL(route.request().url())
        if(url.protocol.startsWith('http')&&url.origin!==new URL(base).origin){
          errors.push('external request')
          return route.abort()
        }
        if(url.pathname.endsWith(':batchGet'))reads++
        if(url.pathname.endsWith(':commit'))writes++
        return route.continue()
      })
      await page.goto(base+(page===phone?'pt':'en')+'/home')
      await page.click('.profileToggle')
      await page.click('[data-profile=login-second]')
      await page.waitForSelector('[data-profile=sync]')
      await page.keyboard.press('Escape')
      await go(page,'01.01')
      assert.equal(await page.locator('.pendingMark').count(),0)
    }
    assert.deepEqual([reads,writes],[2,0])
    await phone.selectOption('.stepBar select','1')
    await phone.waitForSelector('.pendingMark')
    assert.match(await phone.locator('.profileToggle').getAttribute('aria-label'),/Sincronização pendente/)
    await phone.tap('.profileToggle')
    assert.equal(await phone.innerText('.waiting small'),'1 etapa pendente')
    assert.equal(await phone.innerText('.profileOngoing'),'1 etapa em andamento')
    await phone.keyboard.press('Escape')
    await phone.evaluate(readFileSync(new URL('../../sql-web/node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
    for(const [width,theme] of [[320,'pink'],[390,'dark'],[460,'light']]){
      await phone.setViewportSize({width,height:790})
      await phone.evaluate(t=>appearance.choose(t),theme)
      await phone.tap('.profileToggle')
      assert.deepEqual(await phone.evaluate(async()=>[
        document.documentElement.scrollWidth>innerWidth,
        (await axe.run({include:['.profile','.recordStudy']})).violations.flatMap(v=>v.nodes.map(n=>[n.target,n.failureSummary]))
      ]),[false,[]])
      if(process.env.ODA_SNAPSHOT)await phone.screenshot({path:process.env.ODA_SNAPSHOT+'/pending-'+width+'.png'})
      await phone.keyboard.press('Escape')
    }
    const panel=lesson(phone,'01.01')
    let release
    const gate=new Promise(resolve=>{release=resolve})
    await phone.route('**/documents:commit',async route=>{await gate;await route.fallback()},{times:1})
    const saving=phone.waitForRequest('**/documents:commit')
    await panel.locator('[data-lesson-sync]').tap()
    await saving
    try{
      await phone.evaluate(()=>pilotTest.book.mark('01.02',1))
    }finally{release()}
    await panel.getByText(/Comecei .*Sincronizado/).waitFor()
    assert.deepEqual(await phone.evaluate(()=>pilotTest.book.unsynced()),['01.02'])
    await phone.waitForSelector('.pendingMark')
    await go(phone,'01.02')
    await phone.tap('[data-lesson-sync]')
    await phone.locator('.lessonSyncNote').filter({hasText:/poderá sincronizar de novo em .*\d{2}:\d{2}:\d{2}/}).waitFor()
    assert.deepEqual([reads,writes],[3,1])
    await phone.evaluate(()=>{const now=Date.now();Date.now=()=>now+901000})
    await phone.tap('[data-lesson-sync]')
    await phone.getByText(/Comecei .*Sincronizado/).waitFor()
    assert.equal(await phone.locator('.pendingMark').count(),0)
    await laptop.click('.profileToggle')
    await laptop.click('[data-profile=sync]')
    await laptop.locator('.profilePanel [role=status]').filter({hasText:'Progress synced.'}).waitFor()
    assert.equal(await laptop.innerText('.profileOngoing'),'2 steps in progress')
    assert.equal(await laptop.getAttribute('.profileStudy progress','value'),'0')
    await laptop.keyboard.press('Escape')
    await lesson(laptop,'01.01').getByText(/Started .*Synced/).waitFor()
    assert.deepEqual(await laptop.evaluate(()=>pilotTest.book.snapshot().units),{'01.01':1,'01.02':1})
    assert.deepEqual([reads,writes],[5,2])
    assert.deepEqual(errors,[])
    console.log('Device rehearsal OK · touch + desktop, pending per unit, in-flight edit, cooldown, 3 themes, axe, PT/EN')
  }finally{
    await Promise.all([phone.close(),laptop.close()])
  }
}
