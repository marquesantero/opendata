import {chooseTheme} from './choose-theme.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.argv[2]+'?etapa=12'
const first='data-engineering/2026.12',later='data-engineering/2027.01',other='analytics/2026.12'
const errors=[]
try{
  const context=await browser.newContext({viewport:{width:1100,height:800},reducedMotion:'reduce'})
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
  context.setDefaultTimeout(7000)
  await context.route('**/*',route=>{
    const url=route.request().url()
    if(/^https?:/.test(url)&&!url.startsWith(process.argv[2])){
      errors.push(url)
      return route.abort()
    }
    return route.continue()
  })
  async function go(p,scope=first,id='01.01',lang='pt'){
    await p.goto(base+'#/'+lang+'/'+scope+'/'+id)
    await p.waitForSelector('a[aria-current][href="#/'+lang+'/'+scope+'/'+id+'"]',{state:'attached'})
  }
  const saved=p=>p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  async function pick(p,name){
    if(!await p.isVisible('.studyDialog'))await p.click('.studyTrigger')
    await p.click('[data-person='+name+']')
    await p.waitForSelector('.studyTrigger:text("'+name+'")')
  }
  async function exportBook(p){
    if(!await p.isVisible('.studyDialog'))await p.click('.studyTrigger')
    const download=p.waitForEvent('download')
    await p.click('.studyExport')
    const data=JSON.parse(readFileSync(await (await download).path()))
    await p.keyboard.press('Escape')
    return data
  }
  async function upload(p,data){
    if(!await p.isVisible('.studyDialog'))await p.click('.studyTrigger')
    await p.setInputFiles('.studyDialog input[type=file]',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  }
  const a=await context.newPage(),b=await context.newPage()
  await go(a)
  await a.click('.problem button:first-child')
  assert.deepEqual(await a.evaluate(()=>indexedDB.databases()),[])
  await pick(a,'Lia')
  assert.match(await a.innerText('.paging'),/0 de 6/)
  await go(b)
  await pick(b,'Lia')
  await a.click('.problem button:first-child')
  await saved(a)
  await b.click('.problem button:last-child')
  await b.waitForSelector('.studySignal:text("Outra aba")')
  await b.click('.studyTrigger')
  await b.click('.studyReload')
  await b.click('.studyPending .btn')
  await b.waitForSelector('.studyDialog',{state:'hidden'})
  await saved(b)
  assert.match(await b.innerText('.paging'),/1 de 6/)
  await b.close()
  await a.selectOption('.stepBar select','2')
  await a.click('[data-activity=equal] button:last-child')
  await a.selectOption('.stepBar select','3')
  await a.click('[data-activity=bookings] button:nth-child(2)')
  await a.click('[data-activity=revenue] button:last-child')
  await saved(a)
  await a.click('.studyTrigger')
  assert.deepEqual(await a.locator('.studyCounts strong').allTextContents(),['1 / 66','0 / 12','0 / 8'])
  await a.click('.reviewDate')
  await a.waitForSelector('.reviewDate:text("Remover")')
  await a.keyboard.press('Escape')
  const answer=await exportBook(a)
  await go(a,first,'02.01')
  await a.selectOption('.stepBar select','6')
  await a.waitForSelector('[data-activity=python-1] .cm-editor')
  await a.click('.editorTools button')
  await a.fill('.editor textarea','print("rascunho")')
  await saved(a)
  await a.click('.lang button[data-lang=en]')
  await a.waitForSelector('html[lang=en] .cm-editor')
  await a.click('.editorTools button')
  assert.doesNotMatch(await a.inputValue('.editor textarea'),/rascunho/)
  await a.fill('.editor textarea','print("draft")')
  await a.waitForSelector('.studySignal:text("Saved in this browser")')
  await go(a,first,'03.01')
  await a.click('.studyTrigger')
  await a.click('.studyResume')
  await a.waitForSelector('[data-activity=python-1] .cm-editor')
  await a.click('.editorTools button')
  assert.equal(await a.inputValue('.editor textarea'),'print("rascunho")')
  const original=await exportBook(a)
  assert.equal(original.study.units['01.01'].completedAt,answer.study.units['01.01'].completedAt)
  for(const scope of [later,other]){
    await a.selectOption('aside select',scope)
    await a.waitForSelector('a[href$="'+scope+'/01.01"][aria-current]',{state:'attached'})
    assert.equal((await exportBook(a)).study.last,null)
    await upload(a,original)
    await a.waitForSelector('.studyDialog .response:text("outro curso")')
    await a.keyboard.press('Escape')
    await a.click('.problem button:first-child')
    await saved(a)
  }
  await a.click('.studyTrigger')
  await a.click('.otherCourses summary')
  await a.click('.otherCourses a[href*="data-engineering/2026.12"]')
  await a.waitForSelector('[data-activity=python-1] .cm-editor')
  assert.equal(a.url().split('#')[1],'/pt/'+first+'/02.01/at-python-1')
  await go(a)
  await pick(a,'Rui')
  assert.deepEqual((await exportBook(a)).study.units,{})
  await a.click('.problem button:last-child')
  await saved(a)
  await pick(a,'Lia')
  assert.deepEqual(await exportBook(a),original)
  const invalid=structuredClone(original)
  invalid.study.units['02.01'].drafts['python-1'].en=['invalid']
  await upload(a,invalid)
  await a.waitForSelector('.studyDialog .response:text("inválido")')
  assert.deepEqual(await exportBook(a),original)
  await a.click('.studyTrigger')
  await a.click('.studyErase')
  await a.click('.studyPending .btn')
  await a.waitForSelector('.studyDialog',{state:'hidden'})
  await saved(a)
  assert.deepEqual((await exportBook(a)).study.units,{})
  await upload(a,original)
  await a.click('.studyPending .btn')
  await a.waitForSelector('.studyDialog',{state:'hidden'})
  await saved(a)
  assert.deepEqual(await exportBook(a),original)
  await a.reload()
  await a.waitForSelector('.studyTrigger:text("Visitante")')
  await pick(a,'Lia')
  assert.deepEqual(await exportBook(a),original)
  for(const scope of [later,other]){
    await go(a,scope)
    assert.deepEqual((await exportBook(a)).study.units['01.01'].passed,['checkout'])
  }
  await go(a)
  await pick(a,'Rui')
  assert.deepEqual((await exportBook(a)).study.units['01.01'].passed,[])
  // Fail an actual IndexedDB write, keep the draft in memory, retry and reload.
  await a.evaluate(()=>{
    const put=IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put=function(...args){
      if(this.name==='books'){
        IDBObjectStore.prototype.put=put
        throw new DOMException('Full','QuotaExceededError')
      }
      return put.apply(this,args)
    }
  })
  await a.click('.problem button:first-child')
  await a.waitForSelector('.studySignal:text("Não foi possível")')
  await a.click('.studySignal button')
  await a.click('.studyRetry')
  await saved(a)
  await a.reload()
  await a.waitForSelector('.studyTrigger')
  await pick(a,'Rui')
  assert.deepEqual((await exportBook(a)).study.units['01.01'].passed,['checkout'])
  await a.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  for(const width of [320,768,1100]){
    await a.setViewportSize({width,height:720})
    for(const theme of ['light','dark','pink']){
      await chooseTheme(a,theme)
      await a.click('.studyTrigger')
      assert.ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth))
      const violations=await a.evaluate(async()=>(await axe.run(document,{runOnly:{type:'rule',values:['color-contrast','button-name','label','aria-dialog-name','link-name']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
      assert.deepEqual(violations,[])
      await a.keyboard.press('Escape')
    }
  }
  assert.deepEqual(errors,[])
  console.log('Study profiles · 2 tabs, 2 profiles, 2 editions, 2 courses, graded lesson, reviews, drafts, restore, deletion, no external traffic, axe and 3 themes OK')
}finally{await browser.close()}
