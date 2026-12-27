import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
try{
 const p=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'#/pt/home')
 assert.equal(await p.evaluate(()=>loaded),false)
 await p.keyboard.press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.className),'skip')
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>document.activeElement.id),'content')
 await p.keyboard.press('/')
 await p.locator('dialog input').fill('03.01')
 await p.waitForSelector('.results a[href$="03.01"]')
 assert.match(await p.innerText('.count'),/resultado/)
 await p.locator('dialog input').fill('LGPD')
 await p.waitForSelector('.results a[href$="09.05"]')
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('dialog[open]').count(),0)
 await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
 const violations=[]
 for(const theme of ['light','dark','pink']){
  await p.evaluate(theme=>appearance.choose(theme),theme)
  for(const route of ['home','grade']){
   await p.goto(base+'#/pt/'+route)
   await p.waitForSelector(route==='home'?'.coast':'.phase')
   if(route==='grade')await p.evaluate(()=>document.querySelector('.phase details').open=true)
   const result=await p.evaluate(async()=> (await axe.run(document,{runOnly:{type:'rule',values:['color-contrast','button-name','link-name','label','aria-dialog-name','aria-valid-attr-value']}})).violations.map(v=>[v.id,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary?.slice(-180)])]))
   if(result.length)violations.push({route,theme,result})
  }
 }
 console.log(JSON.stringify(violations).slice(0,1750))
 assert.equal(violations.length,0)
 const refs=await p.evaluate(()=>Object.entries(modulesByCourse).flatMap(([k,v])=>v.modules.map(m=>!!findUnit(Study.companion(k,m[0])))))
 assert.equal(refs.length,61);assert.ok(refs.every(Boolean))
 assert.equal(await p.locator('[data-ready]').count(),24)
 await p.locator('[data-ready="0"]').first().evaluate(el=>el.click())
 assert.match(await p.locator('.studyGuide [role=status]').first().textContent(),/01.01/)
 await p.evaluate(async()=>{
  localStorage.setItem('open-data.sql.v1.report','select 5')
  localStorage.setItem('unrelated','ignore')
  const f=await IngestBench.operate('new',{name:'sample.jsonl',text:IngestBench.example()})
  const saved=await IngestBench.operate('commit',null,f.revision)
  const b=await Progress.backup()
  if(b.values.unrelated)throw Error('scope')
  await IngestBench.operate('delete',null,saved.revision)
  localStorage.removeItem('open-data.sql.v1.report')
  await Progress.restore(b)
  const loaded=await IngestBench.operate('read')
  if(loaded.pos!==3||loaded.raw!==saved.raw||localStorage.getItem('open-data.sql.v1.report')!=='select 5')throw Error('restore')
  try{await Progress.restore({...b,values:{unrelated:'bad'}});throw Error('accepted')}catch(e){if(e.message==='accepted')throw e}
  if(localStorage.getItem('unrelated')!=='ignore')throw Error('invalid backup')
 })
 await p.goto(base+'#/en/grade/03.01/world')
 await p.waitForSelector('#sample')
 await p.check('#sample')
 await p.click('[data-sql=run]')
 await p.waitForSelector('.pyResult table',{timeout:45000})
 assert.match(await p.innerText('#apiState'),/snapshot/)
 await p.goto(base+'#/en/grade/03.01/lab')
 await p.waitForSelector('#sqlFile')
 const tag='<b data-od-marker>literal</b>'
 await p.setInputFiles('#sqlFile',{name:'<b>sample.csv',mimeType:'text/csv',buffer:Buffer.from(tag+',n\n'+tag+',1\n')})
 await p.waitForSelector('.pyResult table',{timeout:45000})
 assert.ok((await p.innerText('.pyResult table')).includes(tag))
 assert.equal(await p.locator('[data-od-marker]').count(),0)
 assert.deepEqual(errors,[])
 console.log('Axe · 3 themes · navigation · backup · 61 references · CSV OK')
}finally{await browser.close()}
