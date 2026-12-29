import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chooseTheme} from './choose-theme.mjs'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await browser.newPage({viewport:{width:320,height:850},reducedMotion:'reduce'})
const errors=[],requests=[]
p.setDefaultTimeout(10000)
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>{
  const url=r.request().url()
  if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
  requests.push(url)
  return r.continue()
})
const axe=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
async function audit(){
  if(!await p.evaluate(()=>!!window.axe))await p.evaluate(axe)
  const issues=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[],p.url()+' '+JSON.stringify(issues))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
}
const gallery=async(lang,type)=>{
  await p.goto(base+'#/'+lang+'/@blocks/'+type)
  await p.waitForSelector('html[lang^='+lang+'] .sampleList [aria-current][data-type="'+type+'"]',{state:'attached'})
}
const find=s=>p.locator('.bench '+s)
const reset=()=>find('.benchReset').press('Enter')
const rowCount=async n=>assert.equal(await find('tbody tr').count(),n)
const summary=()=>find('.readout').innerText()
const run=async()=>{
  await find('.benchControls .btn').click()
  await p.waitForSelector('.benchControls .btn:enabled',{timeout:105000})
  assert.equal(await find('.trialOutput:visible').count(),2,await summary())
  return find('.trialOutput').allTextContents()
}
try{
  for(const lang of ['pt','en']){
    for(const type of ['table','list','snippet','contrast','related','lens','join','memory','flow','sandbox']){
      await gallery(lang,type)
      for(const theme of ['dark','pink','light']){
        await chooseTheme(p,theme)
        await audit()
      }
      if(type==='table'){
        assert.equal(await p.locator('.readingGrid th[scope=col]').count(),3)
        await p.locator('.readingScroll').focus()
        await p.keyboard.press('ArrowRight')
      }
      if(type==='snippet')assert.match(await p.locator('.readingCode code').textContent(),/"bikes":0/)
      if(type==='list')assert.equal(await p.locator('ol.readingList li').count(),3)
      if(type==='contrast')assert.equal(await p.locator('dl.readingPair dt').count(),2)
      if(type==='related'){
        await p.locator('.lessonReference').press('Enter')
        await p.waitForSelector('[data-activity="bike-sql"]')
        assert(p.url().endsWith('/'+lang+'/applied-python-data/2026.12/04.01/step-2'))
      }
      if(type==='lens'){
        await find('select').nth(0).selectOption('0')
        await find('select').nth(2).selectOption('0')
        for(const i of [0,2,3])await find('input').nth(i).press('Space')
        assert.deepEqual(await find('tbody td').allTextContents(),['B','A'])
        assert(await find('input').nth(1).isDisabled())
        await find('select').nth(2).selectOption('3')
        assert.deepEqual(await find('tbody td').allTextContents(),['C'])
        await find('select').nth(0).selectOption('2')
        assert.match(await summary(),/0 \/ 4/)
        await reset()
        await rowCount(4)
      }
      if(type==='join'){
        await rowCount(4)
        await find('.benchControls select').selectOption('inner')
        await rowCount(3)
        await find('input').press('Space')
        await rowCount(2)
        assert.deepEqual(await find('tbody td').allTextContents(),['1','100','2','50'])
        await find('.chargeStrip select').nth(1).selectOption('3')
        await rowCount(3)
        assert.match(await summary(),/150/)
        await reset()
        await rowCount(4)
      }
      if(type==='memory'){
        await find('.operation button').press('Enter')
        assert.match(await summary(),/#1 \[A, B, C\].*#1 \[A, B, C\]/)
        await find('select').first().selectOption('copy')
        await find('select').last().selectOption('D')
        assert.match(await summary(),/#1 \[A, B\].*#2 \[A, B, D\]/)
        await find('.operation button').press('Enter')
        assert.equal(await find('.newItem').count(),0)
        await reset()
        assert.equal(await find('.objectList').count(),1)
      }
      if(type==='flow'){
        const action=async n=>find('.options button').nth(n).press('Enter')
        for(const n of [0,0,1,...Array(9).fill(0)])await action(n)
        assert.match(await find('.flowMath').innerText(),/3 \+ 3 \+ 5 \+ 1 = 12/)
        await action(2)
        assert(await find('.options button').first().isEnabled())
        await find('select').selectOption('atomic')
        for(const n of [0,1,...Array(6).fill(0)])await action(n)
        assert.match(await find('.flowMath').innerText(),/3 \+ 5 \+ 1 = 9/)
        await reset()
        assert.equal(await find('.flowTray strong').last().innerText(),'0')
      }
      if(type==='sandbox'){
        if(lang==='pt')assert(!requests.some(url=>/(runner|runtime)\.js/.test(url)))
        const output=await run()
        assert.match(output[0],/4\s+150/)
        assert.match(output[1],/3\s+150/)
        assert.equal(await find('.trialOutput mark').count(),2)
        assert.match(await summary(),/2\./)
        await find('textarea').first().fill("SELECT '<em>test</em>'")
        await find('.trial button').first().click()
        await p.waitForSelector('.benchControls .btn:enabled',{timeout:58000})
        assert.equal(await find('.trialOutput em').count(),0)
        assert.match(await find('.trialOutput').first().textContent(),/<em>test/)
        await reset()
        assert.equal(await find('.trialOutput:visible').count(),0)
      }
      console.log(lang,type,'OK')
    }
    await p.goto(base+'#/'+lang+'/applied-python-data/2026.12/09.01/step-3')
    await p.waitForSelector('[data-activity=averages]')
    assert.deepEqual((await run()).map(v=>v.trim()),['6.0','4.0'])
    assert.match(await summary(),/1\./)
    for(const field of await find('textarea').all())await field.fill((await field.inputValue()).replace('2, 2, 2], [10','2, 2], [2, 10'))
    assert.deepEqual((await run()).map(v=>v.trim()),['4.0','4.0'])
    assert.match(await summary(),/coincidem|match/)
    await find('textarea').first().fill('print(1 / 0)')
    await run()
    assert.match(await find('.fault').first().textContent(),/ZeroDivisionError/)
    await find('.trial').last().locator('button').last().click()
    assert.equal(await find('textarea').first().inputValue(),await find('textarea').last().inputValue())
    await find('textarea').first().fill('while True: pass')
    await find('.trial button').first().click()
    await find('.benchControls button').nth(1).click()
    assert.match(await summary(),/interrompida|stopped/)
    await reset()
    await audit()
  }
  assert.deepEqual(errors,[])
  console.log('Learning · 10 components · 2 languages · 3 themes · keyboard, axe, 320px, Python and SQL OK')
}finally{await browser.close()}
