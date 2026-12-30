// Test the five native Farol units from a learner's perspective.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {chooseTheme} from './choose-theme.mjs'

const base=process.argv[2],key='data-engineering/2026.12/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const axe=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
const issues=[]
const file=async(page,selector)=>{
  const download=page.waitForEvent('download')
  await page.click(selector)
  return readFileSync(await (await download).path(),'utf8')
}
const choices=['2','2','0','3','2','2','1','1']
const clean=s=>s.replace(/\s+/g,' ').trim()
try{
  for(const lang of ['pt','en']){
    const p=await browser.newPage({viewport:{width:320,height:850},reducedMotion:'reduce'})
    p.setDefaultTimeout(8000)
    for(const page of [p]){
      page.on('pageerror',e=>issues.push(e.message))
      await page.route('**/*',r=>{
        const url=r.request().url()
        if(/^https?:/.test(url)&&(!url.startsWith(base)||page===p&&url.includes('/workshops/'))){
          issues.push(url)
          return r.abort()
        }
        return r.continue()
      })
    }
    const root=base+'?etapa=12#/'+lang+'/'+key
    const go=async(id,n)=>{
      await p.goto(root+id+'/step-'+n)
      await p.waitForFunction(({id,n})=>document.querySelector('.rail a[aria-current]')?.hash.endsWith('/'+id)&&
        document.querySelector('main:not([aria-busy]) .stepBar select')?.value===String(n-1),{id,n})
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' '+n)
    }
    const audit=async()=>{
      const findings=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
        .violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]))
      assert.deepEqual(findings,[],p.url()+' '+JSON.stringify(findings))
    }
    await go('01.03',1)
    await p.evaluate(axe)
    for(const id of ['01.03','01.04','01.05','01.06','P01']){
      const response=await p.request.get(base+'content/'+lang+'/'+key+id+'.json')
      const steps=[]
      for(const b of await response.json()){
        if(b.type==='heading')steps.push([])
        if(b.type==='heading'||b.type==='text')steps.at(-1).push(b.body)
      }
      assert.equal(steps.length,4)
      for(let n=1;n<=4;n++){
        await go(id,n)
        const text=clean(await p.locator('.lesson').textContent())
        for(const original of steps[n-1]){
          const visible=clean(original.replace(/\*\*|`/g,''))
          assert(text.includes(visible),id+'/'+n+' '+visible)
        }
        await chooseTheme(p,['light','dark','pink'][n%3])
        await audit()
      }
    }
    await go('01.03',2)
    await p.click('.ordersBench .benchControls button:last-child')
    assert.equal(await p.locator('.ordersBench th').count(),3)
    await go('01.03',3)
    const sort=async values=>{
      for(const [i,v] of values.entries())await p.locator('.orderList select').nth(i).selectOption(v)
      await p.click('.ordersBench .btn')
      await p.waitForSelector('.ordersBench .response.right')
    }
    await p.click('.ordersBench .btn')
    assert.equal(await p.locator('.orderList small:not(:empty)').count(),8)
    await sort(choices.map(x=>x==='3'?'2':x))
    await go('01.04',1)
    const options=async expected=>{
      for(const [i,value] of expected.entries()){
        await p.locator('.benchControls button').nth(i).click()
        assert.equal(await p.textContent('.ratioMeter b'),value)
      }
    }
    await options(['0 / 4','1 / 4','2 / 4','3 / 4','4 / 4'])
    await go('01.04',3)
    await options(['5 / 7','4 / 5','4 / 7'])
    await go('01.05',1)
    await p.click('.benchControls button:last-child')
    assert.equal(await p.textContent('.picked b'),'2 min')
    await go('01.05',2)
    for(let j=0;j<=10;j++){
      if(j)await p.press('input[type=range]','ArrowRight')
      assert.deepEqual(await p.locator('.waitPair strong').allTextContents(),[(10+j)+' min','2 min'])
    }
    await go('01.05',3)
    assert.equal(await p.textContent('.picked b'),'42 min')
    await p.click('.benchControls button:last-child')
    assert.equal(await p.textContent('.picked b'),'8 min')
    await go('01.06',1)
    await options(['3 / 3','2 / 4','5 / 7','0 / 0'])
    await p.click('[data-order="1003"]')
    assert.equal(await p.textContent('.ratioMeter b:last-child'),'—')
    await p.click('[data-order="1007"]')
    assert.equal(await p.textContent('.ratioMeter b:last-child'),'0%')
    await p.click('[data-order="1001"]')
    assert.equal(await p.textContent('.ratioMeter b:last-child'),'50%')
    await audit()
    await go('01.06',3)
    await options(['40 / 40','20 / 40','30 / 40'])
    await go('P01',1)
    const checkReview=async()=>{
      await p.click('.reviewCase summary')
      for(let i=0;i<12;i++){
        const csv=await file(p,'[data-csv]')
        const [header,...lines]=csv.trim().split('\r\n')
        assert.equal(header,'order_id,delivered,on_time,canceled')
        const valid=lines.map(line=>line.split(',')).filter(r=>r[1]==='1'&&r[3]==='0')
        const n=valid.filter(r=>r[2]==='1').length
        await p.fill('.reviewCase [type=number]','999')
        await p.check('.reviewCase [value="'+(!valid.length?2:4*n>=3*valid.length?0:1)+'"][type=radio]')
        await p.fill('[data-reason]','Review '+i)
        await p.click('[data-verify]')
        assert((await p.getAttribute('.reviewCase a','href')).startsWith('#/'+lang+'/'+key))
        await p.fill('.reviewCase [type=number]',String(n))
        await p.click('[data-verify]')
        assert.equal(await p.locator('.caseExamples strong').count(),2)
        if(!i)await audit()
        await p.click('[data-new]')
      }
      assert.equal(await p.inputValue('[data-reason]'),'Review 0')
    }
    await checkReview()
    assert.deepEqual(await p.evaluate(()=>indexedDB.databases()),[])
    const pick=async name=>{
      await p.click('.studyTrigger')
      await p.click('[data-person='+name+']')
      await p.waitForSelector('.studyTrigger:text("'+name+'")')
    }
    await pick('Lia')
    await sort(choices)
    const calculate=async values=>{
      await p.click('.orderForm .btn')
      assert.equal(await p.locator('.orderForm .retry').count(),2)
      for(const [i,v] of values.entries())await p.locator('.orderForm input').nth(i).fill(v)
      await p.click('.orderForm .btn')
      assert.equal(await p.locator('.orderForm .right').count(),2)
    }
    await go('P01',2)
    await calculate(['4','5','4','7'])
    await go('P01',3)
    assert(!await p.isVisible('.orderForm'))
    await p.click('.ordersBench .benchControls button:last-child')
    await calculate(['4','6','4','7'])
    await go('P01',4)
    const sheet='.ordersBench .btn:last-child'
    await p.fill('.ordersBench input:first-child','12')
    await p.fill('.ordersBench input:last-child','15')
    await p.click('.ordersBench .btn:first-of-type')
    assert.equal(await p.textContent('.paging span'),lang==='pt'?'1 desafio para resolver':'1 challenge to solve')
    await p.locator('.ordersBench textarea').first().fill('First <b>reply</b>')
    await p.locator('.ordersBench textarea').last().fill('Second reply')
    await p.click('.ordersBench .btn:first-of-type')
    await p.waitForSelector('.studySignal:not(:empty)')
    await p.waitForFunction(s=>document.querySelector('.paging span')?.textContent===s,lang==='pt'?'Desafio resolvido':'Challenge solved')
    const output=await file(p,sheet)
    for(const value of ['4 / 5 · 80%','4 / 6 · 66'+(lang==='en'?'.':',')+'7%','4 / 7 · 57'+(lang==='en'?'.':',')+'1%','12 / 15','First <b>reply</b>','Second reply'])assert(output.includes(value),output)
    const other=lang==='en'?'pt':'en'
    await p.click('[data-lang="'+other+'"]')
    await p.waitForSelector('html[lang^='+other+'] main:not([aria-busy]) .ordersBench')
    assert(!(await file(p,sheet)).includes('Second reply'))
    await p.click('[data-lang="'+lang+'"]')
    await p.waitForSelector('html[lang^='+lang+'] main:not([aria-busy]) .ordersBench')
    assert.equal(await file(p,sheet),output)
    await p.reload()
    await p.waitForSelector('.ordersBench')
    assert(!(await file(p,sheet)).includes('Second reply'))
    await pick('Lia')
    assert.equal(await file(p,sheet),output)
    await pick('Rui')
    assert(!(await file(p,sheet)).includes('Second reply'))
    await pick('Lia')
    assert.equal(await file(p,sheet),output)
    await p.click('.ordersBench .benchControls button:first-child')
    await p.waitForSelector('.orderRow')
    assert.deepEqual(await p.locator('.orderRow select').evaluateAll(rows=>rows.map(x=>x.value)),choices)
    assert.deepEqual(issues,[])
    console.log(lang,'· 20 steps, order status, rates, waits, P90, sampling, 12 CSV reviews, worksheet, profiles and axe OK')
    await p.close()
  }
}finally{await browser.close()}
