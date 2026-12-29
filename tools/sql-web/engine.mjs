import {chooseTheme} from './choose-theme.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {lesson} from '../courses/build.mjs'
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
  await p.selectOption('.stepBar select','4')
  await check('[data-activity=predict]')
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
  assert.match(await p.innerText('.paging span'),/2 of 6/)
  await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  const violations=[]
  for(const unit of ['01.01','02.01','03.01','X01']){
    await go('en',unit)
    if(unit==='02.01'||unit==='03.01')await p.waitForSelector('.cm-editor')
    for(const theme of ['light','dark','pink']){
      await chooseTheme(p,theme)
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
    for(const [id,solution,expected] of [['02.01','def total(orders):\n    return sum(orders)\nprint(total([120,80]))','200'],['03.01','SELECT id, amount FROM orders WHERE canceled=0 ORDER BY id','1002']]){
      await go(lang,id)
      await p.selectOption('.stepBar select',id==='02.01'?'10':'8')
      await check(id==='02.01'?'[data-activity=total]':'[data-activity=paid]')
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
      await p.waitForSelector('.cm-editor')
      await p.locator('.cm-content').focus()
      await p.keyboard.press('Escape')
      await p.keyboard.press('Tab')
      assert.ok(await p.evaluate(()=>document.activeElement.matches('.editor .btn')))
      await click('.editor .options button:last-child')
      await click('.editor .btn')
      await check('.editor .retry')
      if(lang==='pt'){
        await p.locator('.cm-content').press('Control+a')
        await p.keyboard.insertText(id==='02.01'?'def total(orders): return 200\nprint(200)':'SELECT 1001,120 UNION ALL SELECT 1002,80')
        await p.locator('.cm-content').press('Control+Enter')
        await check('.testCases details:nth-child(2).missed')
        assert.match(await p.innerText('.testCases .missed'),/iguais/)
      }
      await click('.editorTools button')
      await p.fill('textarea',solution)
      await click('.editor .btn')
      await check('.editor .right')
      assert.ok((await p.innerText('.terminal')).includes(expected))
      assert.equal(await p.locator('.matched').count(),3)
    }
  }
  await click('.moves + .btn')
  await check('[data-activity=sequence] .retry')
  for(let n=4;n>1;n--)await p.press('.moves li:nth-child('+n+') button:first-of-type','Enter')
  await click('.moves + .btn')
  await check('[data-activity=sequence] .right')
  for(const lang of ['en','pt']){
    await go(lang,'X01')
    await p.press('.pair:nth-child(2)','Enter')
    assert.equal(await p.locator('.ledger tbody tr').count(),2)
    assert.match(await p.innerText('.ledger .response'),/40/)
    await click('.ledger .filterLine button')
    assert.equal(await p.locator('.ledger tbody tr').count(),8)
    if(lang==='en'){
      await click('.reconcile .btn')
      await check('.reconcile .retry')
      await click('.records button:nth-child(3)')
      await p.press('.records button:nth-child(7)','Space')
      await click('.reconcile .btn')
    }
    await check('.reconcile .right')
    await click('.reconcile .filterLine button')
    assert.equal(await p.locator('.records button:visible').count(),2)
    await click('.reconcile .filterLine button')
    await click('.threshold .options button')
    await check('.threshold .retry')
    await p.press('.threshold input','ArrowRight')
    assert.equal(await p.inputValue('.threshold input'),'25')
    await check('.threshold .right')
    await click('.threshold .options button:last-child')
    await check('.threshold .right')
    await click('.threshold summary')
    await click('.corrections button')
    assert.match(await p.innerText('.threshold > p'),/12[,.]5%/)
    await click('.corrections button:last-child')
    assert.match(await p.innerText('.threshold > p'),/0 \/ 8/)
    await click('.corrections button:last-child')
    await click('.corrections button')
    await click('.threshold summary')
  }
  await click('header .galleryLink')
  await check('.sampleList')
  const types=await p.locator('.sampleList a').evaluateAll(list=>list.map(a=>a.dataset.type))
  assert.equal(types.length,19)
  await p.evaluate(()=>document.documentElement.style.zoom='200%')
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.evaluate(()=>document.documentElement.style.zoom='')
  await p.fill('.sampleRail input','conciliacao')
  assert.equal(await p.locator('.sampleList a:visible').count(),1)
  await p.fill('.sampleRail input','')
  for(const lang of ['pt','en'])for(const type of types){
    await p.goto(base+'#/'+lang+'/@blocks/'+type)
    await p.waitForSelector('html[lang^='+lang+'] .sampleList [aria-current][data-type="'+type+'"]')
    await click('.sourceView summary')
    assert.ok((await p.locator('.sourceView pre').first().innerText()).trim().length>0)
  }
  for(const [lang,type] of [['pt','compare'],['en','sql']]){
    await p.goto(base+'#/'+lang+'/@blocks/'+type)
    await p.waitForSelector('html[lang^='+lang+'] .sampleList [aria-current][data-type="'+type+'"]')
    await click('.draft summary')
    for(const input of await p.locator('.draftFields input').all()){
      const name=await input.getAttribute('name')
      await input.fill(name==='id'?'09.09':name==='minutes'?'12':'Test '+name)
    }
    const waiting=p.waitForEvent('download')
    await click('.draftFields .btn')
    const zip=await (await waiting).path()
    const files=JSON.parse(execFileSync('python3',['-c','import zipfile,sys,json; f=zipfile.ZipFile(sys.argv[1]); print(json.dumps({n:f.read(n).decode() for n in f.namelist()}))',zip]))
    const unit=JSON.parse(files['unit.json'])
    assert.equal(unit.status,'draft')
    assert.equal(unit.minutes,12)
    for(const l of ['pt','en']){
      const parts=lesson(files['09.09/'+l+'.md'],JSON.parse(files['09.09/blocks.json']),l)
      assert.equal(parts.at(-1).type,type)
    }
  }
  await go('en','02.01')
  await p.waitForSelector('.cm-editor')
  await click('.editor .btn')
  await go('en','03.01')
  assert.equal(await p.locator('.editor .right').count(),1)
  await p.setViewportSize({width:320,height:800})
  await click('.expand')
  await click('.lessons a[href$="03.02"]')
  await check('.sqlCourse')
  await click('.workshopTop .returnLink')
  await click('.areaList[open] .listing[href$="01.01"]')
  await check('.desk')
  await p.route('**/02.01.json',r=>r.fulfill({status:503,body:'offline'}),{times:1})
  await p.goto(base+'#/en/data-engineering/2026.12/02.01')
  await check('main > button')
  await click('main > button')
  await check('.editor')
  await p.goto(base+'#/pt/@blocks/receipt')
  await click('.gallery a.galleryLink')
  await check('[data-activity=till]')
  assert.equal(await p.inputValue('.stepBar select'),'4')
  await click('.backStep')
  await check('[data-activity=tickets]')
  assert.ok(p.url().endsWith('/01.01/step-4'))
  await p.goto(base+'#/pt/data-engineering/2026.12/01.01/step-6')
  await check('main > button')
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
  console.log('Engine · five practices · 19 gallery samples per language · three test cases per runtime · PT/EN · SQL and Python workers · themes, 320–1180 px, keyboard, axe, on-demand loading, retry and no external requests OK')
}finally{await browser.close()}
