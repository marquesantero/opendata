import {chooseTheme} from './choose-theme.mjs'
// Exercise the actual decision editor, including alternative solutions and a new profile.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const base=process.argv[2],course='logic/2026.12'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await browser.newPage({reducedMotion:'reduce'})
const errors=[]
p.setDefaultTimeout(6000)
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>{
  const url=r.request().url()
  if(/^https?:/.test(url)&&(!url.startsWith(base)||url.includes('/runtime.js'))){errors.push(url);return r.abort()}
  return r.continue()
})
const pick=async name=>{
  await p.click('.studyTrigger')
  await p.click('[data-person='+name+']')
  await p.waitForSelector('.studyTrigger:text("'+name+'")')
}
const fit=async label=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label)
const rule=async(condition,action)=>{
  await p.click('.addRule')
  const row=p.locator('.instructions li').last()
  await row.locator('select').first().selectOption(condition)
  await row.locator('select').last().selectOption(action)
}
const data=async(lang,id)=>(await p.request.get(base+'content/'+lang+'/'+course+'/'+id+'.json')).json()
let visits=0,edits=0,exercises=0
try{
  for(const lang of ['pt','en']){
    await p.goto('about:blank')
    await p.setViewportSize({width:lang==='pt'?320:1150,height:850})
    const index=await data(lang,'index')
    assert.equal(index.units.length,26)
    assert.equal(index.minutes,index.units.reduce((n,u)=>n+u.minutes,0))
    for(const [i,u] of index.units.entries()){
      assert.deepEqual(u.requires,i?[index.units[i-1].id]:[])
      await p.goto(base+'#/'+lang+'/'+course+'/'+u.id+'/step-1')
      const parts=await data(lang,u.id)
      await p.waitForFunction(title=>document.querySelector('main h1')?.textContent===title,u.title)
      let step=-1
      for(const b of parts){
        const key=[lang,u.id,b.id].join('/')
        if(b.type==='heading'){
          if(++step)await p.selectOption('.stepBar select',String(step))
          await p.waitForFunction(title=>document.querySelector('.lesson h2')?.textContent===title,b.body)
          await fit(key)
          visits++
          continue
        }
        if(!b.id)continue
        const block=p.locator('[data-activity="'+b.id+'"]')
        await block.waitFor({state:'attached'})
        if(b.type==='logic'){
          if(!b.assessed){
            assert(!(await block.innerText()).includes(b.feedback))
            assert.equal(await block.locator('.reveal p').textContent(),b.hint)
          }
          await p.click('.walk .btn')
          await p.waitForSelector('.jetty [aria-current]')
          await p.click('.walk button:first-child')
          assert.equal(await p.inputValue('.scrub input'),'0')
          await p.click('.walk button:nth-child(3)')
          if(!b.assessed)assert((await block.innerText()).includes(b.feedback))
          if(u.id==='01.01'){
            assert.deepEqual(await p.locator('.registers dd').allTextContents(),['6','5','1'])
            await p.click('.logbook summary')
            assert.equal(await p.locator('.logbook tbody tr').count(),11)
            await p.click('.queueSettings summary')
            for(let j=0;j<3;j++)await p.locator('.customLine div button').first().click()
            await p.click('.walk .btn')
            assert.equal(await p.innerText('.registers div:last-child dd'),'6')
            assert(!(await block.innerText()).includes(b.feedback))
            assert.equal(await block.locator('.reveal').isVisible(),false)
            await p.click('.customLine > button:last-child')
            await p.locator('.scrub input').press('End')
            assert.equal(await p.innerText('.registers div:last-child dd'),'1')
            assert((await block.innerText()).includes(b.feedback))
            await fit(key)
          }
          if(!b.assessed)continue
          await p.click('.validateRules')
          await block.locator('.retry').waitFor()
          if(b.rules.length){
            assert(await block.locator('.runs p').count()>0)
            await block.locator('.logline .difference').waitFor()
            assert(Number(await p.inputValue('.scrub input'))>0)
          }
          while(await p.locator('.instructions li button').count())await p.locator('.instructions li button').first().click()
          if(b.policy!=='space')await rule('missing','wait')
          await rule('fits','board')
          if(b.policy==='queue')await rule('always','close')
          await p.click('.validateRules')
          assert.equal(await block.locator('.runs button').count(),1+b.cases.length,key)
          await fit(key)
          edits++
        }else if(b.type==='choice')await block.locator('button').nth(b.correct).click()
        else if(b.type==='number'){
          await block.locator('input').fill(String(b.expected))
          await block.locator('.btn').click()
        }else if(b.type==='order'){
          for(let j=b.items.length;j>1;j--)await block.locator('li:nth-child('+j+') button:first-of-type').click()
          await block.locator('.btn').click()
        }else continue
        await block.locator('.right').waitFor()
        exercises++
      }
    }
  }
  assert.equal(visits,156)
  assert.equal(edits,16)
  await p.goto(base+'#/pt/'+course+'/P02/step-2')
  await p.waitForSelector('.addRule')
  await pick('Lia')
  await rule('both','board')
  await p.click('.validateRules')
  await p.waitForSelector('.crossing .right')
  await p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  await p.reload()
  await pick('Lia')
  await p.waitForSelector('.instructions select')
  assert.equal(await p.locator('.instructions select').first().inputValue(),'both')
  await p.click('.validateRules')
  await p.click('.queueSettings summary')
  await p.click('.logbook summary')
  await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  for(const theme of ['light','dark','pink']){
    await chooseTheme(p,theme)
    for(const width of [320,1150]){
      await p.setViewportSize({width,height:820})
      await fit(theme)
      const findings=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
        .violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]))
      assert.deepEqual(findings,[],theme+' '+width+' '+JSON.stringify(findings))
    }
  }
  await p.goto(base+'#/pt/lab/'+course+'/P02-crossing')
  await p.waitForSelector('.solo .emptyRule')
  await rule('always','board')
  await p.click('.validateRules')
  await p.waitForSelector('.solo .difference')
  await p.goto(base+'#/pt/'+course+'/P02/step-2')
  await p.waitForSelector('.instructions select')
  assert.equal(await p.locator('.instructions select').first().inputValue(),'both')
  await pick('Rui')
  await p.waitForSelector('.emptyRule')
  assert.deepEqual(errors,[])
  console.log('Logic ·',visits,'PT/EN steps,',exercises,'checks, draft isolation, keyboard, axe in three themes OK')
}finally{await browser.close()}
