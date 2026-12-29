// Compare visits to the same statement before and after the learner repairs the loop.
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.argv[2]
try{
  for(const lang of ['pt','en']){
    const page=await browser.newPage({viewport:{width:320,height:780},reducedMotion:'reduce'})
    page.setDefaultTimeout(5000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
    await page.goto(base+'#/'+lang+'/logic/2026.12/05.03/step-2')
    await page.click('.watchPanel summary')
    const watch=page.locator('.watchLine'),next=page.locator('.nextVisit')
    await watch.selectOption('1')
    await page.click('.algoPlay')
    await page.waitForSelector('.algoLine.executed[data-line="1"]')
    await page.waitForTimeout(1050)
    assert.equal(await page.inputValue('.algoScrub input'),'1')
    assert(await next.isDisabled())
    await watch.selectOption('5')
    const pos=()=>page.getAttribute('.locker[aria-current]','aria-label')
    await next.click()
    assert.match(await pos(),/1/)
    await next.click()
    assert.match(await pos(),/1/)
    await page.selectOption('[data-line="3"] + .algoBody > .algoSection > .algoAdd','set')
    await page.locator('[data-line="6"] select').last().selectOption('next')
    await watch.selectOption('5')
    await next.click()
    assert.match(await pos(),/1/)
    await next.click()
    assert.match(await pos(),/3/)
    assert.match(await page.innerText('.watchInfo'),/2 \/ 4/)
    await page.click('.algoListing summary')
    const waiting=page.waitForEvent('download')
    await page.click('.algoDownload')
    const file=await waiting
    const text=readFileSync(await file.path(),'utf8')
    assert.equal(file.suggestedFilename(),lang==='pt'?'armarios.txt':'lockers.txt')
    assert(text.includes(lang==='pt'?'    posição ← posição + 1':'    position ← position + 1'))
    assert(text.endsWith(lang==='pt'?'Fim do Enquanto\nDevolver contagem\n':'End While\nReturn count\n'))
    await page.selectOption('.lockerConfig select:first-of-type','1')
    await page.click('.locker')
    assert(await next.isDisabled())
    assert.match(await page.innerText('.watchInfo'),/alcançada|never reached/)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.click('.algoPlay')
    await page.goto(base+'#/'+lang+'/logic/2026.12/05.02/step-2')
    await page.waitForSelector('[data-line="5"].op-set')
    await page.waitForTimeout(1100)
    assert.equal(await page.inputValue('.algoScrub input'),'0')
    assert.deepEqual(errors,[])
    await page.close()
  }
  console.log('Line monitor · PT/EN, automatic pause, visits before and after repair, unreachable lines and navigation OK')
}finally{await browser.close()}
