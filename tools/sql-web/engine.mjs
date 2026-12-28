import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const p=await browser.newPage({viewport:{width:1180,height:930},reducedMotion:'reduce'})
  const requests=[],errors=[]
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',route=>{
    const url=route.request().url()
    if(/^https?:/.test(url)&&!url.startsWith(base)){
      errors.push(url)
      return route.abort()
    }
    requests.push(url)
    return route.continue()
  })
  const go=async (lang,id)=>{
    await p.goto(base+'#/'+lang+'/data-engineering/2026.12/'+id)
    await p.waitForSelector('html[lang^='+lang+'] a[aria-current][href$="'+id+'"]',{state:'attached'})
  }
  const click=selector=>p.locator(selector).first().click()
  const check=async selector=>p.waitForSelector(selector,{timeout:58000})
  await go('pt','01.01')
  assert.equal(requests.filter(x=>x.includes('/content/')).length,3)
  assert(!requests.some(x=>/runtime\.js|runner\.js|02\.01|03\.01|\/en\//.test(x)))
  assert.match(await p.innerText('tfoot'),/320/)
  await click('.switch button')
  assert.match(await p.innerText('tfoot'),/200/)
  await click('.problem button')
  await check('.problem .retry')
  await click('.problem button:nth-child(2)')
  await check('.problem .right')
  await p.fill('.problem input','440')
  await p.press('.problem input','Enter')
  await check('[data-activity=predict] .right')
  await click('.lang button:last-child')
  await check('html[lang=en] [data-activity=predict] .right')
  assert.match(await p.innerText('tfoot'),/\$200/)
  assert.match(await p.innerText('.paging span'),/2 of 2/)
  await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  const violations=[]
  for(const unit of ['01.01','02.01','03.01']){
    await go('en',unit)
    for(const theme of ['light','dark','pink']){
      await p.selectOption('header select',theme)
      for(const width of [320,768,1180]){
        await p.setViewportSize({width,height:870})
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),unit+' '+width)
        if(width===768)continue
        const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'rule',values:['color-contrast','button-name','link-name','label','aria-valid-attr-value','heading-order','image-alt']}})).violations.map(x=>[x.id,x.nodes.map(n=>[n.target,n.failureSummary])]))
        if(v.length)violations.push({unit,theme,width,v})
      }
    }
  }
  if(violations.length)console.log(JSON.stringify(violations).slice(0,1550))
  assert(!requests.some(x=>/runtime\.js|runner\.js/.test(x)))
  for(const lang of ['pt','en']){
    for(const [id,solution,expected] of [['02.01','orders=[120,80]\nprint(sum(orders))','200'],['03.01','SELECT id, amount FROM orders WHERE canceled=0 ORDER BY id','1002']]){
      await go(lang,id)
      if(id==='03.01'){
        if(lang==='pt')await click('th:nth-child(2) button')
        assert.equal(await p.innerText('tbody tr:first-child td:first-child'),'1003')
        await click('th:nth-child(2) button')
        assert.equal(await p.innerText('tbody tr:first-child td:first-child'),'1001')
        await click('th:nth-child(2) button')
        await p.fill('[type=search]','1002')
        assert.equal(await p.locator('tbody tr').count(),1)
        await p.fill('[type=search]','')
      }
      await click('.editor button:last-child')
      await click('.editor .btn')
      await check('.editor .retry')
      await p.fill('textarea',solution)
      await click('.editor .btn')
      await check('.editor .right')
      assert.ok((await p.innerText('.terminal')).includes(expected))
    }
  }
  await click('.moves + .btn')
  await check('[data-activity=sequence] .retry')
  for(let n=4;n>1;n--)await p.press('.moves li:nth-child('+n+') button:first-of-type','Enter')
  await click('.moves + .btn')
  await check('[data-activity=sequence] .right')
  await p.setViewportSize({width:320,height:800})
  await click('.expand')
  await click('.lessons a')
  await check('.desk')
  await p.route('**/02.01.json',r=>r.fulfill({status:503,body:'offline'}),{times:1})
  await p.goto(base+'#/en/data-engineering/2026.12/02.01')
  await check('main > button')
  await click('main > button')
  await check('.editor')
  await p.goto(base+'#/pt/unknown/2026.12/01.01')
  await check('main > button')
  assert(!requests.some(x=>x.includes('unknown')))
  assert.deepEqual(await p.evaluate(async()=>[await indexedDB.databases(),Object.keys(localStorage).filter(k=>k!=='open-data.theme'),Object.keys(sessionStorage)]),[[],[],[]])
  // These synthetic entries exist only in the intercepted test response.
  const fixtures=[['test-a','2026.12'],['test-b','2026.12'],['test-a','2027.01']].map(([id,edition])=>({id,edition,title:id}))
  await p.route('**/content/pt/**',async route=>{
    const [,course,edition,file]=route.request().url().split('/content/pt/').pop().match(/^([^/]+)(?:\/([^/]+)\/(.+))?$/)
    if(course==='catalog.json')return route.fulfill({json:fixtures})
    if(file==='index.json')return route.fulfill({json:{id:course,edition,title:course,units:[{id:'01.01',title:edition}]}})
    return route.fulfill({json:[{type:'text',body:'<em>literal</em>'},{type:'number',id:'same',expected:1,title:'Test',hint:'Retry',feedback:'OK'}]})
  })
  await p.goto(base+'?fixture=1#/pt/test-a/2026.12/01.01')
  await check('[data-activity=same]')
  assert.equal(await p.locator('article em').count(),0)
  await p.fill('.problem input','1')
  await p.press('.problem input','Enter')
  await check('.problem .right')
  for(const [value,expected] of [['test-b/2026.12',''],['test-a/2027.01',''],['test-a/2026.12','1']]){
    await p.selectOption('aside select',value)
    await p.waitForSelector('a[aria-current][href*="'+value+'"]',{state:'attached'})
    assert.equal(await p.inputValue('.problem input'),expected)
  }
  assert.deepEqual(errors,[])
  assert.equal(violations.length,0)
  console.log('Engine · three practices · PT/EN · SQL and Python workers · themes, 320–1180 px, keyboard, axe, on-demand loading, retry and no external requests OK')
}finally{await browser.close()}
