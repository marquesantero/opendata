import {chooseTheme} from './choose-theme.mjs'
// Run the bilingual program labs through the actual sandbox, without remote requests.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const base=process.argv[2],course='applied-python-data/2026.12'
const answers=JSON.parse(readFileSync(new URL('../courses/bike-solutions.json',import.meta.url)))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:320,height:840}})
const errors=[]
p.setDefaultTimeout(9000)
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>{
  const url=r.request().url()
  if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
  return r.continue()
})
const go=async(lang,id,step)=>{
  await p.goto(base+'#/'+lang+'/'+course+'/'+id+'/step-'+step)
  await p.waitForFunction(n=>document.querySelector('main:not([aria-busy]) .stepBar select')?.value===String(n-1),step)
}
const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
async function audit(){
  if(!await p.evaluate(()=>window.axe!==undefined))await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  const issues=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[],JSON.stringify(issues))
  await fit()
}
const output=()=>p.innerText('.editor .response')
async function run(source,ok){
  await p.fill('.editor textarea',source)
  await p.click('.editor .btn')
  await p.waitForSelector('.editor .btn:enabled',{timeout:58000})
  assert.equal(await p.locator('.editor .right').count(),Number(ok),p.url()+' · '+await output()+' · '+(await p.innerText('.programDisplay')).slice(0,200))
  await fit()
}
const pick=async who=>{
  await p.click('.studyTrigger')
  await p.click('[data-person='+who+']')
  await p.waitForSelector('.studyTrigger:text("'+who+'")')
}
let cases=0
try{
  for(const lang of ['pt','en']){
    const read=async id=>(await p.request.get(base+'content/'+lang+'/'+course+'/'+id+'.json')).json()
    await p.goto(base+'#/'+lang+'/courses/'+course)
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('a[download^=bikes]')])
    assert.equal(download.suggestedFilename(),'bikes-'+lang+'.zip')
    assert.equal(await download.failure(),null)
    await fit()
    const index=await read('index')
    assert.equal(index.units.length,25)
    assert.equal(index.minutes,3240)
    for(const {id} of index.units){
      const parts=await read(id)
      const task=parts.find(b=>b.scenarios)
      await go(lang,id,1)
      await p.waitForFunction(title=>document.querySelector('.lesson h2')?.textContent===title,parts[0].body)
      const prediction=parts.find(b=>b.type==='choice')
      const quiz=p.locator('[data-activity="predict"]')
      for(const [i,opt] of prediction.options.entries()){
        if(i===prediction.correct)continue
        await quiz.locator('button').nth(i).click()
        assert.ok((await quiz.locator('.retry').textContent()).includes(opt.feedback),lang+' '+id+' option '+i)
        await fit()
      }
      await quiz.locator('button').nth(prediction.correct).click()
      assert.ok((await quiz.locator('.right').textContent()).includes(prediction.options[prediction.correct].feedback))
      await fit()
      await go(lang,id,2)
      await p.click('.editorTools button')
      assert.equal(await p.inputValue('.editor textarea'),task.starter)
      if(['bike-stock','bike-alert','bike-gaps'].includes(task.id)){
        await p.locator('.bikeSlots button').nth(2).click()
        if(id!=='12.01')assert.match(await p.innerText('.bikeCaption'),/Sem sinal|Offline/)
        if(id==='10.01'){
          await p.locator('.bikeStation input').press('End')
          assert.match(await p.innerText('.bikeStation p'),/HOLD/)
          await p.locator('.bikeStation input').press('Home')
          assert.match(await p.innerText('.bikeStation p'),/PASS/)
        }
        for(const theme of ['pink','dark','light']){
          await chooseTheme(p,theme)
          await audit()
        }
      }
      if(['P03','11.02'].includes(id)){
        const actions=p.locator('.bikeDemo button')
        await actions.nth(0).click()
        await actions.nth(2).click()
        assert.match(await p.innerText('.bikeLedger'),/Cursor 0/)
        await actions.nth(0).click()
        await actions.nth(1).click()
        assert.match(await p.innerText('.bikeLedger'),/Cursor 1/)
        await audit()
      }
      if(id==='P12'){
        const meter=p.locator('.bikeDemo input')
        await meter.press('End')
        assert.equal(await p.locator('.bikeRow span').first().innerText(),'2')
        assert.match(await p.innerText('.bikeDemo p'),/revis.*2/)
        await audit()
      }
      // Produce a normal but incorrect output, so every case shows its own hint.
      await run(id==='01.01'?task.starter.replace('count == 0','not count'):'print("?")',false)
      if(id==='01.01'){
        assert.equal(await p.locator('.programPair pre').first().textContent(),'3 2')
        await run('print("?")',false)
      }
      for(const [i,c] of task.scenarios.entries()){
        await p.locator('.caseTabs button').nth(i).click()
        assert.ok((await p.locator('.programDisplay').textContent()).includes(c.hint),lang+' '+id+' hint '+i)
        await fit()
      }
      await run(answers[id+'/'+task.id],true)
      assert.ok((await output()).includes(task.feedback))
      for(const [i,c] of task.scenarios.entries()){
        await p.locator('.caseTabs button').nth(i).click()
        assert.equal(await p.locator('.programPair pre').first().textContent(),c.expected)
        cases++
        await fit()
      }
      await go(lang,id,3)
      await p.click('.lesson details.reveal summary')
      await fit()
      console.log(lang,id,'OK')
    }
  }
  assert.equal(cases,160)
  await go('pt','P03',2)
  await pick('Lia')
  await p.click('.editorTools button')
  await p.fill('.editor textarea','print(237)')
  await p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  await p.reload()
  await pick('Lia')
  await p.waitForSelector('.cm-content:has-text("print(237)")')
  await go('en','P03',2)
  await p.click('.editorTools button')
  assert.equal(await p.inputValue('.editor textarea'),'')
  await go('pt','P03',2)
  await pick('Rui')
  await p.click('.editorTools button')
  assert.equal(await p.inputValue('.editor textarea'),'')
  assert.deepEqual(errors,[])
  console.log('Bikes · 160 scenarios, PT/EN, three themes, 320px, axe OK')
}finally{await browser.close()}
