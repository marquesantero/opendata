import {chooseTheme} from './choose-theme.mjs'
// Use the actual exercises and two unassisted cases. No cloud or analytics.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const axe=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
const expected=[[0,6],[4,3],[9,6,3],[42,17]]
const stamps=[['accept','accept','repeat','outside','accept','repeat','accept'],
  ['accept','accept','outside','accept','repeat','accept','repeat']]
const errors=[]
try{
  for(const lang of ['pt','en']){
    const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:lang==='pt'?320:1120,height:860}})
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{
      const url=r.request().url()
      if(!url.startsWith(base)||/runtime\.js|editor\.js/.test(url)){errors.push(url);return r.abort()}
      return r.continue()
    })
    const go=async(id,step=2)=>{
      await p.goto(base+'#/'+lang+'/logic/2026.12/'+id+'/step-'+step)
      await p.waitForSelector('main:not([aria-busy]) .collections')
    }
    const click=sel=>p.locator(sel).click()
    const pick=async name=>{
      await click('.studyTrigger')
      await click('[data-person='+name+']')
      await p.waitForSelector('.studyTrigger:text("'+name+'")')
    }
    const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
    const audit=async()=>{
      const v=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
        .violations.map(item=>[item.id,item.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])]))
      assert.deepEqual(v,[],p.url()+' '+JSON.stringify(v))
    }
    const themes=async()=>{
      for(const theme of ['dark','pink','light']){
        await chooseTheme(p,theme)
        for(const width of [320,1120]){
          await p.setViewportSize({width,height:840})
          await fit()
          await audit()
        }
      }
    }
    const download=async()=>{
      const ready=p.waitForEvent('download')
      await click('.deskDownload')
      return readFileSync(await (await ready).path(),'utf8')
    }
    const saved=()=>p.waitForSelector('.studySignal:text("'+(lang==='pt'?'Salvo neste navegador':'Saved in this browser')+'")')
    const codes=p.locator('.bookInputs input').first(),queries=p.locator('.bookInputs input').last()
    const costs=async()=>p.locator('.bookCosts b').allTextContents()
    for(let i=0;i<4;i++){
      await go('06.0'+(i+1))
      if(!i)await p.evaluate(axe)
      await fit()
      await click('.bookStep')
      assert.equal(await p.locator('.spine[aria-current]').count(),1)
      await p.locator('.bookSlider input').press('End')
      await p.waitForSelector('.bookFinish:disabled')
      if(i===0){
        await click('.bookSettings summary')
        await codes.fill('11, oo')
        await click('.bookInputs .btn')
        assert(await p.innerText('.bookInputs .response'))
        await codes.fill('')
        await click('.bookInputs .btn')
        await click('.bookFinish')
        assert.deepEqual(await p.locator('.bookSummary strong').allTextContents(),['0','0'])
        await codes.fill('42 17 35 17 58 26')
        await queries.fill('17')
        await click('.bookInputs .btn')
        await click('.bookFinish')
        assert.deepEqual(await p.locator('.bookSummary strong').allTextContents(),['2','2'])
        await click('.bookOriginal')
        assert.equal(await queries.inputValue(),'99')
      }
      if(i===1){
        assert.deepEqual(await p.locator('.bookEntries span').allTextContents(),['35 × 3','12 × 2','41 × 1','24 × 1'])
        await click('.bookBench .bookWalk button:first-child')
        assert.equal(await p.innerText('.spine.earlier .arrivalNo'),'#1')
      }
      if(i===2){
        assert.deepEqual(await costs(),['9','6','3'])
        assert.deepEqual(await p.locator('.bookLedger tbody td').allTextContents(),['42','1','1','17','2','2','99','0','0'])
        await themes()
        await click('.bookIndex')
        assert.deepEqual(await costs(),['9','1','0'])
        await click('.bookSettings summary')
        await queries.fill('99 99 99 99')
        await click('.bookInputs .btn')
        await click('.bookFinish')
        assert.deepEqual(await costs(),['24','6','4'])
        await codes.fill('10,11,12,13,14,15,16,17')
        await queries.fill('90,91,92,93,94')
        await click('.bookInputs .btn')
        await click('.bookFinish')
        assert.deepEqual(await costs(),['40','8','5'])
        await p.setViewportSize({width:320,height:840})
        await fit()
        await click('.bookOriginal')
      }
      if(i===3){
        await click('.bookModes button:last-child')
        await click('.bookFinish')
        assert.deepEqual(await p.locator('.arrivalNo').allTextContents(),['#2','#5','#4','#1','#3','#6'])
        assert.equal(await p.innerText('.bookSummary span:last-child strong'),'17')
        await click('.bookModes button:first-child')
        assert.deepEqual(await p.locator('.arrivalNo').allTextContents(),['#1','#2','#3','#4','#5','#6'])
      }
      await click('.bookChallenge .btn')
      await p.waitForSelector('.bookChallenge .retry')
      for(const [j,n] of expected[i].entries())await p.locator('.bookChallenge input').nth(j).fill(String(n))
      await click('.bookChallenge .btn')
      await p.waitForSelector('.bookChallenge .right')
    }
    assert.deepEqual(await p.evaluate(()=>indexedDB.databases()),[])
    await go('P06')
    await pick('Lia')
    await click('.deskCheck')
    await p.waitForSelector('.deskStamp[aria-invalid=true]')
    for(const [i,marks] of stamps.entries()){
      await p.locator('.bookModes button').nth(i).click()
      for(const [j,m] of marks.entries())await p.locator('.deskStamp').nth(j).selectOption(m)
      await p.fill('.deskAnswer','67')
    }
    const note=lang==='pt'?'O primeiro alerta mudou de 35 para 12.':'The first alert changed from 35 to 12.'
    await p.fill('.deskNote',note)
    await click('.deskCheck')
    await p.waitForSelector('.returnDesk .right')
    await saved()
    const report=await download()
    assert(report.includes(note)&&report.includes('35, 12, 35, 90')&&report.includes('12, 41, 90, 24'))
    await themes()
    await p.reload()
    await pick('Lia')
    await p.waitForFunction(s=>document.querySelector('.deskNote')?.value===s,note)
    assert.equal(await p.inputValue('.deskAnswer'),'67')
    await click('.deskCheck')
    await p.waitForSelector('.returnDesk .right')
    await pick('Rui')
    assert.equal(await p.inputValue('.deskNote'),'')
    assert.equal(await p.inputValue('.deskAnswer'),'')
    await pick('Lia')
    await go('P06',3)
    await p.fill('.deskNote','<em>12</em>')
    const answers=p.locator('.deskAnswer')
    await answers.first().fill('31,58')
    await answers.last().fill('46,58')
    await click('.deskCheck')
    await p.waitForSelector('.returnDesk .retry')
    await answers.first().fill('58,31')
    await click('.deskCheck')
    await p.waitForSelector('.returnDesk .right')
    await saved()
    assert((await download()).includes('<em>12</em>'))
    assert.equal(await p.locator('.returnDesk em').count(),0)
    await click('.customCase summary')
    for(const [input,guess,ok] of [
      ['90,24,24','24,24',false],['90,24,24','24',true],['','0',true],['12','',false],
      ['90,90','0',true],['58,31,46','31,58',false],['58,31,46','58,31',true]
    ]){
      await p.fill('.customCase .requests',input)
      await p.fill('.customCase .prediction',guess)
      await click('.customCase .btn')
      await p.waitForSelector('.customCase '+(ok?'.right':'.retry'))
    }
    assert((await download()).includes('58,31,46'))
    await saved()
    await fit()
    await p.evaluate(axe)
    await audit()
    await p.reload()
    await pick('Lia')
    await p.waitForFunction(()=>document.querySelector('.customCase .requests')?.value==='58,31,46')
    assert.equal(await p.inputValue('.customCase .prediction'),'58,31')
    await p.goto(base+'#/'+lang+'/lab/logic/2026.12/P06-transfer')
    await p.waitForSelector('.solo .deskNote')
    assert.equal(await p.inputValue('.deskNote'),'')
    await p.fill('.deskNote','solo')
    await go('P06',3)
    assert.equal(await p.inputValue('.deskNote'),'<em>12</em>')
    const alternate=lang==='pt'?'en':'pt'
    await p.goto(base+'#/'+alternate+'/logic/2026.12/P06/step-3')
    await p.waitForSelector('html[lang^='+alternate+'] main:not([aria-busy]) .deskNote')
    assert.equal(await p.inputValue('.deskNote'),'')
    await go('06.04')
    await click('.bookModes button:last-child')
    await click('.bookStep')
    await click('.bookStep')
    await p.locator('.bookChallenge input').first().fill('42')
    await saved()
    await p.reload()
    await pick('Lia')
    await p.waitForSelector('.bookModes button:last-child[aria-pressed=true]')
    assert.equal(await p.inputValue('.bookSlider input'),'2')
    assert.equal(await p.locator('.bookChallenge input').first().inputValue(),'42')
    await pick('Rui')
    assert.equal(await p.inputValue('.bookSlider input'),'0')
    assert.equal(await p.locator('.bookChallenge input').first().inputValue(),'')
    await p.close()
  }
  assert.deepEqual(errors,[])
  console.log('Collections · PT/EN, search, tally, lookup budget, stable order, two shifts, transfer, exports, isolation, three themes and axe OK')
}finally{await browser.close()}
