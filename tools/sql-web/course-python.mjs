// End-to-end authoring acceptance for the second course. Only the loopback
// preview and its isolated Python worker execute learner programs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const base=process.argv[2],course='python-for-data/2026.12'
const corrections=JSON.parse(readFileSync(new URL('../courses/python-solutions.json',import.meta.url)))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await browser.newPage({reducedMotion:'reduce'})
const errors=[],requests=[],tested=new Map()
p.setDefaultTimeout(8500)
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>{
  const url=r.request().url()
  if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
  requests.push(url)
  return r.continue()
})
const go=async(lang,path)=>{
  await p.goto(base+'#/'+lang+'/'+path)
  await p.waitForSelector('main:not([aria-busy]) h1')
}
const pick=async name=>{
  await p.click('.studyTrigger')
  await p.click('[data-person='+name+']')
  await p.waitForSelector('.studyTrigger:text("'+name+'")')
}
const load=async(lang,id)=>(await p.request.get(base+'content/'+lang+'/'+course+'/'+id+'.json')).json()
async function run(source,pass,label){
  await p.fill('.editor textarea',source)
  await p.click('.editor .btn')
  await p.waitForSelector('.editor .btn:enabled',{timeout:55000})
  const text=await p.innerText('.editor .response')
  assert.equal(await p.locator('.editor .right').count(),Number(pass),label+' '+text+' '+(await p.innerText('.terminal')).slice(-160))
  if(!pass)assert(await p.locator('.missed').count(),label)
}
let steps=0,exercises=0
try{
  for(const lang of ['pt','en']){
    await p.goto('about:blank')
    const index=await load(lang,'index')
    assert.equal(index.units.length,18)
    assert.equal(index.units.filter(u=>u.id.startsWith('P')).length,3)
    assert.equal(index.units.reduce((m,u)=>m+u.minutes,0),index.minutes)
    await p.setViewportSize({width:lang==='pt'?1100:320,height:850})
    await go(lang,'courses/'+course)
    assert.equal(await p.locator('.listing').count(),18)
    await p.click('.intro a')
    await p.waitForSelector('[data-activity=arrival]')
    assert(!requests.some(url=>url.includes('workshops/')))
    if(lang==='pt')assert(!requests.some(url=>url.includes('runtime.js')))
    for(const [i,u] of index.units.entries()){
      assert.deepEqual(u.requires,i?[index.units[i-1].id]:[])
      const parts=await load(lang,u.id)
      if(i)await go(lang,course+'/'+u.id)
      assert.equal(await p.innerText('main h1'),u.title)
      let step=-1
      for(const part of parts){
        if(part.type==='heading'){
          if(++step)await p.selectOption('.stepBar select',String(step))
          await p.waitForFunction(title=>document.querySelector('.lesson h2')?.textContent===title,part.body)
          const width=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
          if(width>0)errors.push([lang,u.id,step,width])
          steps++
          continue
        }
        if(!part.id)continue
        const block=p.locator('[data-activity="'+part.id+'"]')
        const key=u.id+'/'+part.id
        await block.waitFor({state:'attached'})
        if(part.type==='dataset'){
          await block.locator('th button').last().click()
          await block.locator('input').fill(String(part.rows[0][0]))
          assert(await block.locator('tbody tr').count()>0)
          continue
        }
        if(part.type==='choice'){
          const buttons=block.locator('button')
          await buttons.nth((part.correct+1)%part.options.length).click()
          await block.locator('.retry').waitFor()
          await buttons.nth(part.correct).click()
        }else if(part.type==='number'){
          await block.locator('input').fill(String(part.expected))
          await block.locator('.btn').click()
        }else if(part.type==='order'){
          for(let j=part.items.length;j>1;j--)await block.locator('li:nth-child('+j+') button:first-of-type').click()
          await block.locator('.btn').click()
        }else if(part.type==='python'){
          const [before,after]=corrections[key]
          assert(part.starter.includes(before),key)
          const solution=part.starter.replace(before,after)
          const spec=[part.starter,part.expected,part.function,part.cases?.map(c=>[c.input,c.expected])]
          if(lang==='en'){
            assert.deepEqual(spec,tested.get(key),key)
          }else tested.set(key,spec)
          await block.locator('.cm-editor').waitFor()
          await block.locator('.editorTools button').click()
          if(lang==='pt'&&['01.02/name','03.03/csv-total','03.07/test'].includes(key))await run(part.starter,false,key)
          if(part.cases){
            await run('def '+part.function+'(values):\n    return '+part.expected+'\nprint('+part.expected+')',false,key)
            assert.equal(await block.locator('.matched').count(),1)
          }
          await run(solution,true,key)
          assert.equal(await block.locator('.response.right').textContent(),
            (lang==='pt'?'Isso mesmo. ':'That’s right. ')+part.feedback,lang+' '+key)
          assert.equal(await block.locator('.matched').count(),1+(part.cases?.length??0))
        }else continue
        await block.locator('.right').waitFor()
        exercises++
      }
      assert(step>=3)
      if(lang==='pt')console.log('Python',u.id,'OK')
    }
  }
  assert.equal(tested.size,Object.keys(corrections).length)
  assert.deepEqual(await p.evaluate(()=>indexedDB.databases()),[])
  await p.goto('about:blank')
  await go('pt',course+'/01.01/step-3')
  await pick('Lia')
  await p.waitForSelector('.cm-editor')
  await p.click('.editorTools button')
  await run('print(8 + 6)',true,'draft')
  await p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  await go('pt','data-engineering/2026.12/01.01')
  await p.click('.problem button:first-child')
  await p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  await go('pt','learning')
  assert.equal(await p.locator('.bookmark').count(),2)
  await p.click('.bookmark a[href*="python-for-data"]')
  await p.waitForSelector('.cm-content:has-text("8 + 6")')
  assert(p.url().endsWith('/01.01/at-edit'))
  await pick('Rui')
  await p.waitForSelector('.cm-content:has-text("8 + 5")')
  assert.deepEqual(errors,[])
  console.log('Python ·',steps,'PT/EN steps,',tested.size,'programs,',exercises,'successful interactions, cross-course resume and isolation OK')
}finally{await browser.close()}
