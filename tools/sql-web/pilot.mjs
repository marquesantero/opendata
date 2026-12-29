import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const {DESK,STUDENT,CHROMIUM}=process.env
const browser=await chromium.launch({executablePath:CHROMIUM})
const errors=[],origins=[DESK,STUDENT].map(url=>new URL(url).origin)
try{
 const context=await browser.newContext({viewport:{width:375,height:800},reducedMotion:'reduce'})
 context.setDefaultTimeout(12000)
 await context.route('**/*',async route=>{
  const req=route.request()
  if(req.method()==='GET'&&origins.includes(new URL(req.url()).origin))return route.continue()
  errors.push('Unexpected network request')
  await route.abort()
 })
 context.on('page',p=>p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)}))
 const desk=await context.newPage(),p=await context.newPage()
 p.on('console',msg=>{if(msg.type()==='error')console.log('student',msg.text().slice(0,240))})
 const get=async(selector)=>{
  const [d]=await Promise.all([desk.waitForEvent('download'),desk.click(selector)])
  return readFileSync(await d.path(),'utf8')
 }
 const file=r=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(r))})
 const open=async()=>{
  await p.goto(await desk.getAttribute('#student','href'))
  assert.equal(new URL(p.url()).origin,origins[1])
  assert.equal(await p.locator('#answer').count(),0)
 }
 const fit=async page=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url())
 const run=async output=>{
  await p.click('#run')
  await p.waitForSelector('#run:enabled',{timeout:55000})
  assert.equal((await p.innerText('#output')).trim().replace(/ +/g,' '),output)
 }
 const exercise=async(profile,later)=>{
  await open()
  await p.waitForSelector('h1')
  if(profile==='python'){
   await run(later?'42':'31')
   await p.fill('#code',(await p.inputValue('#code')).replace(later?'18':'12',later?'23':'16'))
   await run(later?'52':'39')
  }else if(profile==='sql'){
   await p.fill('#code','SELECT id, amount FROM bookings WHERE canceled=0 ORDER BY amount DESC')
   await run(later?'id amount\n43 60\n42 20':'id amount\n13 45\n11 25\n14 15')
  }else{
   const lines=(await p.innerText('#data')).split('\n').slice(1).map(line=>line.trim().split(/\s+/))
   assert.equal(lines.length,4)
   const balance=new Map()
   let hold=false
   for(const [,id,v,amount] of [...lines,...lines]){
    const last=balance.get(id)
    if(!last||last.v<Number(v))balance.set(id,{v:Number(v),value:Number(amount)})
    else if(last.v===Number(v)&&last.value!==Number(amount))hold=true
   }
   assert.equal([...balance.values()].reduce((n,x)=>n+x.value,0),later?24:22)
   assert.equal(hold,later)
  }
  await fit(p)
 }
 const finish=async()=>{
  await desk.click('#correct')
  await desk.fill('#attempts','2')
  await desk.selectOption('#field-decision','shown')
  assert.equal(await desk.inputValue('#field-help'),'')
  await desk.selectOption('#field-help','none')
  await desk.click('#save')
 }
 assert.notEqual(...origins)
 assert.equal((await context.request.get(STUDENT+'observer.js')).status(),404)
 assert.equal((await context.request.get(DESK+'task.html')).status(),404)
 const records=[]
 for(const language of ['pt','en'])for(const profile of ['python','sql','replay']){
  console.log('Pilot ·',profile,language)
  await desk.goto(DESK)
  if(process.env.PILOT_PREVIEW&&language==='pt'&&profile==='python'){
   await desk.setViewportSize({width:980,height:740})
   await desk.screenshot({path:process.env.PILOT_PREVIEW+'/desk.png',fullPage:true})
   await desk.setViewportSize({width:375,height:800})
  }
  await fit(desk)
  await desk.selectOption('#profile',profile)
  await desk.selectOption('#language',language)
  await desk.click('#begin')
  await desk.click('#start')
  assert.ok(await desk.isHidden('#activity'))
  await desk.check('#accept')
  await desk.click('#start')
  await fit(desk)
  if(process.env.PILOT_PREVIEW&&language==='pt'&&profile==='python')
   await desk.screenshot({path:process.env.PILOT_PREVIEW+'/timer.png',fullPage:true})
  await open()
  await p.waitForSelector('main h1')
  assert.equal(new URL(p.url()).hash,'#/'+language+'/home')
  await desk.click('#play')
  const route={python:'02.01',sql:'03.01',replay:'P07'}[profile]
  await p.goto(STUDENT+'#/'+language+'/grade/'+route)
  if(profile==='python'){
   const editor=p.locator('.pythonCourse .cm-content')
   await editor.click()
   await p.keyboard.press('ControlOrMeta+a')
   await p.keyboard.insertText('book = 70\npencil_case = 50\nbackpack = 95\ntotal = book + pencil_case + backpack\nprint(total)')
   await p.click('[data-tool="run"]')
   await p.waitForFunction(()=>document.querySelector('.pyResult')?.textContent.includes('215'),null,{timeout:55000})
  }else if(profile==='sql'){
   await p.click('.odPractice [data-challenge]')
   await p.fill('.odPractice textarea','SELECT id, amount FROM counter WHERE canceled=0 ORDER BY amount DESC')
   await p.click('.odPractice [data-run]')
   await p.waitForSelector('.odPractice [data-run]:enabled',{timeout:55000})
   assert.match(await p.innerText('.odPractice [role=status]'),/Conferiu|That matches/)
  }else{
   await p.click('.giroCluster summary')
   await p.click('.giroCluster [data-demo]')
   await p.locator('.giroCluster .runTabs button').nth(1).click()
   await p.waitForSelector('.giroCluster .runLog .again')
   assert.match(await p.innerText('.giroCluster .runLog'),/24/)
  }
  await desk.click('#waiting')
  await desk.evaluate(()=>{const now=performance.now.bind(performance);performance.now=()=>now()+5000})
  await desk.click('#pause')
  await desk.click('#play')
  await finish()
  await desk.click('#play')
  await exercise(profile,false)
  await finish()
  const first=JSON.parse(await get('#download'))
  assert.equal(first.mode,'practice')
  assert.equal(first.stages.length,2)
  assert.ok(first.stages[0].wait>=5&&first.stages[0].wait<10)
  await desk.reload()
  await desk.setInputFiles('#load',file(first))
  await desk.check('#accept')
  await desk.selectOption('#delay','three')
  await desk.click('#start')
  await desk.click('#play')
  await exercise(profile,true)
  await finish()
  const second=JSON.parse(await get('#download'))
  assert.equal(second.token,first.token)
  assert.deepEqual(second.stages.slice(0,2),first.stages)
  records.push(second)
  await desk.reload()
 }
 await desk.click('#welcome summary')
 await desk.setInputFiles('#files',[records[0],records[1],records[0]].map(file))
 await desk.click('#report')
 await desk.waitForFunction(()=>document.getElementById('notice').textContent.includes('duas fichas'))
 await desk.setInputFiles('#files',records.map(file))
 const summary=await get('#report')
 assert.match(summary,/ENSAIO FICTÍCIO/)
 assert.match(summary,/6 de 6 pares/)
 for(const r of records)assert.ok(!summary.includes(r.token))
 await desk.setInputFiles('#load',file({...records[0],name:'extra'}))
 await desk.waitForSelector('#notice:not(:empty)')
 assert.ok(await desk.isHidden('#session'))
 await desk.click('#begin')
 await desk.check('#accept')
 await desk.click('#start')
 await desk.click('#play')
 await desk.click('#technical')
 await desk.click('#save')
 await desk.click('#skip')
 const interrupted=JSON.parse(await get('#download'))
 assert.equal(interrupted.stages[0].state,'technical')
 assert.equal(interrupted.stages[0].result,'na')
 assert.equal(interrupted.stages[1].state,'skipped')
 desk.once('dialog',d=>d.accept())
 await desk.click('#discard')
 await desk.waitForSelector('#welcome')
 assert.equal(await desk.isVisible('#done'),false)
 assert.deepEqual(await desk.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
 assert.deepEqual(errors,[])
 console.log('Pilot · two isolated origins, PT/EN, 6 first sessions and returns, Python, SQL, replay, summary OK')
}finally{await browser.close()}
