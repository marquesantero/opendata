import assert from 'node:assert/strict'

// Two independent stores, one real pair of Auth and Firestore emulators.
// Seed different answers to the same question number before either browser syncs.
export async function verifyPortfolio(browser){
  const base='http://127.0.0.1:19376/index.html'
  const ids=['logic','python-foundations','python-for-data','applied-python-data','data-engineering']
  const pages=[],errors=[],writes=[]
  let reads=0
  async function device(lang,mode='manual'){
    const p=await browser.newPage({viewport:{width:lang==='pt'?370:1150,height:850},reducedMotion:'reduce'})
    pages.push(p)
    p.setDefaultTimeout(8500)
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{
      const req=r.request(),url=new URL(req.url())
      if(url.protocol.startsWith('http')&&url.origin!==new URL(base).origin){
        errors.push('unexpected origin')
        return r.abort()
      }
      if(url.pathname.includes('/documents:')){
        const body=req.postDataJSON()
        if(body.documents?.[0].includes('/progress/'))reads++
        if(body.writes?.[0]?.update?.name.includes('/progress/'))writes.push(body.writes[0].update.fields)
      }
      return r.continue()
    })
    const go=route=>p.goto(base+'?'+mode+'#/'+lang+'/'+route)
    await go('learning')
    const panel=p.locator('academy-enrollment')
    await panel.locator('[data-action=login]').first().click()
    if(mode==='restore'){
      await p.waitForSelector('academy-enrollment[data-state=ready]')
      await panel.locator('[data-action=restore]').press('Enter')
      await p.waitForSelector('academy-enrollment[data-state=restored]')
    }else await panel.locator('[data-study-action=sync]').waitFor()
    const sync=async()=>{
      await go('learning')
      await panel.locator('[data-study-action=sync]').click()
      await panel.locator('.sync-status').filter({hasText:/Progresso sincronizado|Progress synced/}).waitFor()
    }
    const act=(id,action)=>p.evaluate(async({id,action,lang})=>{
      const {getBook}=await import('./framework/study.mjs')
      const index=await (await fetch('content/'+lang+'/'+id+'/2026.12/index.json')).json()
      const book=await getBook(index),unit=id==='data-engineering'?'01.03':'01.01'
      const rule=index.tracking.rules[unit]
      if(action==='first'){
        const draft=Object.keys(rule.drafts)[0]
        if(draft)book.record({unit,activity:draft,draft:'LOCAL-ONLY-417',lang})
        book.record({unit,activity:rule.required[0],passed:true})
      }
      if(action==='rest')for(const activity of rule.required.slice(1))book.record({unit,activity,passed:true})
      await book.flush()
      await pilotTest.book.ready()
      return book.snapshot().units[unit]
    },{id,action,lang})
    return {p,go,act,sync}
  }
  try{
    const a=await device('pt'),b=await device('en')
    for(const id of ids)await a.act(id,'first')
    await b.act('logic','rest')
    await a.sync()
    assert.deepEqual([reads,writes.length],[1,1])
    assert.deepEqual(Object.keys(writes[0].courses.mapValue.fields).sort(),ids.map(id=>id+'__2026_12').sort())
    assert(!JSON.stringify(writes).includes('LOCAL-ONLY-417'))
    await b.sync()
    assert.deepEqual([reads,writes.length],[2,2])
    assert.equal((await b.act('logic')).level,3)
    for(const id of ids){
      const u=await b.act(id)
      assert(u.passed.length,id)
      assert.deepEqual(u.drafts,{})
    }
    const c=await device('pt','restore')
    assert.deepEqual([reads,writes.length],[3,2])
    for(const id of ids){
      const link=c.p.locator('a[href$="/'+id+'/2026.12/resume"] .subject')
      await link.first().waitFor()
      assert.equal((await c.act(id)).level,(await b.act(id)).level,id)
    }
    for(const [device,state] of [[c,/Somente leitura/],[b,/Progress synced/]]){
      await device.go('')
      await device.p.locator('.homeSave').filter({hasText:state}).waitFor()
      assert.equal(await device.p.locator('.bookmark').count(),3)
      assert.equal(await device.p.locator('.homeShelf a[href$="/learning"]').count(),1)
    }
    assert.deepEqual([reads,writes.length],[3,2])
    await c.go('logic/2026.12/resume')
    await c.p.waitForSelector('.recordStudy[data-unit="01.01"]')
    assert.match(await c.p.locator('.recordStudy').innerText(),/Concluí/)
    assert.equal(writes.length,2)
    await a.p.evaluate(()=>{const now=Date.now();Date.now=()=>now+901000})
    await a.sync()
    assert.equal((await a.act('logic')).level,3)
    assert.deepEqual([reads,writes.length],[4,2])
    assert.deepEqual(errors,[])
    console.log('Five courses · PT/EN, 3 devices, combined credits, private drafts, shelf, resume, read-only restore, 4 reads and 2 writes OK')
  }finally{await Promise.all(pages.map(p=>p.close()))}
}
