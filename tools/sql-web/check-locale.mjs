import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const p=await browser.newPage({timezoneId:'America/Los_Angeles',locale:'pt-BR',reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'#/en/home')
 await p.evaluate(()=>loadWorkshops())
 await p.evaluate(()=>document.fonts.ready)
 assert.match(await p.innerText('h1'),/\$200.*\$320/s)
 assert.doesNotMatch(await p.innerText('main'),/R\$/)
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/usd.png'})
 assert.match(await p.getAttribute('main svg[role=img]','aria-label'),/\$320/)
 await p.click('button[data-lang=pt]')
 await p.waitForFunction(()=>document.documentElement.lang==='pt-BR')
 assert.match(await p.innerText('h1'),/R\$ 200.*R\$ 320/s)
 assert.match(await p.getAttribute('main svg[role=img]','aria-label'),/R\$ 320/)
 await p.click('button[data-lang=en]')
 await p.waitForFunction(()=>document.documentElement.lang.startsWith('en'))
 assert.deepEqual(await p.evaluate(()=>[0,1].map(l=>CaseFormat.date('2026-02-03',l))),['03/02/2026','Feb 3, 2026'])
 for(const [l,unit] of [[1,'USD'],[0,'BRL']]){
  const result=await p.evaluate(async l=>{
   const item=ArchLessons.make(l).flat().find(s=>s.solution?.includes("AS currency"))
   const sql=await SqlEngine.run({files:Architecture.files(),setup:item.extra,sql:item.solution})
   const adapter=IngestLessons.make(l).flat().find(s=>s.checks?.includes("assert amount(0)"))
   const py=await new Promise(resolve=>PythonRunner.launch({files:Delivery.files,source:adapter.solution,checks:adapter.checks,args:[]},m=>{if(m.kind!=='ready')resolve(m)}))
   return {rows:sql.result.rows,expected:item.expected,pass:py.result.pass}
  },l)
  assert.deepEqual(result.rows,result.expected)
  assert.equal(result.rows.length,3)
  assert.ok(result.rows.every(r=>r.at(-1)===unit))
  assert.ok(result.pass)
 }
 const checks=await p.evaluate(async()=>{
  const issues=[]
  const seen=new Set()
  const scan=(id,l)=>{
   const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT),chunks=[]
   while(walker.nextNode())chunks.push(walker.currentNode.data)
   const text=chunks.join(' ')
   const flags=l==='en'?/R\$(?!\{)|\b(?:brl|centavos?|reais)\b|\b[0-3]\d\/[01]\d\b|amount_brl|Invalid Date/gi:/(?<!R)\$\d|\bUSD\b|Invalid Date/g
   for(const match of text.matchAll(flags)){
    if(id==='05.06'&&/^(BRL|USD|reais)$/.test(match[0]))continue
    const i=match.index,excerpt=text.slice(Math.max(0,i-26),i+42)
    if(!seen.has(excerpt)){issues.push([l,id,excerpt]);seen.add(excerpt)}
   }
  }
  let steps=0
  for(const l of ['en','pt']){
   for(const id of ['home','join','money','replay','grade',...sequence.map(x=>'grade/'+x.id)]){
    history.replaceState(null,'','#/'+l+'/'+id)
    render()
    if(!id.startsWith('grade/')){scan(id,l);continue}
    for(let j=0;j<4;j++){
     const choice=main.querySelectorAll('.pathway button')[j]
     if(!choice)throw Error(id+' has no step '+j)
     choice.click()
     await Promise.resolve()
     steps++
     scan(id.slice(6),l)
    }
   }
  }
  return {issues,steps}
 })
 console.log(checks.steps,'lesson and project steps')
 assert.deepEqual(checks.issues,[])
 assert.equal(checks.steps,688)
 const drafts=await p.evaluate(()=>{
  const step=ArchLessons.make(0)[3].findIndex(s=>s.solution?.includes('AS currency'))
  const open=l=>{
   history.replaceState(null,'','#/'+l+'/grade/11.04')
   render()
   main.querySelectorAll('.pathway button')[step].click()
   return main.querySelector('.codeMount textarea')
  }
  const pt=open('pt')
  pt.value+=' -- teste'
  pt.dispatchEvent(new Event('input'))
  const en=open('en').value
  return [en,open('pt').value]
 })
 assert.match(drafts[0],/'USD' AS currency/)
 assert.doesNotMatch(drafts[0],/teste/)
 assert.match(drafts[1],/'BRL' AS currency.*-- teste/s)
 const saved=await p.evaluate(async()=>{
  const db=IngestBench
  const current=await db.operate('new',{name:'sample',text:db.example(0),currency:'BRL'},undefined,'BRL')
  const isolated=await db.operate('read',null,null,'USD')
  await db.operate('delete',null,current.revision,'BRL')
  return [current.currency,isolated??null]
 })
 assert.deepEqual(saved,['BRL',null])
 assert.deepEqual(errors,[])
 console.log('PT/EN · currency contracts, dates and checkpoints OK')
}finally{await browser.close()}
