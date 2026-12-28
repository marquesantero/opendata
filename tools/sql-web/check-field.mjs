import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const solution=readFileSync(new URL('../check_field.py',import.meta.url),'utf8').match(/def reconcile[\s\S]*?(?=def test)/)[0]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(const lang of ['pt','en']){
  await p.goto(base+'#/'+lang+'/grade/P05')
  await p.click('.field summary')
  const [kit]=await Promise.all([p.waitForEvent('download'),p.click('[data-pack]')])
  assert.equal(kit.suggestedFilename(),'Giro-P05.zip')
  if(lang==='pt')assert.equal(await p.evaluate(()=>typeof Capstone),'undefined')
  await p.goto(base+'#/'+lang+'/grade/08.06')
  await p.click('.investigation summary')
  await p.click('[data-decision="2"]')
  assert.match(await p.innerText('.investigation [role=status]'),/Compare/)
  for(const i of [2,0,3])await p.click('[data-evidence="'+i+'"]')
  await p.fill('.investigation textarea','C.csv 06:17 120')
  await p.click('[data-decision="2"]')
  assert.match(await p.innerText('.investigation [role=status]'),/120/)
  await p.goto(base+'#/'+lang+'/grade/09.05')
  await p.click('#privacy summary')
  await p.click('[data-privacy="1"]')
  assert.match(await p.innerText('#privacy [role=status]'),/control/)
  await p.goto(base+'#/'+lang+'/grade/P12')
  await p.click('.field summary')
  const input=p.locator('.field textarea').first()
  await p.waitForSelector('.field textarea:enabled')
  if(lang==='pt'){
   await p.click('[data-check]')
   await p.waitForSelector('[data-check]:enabled',{timeout:40000})
   const out=await p.innerText('.field [role=status]')
   assert.equal(out.match(/REVIEW/g)?.length,10,out)
  }
  await input.fill(solution)
  await p.click('[data-check]')
  await p.waitForSelector('[data-check]:enabled',{timeout:40000})
  const out=await p.innerText('.field [role=status]')
  assert.equal(out.match(/OK /g)?.length,10,out)
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('[data-pack]')])
  const parts=[]
  for await(const bytes of await download.createReadStream())parts.push(bytes)
  const zip=Buffer.concat(parts)
  for(const name of ['LICENSE','dispatch.py','README.md','acceptance.py','models/active.sql','tests/conflict.sql',solution,lang==='pt'?'DECISAO.md':'DECISION.md'])assert.ok(zip.includes(name))
 }
 assert.deepEqual(errors,[])
 console.log('Giro PT/EN · LGPD · first failure · correction · handoff OK')
}finally{await browser.close()}
