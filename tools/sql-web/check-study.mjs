import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
try{
 const p=await b.newPage({viewport:{width:375,height:840}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'#/pt/grade/02.01')
 await p.waitForSelector('.odPractice')
 await p.evaluate(()=>loadWorkshops())
 const go=async path=>{
  await p.evaluate(hash=>{history.replaceState(null,'',hash);render()},'#/'+path)
 }
 const examples=[
  ['price = 35\nprint(price)','price=12\nquantity=3\nprint(price*quantity)','total=50\nshipping=0 if total>=50 else 8\nprint(shipping)','sales=[12,18,7]\ntotal=sum(sales)\nprint(total)','def fee(total):\n    return 8 if total<50 else 0','def net(price,discount):\n    return max(0, price-discount)'],
  ['SELECT amount FROM counter ORDER BY id','SELECT id, amount FROM counter WHERE amount>=25 ORDER BY id','SELECT amount FROM counter ORDER BY amount DESC LIMIT 2','SELECT id,amount FROM counter WHERE canceled=0 ORDER BY amount DESC']
 ]
 for(const lang of ['pt','en']){
  for(const [index,solutions] of examples.entries()){
   await go(lang+'/grade/0'+(index+2)+'.01')
   await p.click('.odPractice [data-challenge]')
   assert.equal(await p.locator('.odPractice').getAttribute('data-i'),String(solutions.length-1))
   await p.click('.odPractice [data-start]')
   for(const [i,source] of solutions.entries()){
    await p.fill('.odPractice textarea',source)
    await p.click('[data-run]')
    await p.waitForSelector('[data-run]:enabled',{timeout:45000})
    assert.match(await p.innerText('.odPractice [role=status]'),/Conferiu|That matches/,lang+i+source)
    await p.click('[data-move="1"]')
   }
  }
  for(const [k,answers] of Object.entries({P03:[84,56,106,72],P06:[42,28,53,36],P09:[8,12,16,6],P12:[96,144,192,72]})){
   await go(lang+'/grade/'+k)
   const box=p.locator('.odCase').first()
   await box.locator('summary').click()
   for(const answer of answers){
    await box.locator('textarea').fill('Test')
    await box.locator('input').fill('999')
    await box.locator('[data-verify]').click()
    assert.equal(await box.locator('[role=status] a').count(),1)
    await box.locator('input').fill(String(answer))
    await box.locator('[data-verify]').click()
    assert.match(await box.locator('[role=status]').innerText(),/valor confere|number matches/)
    await box.locator('[data-new]').click()
   }
  }
  await go(lang+'/grade')
  await p.click('.studyPlan summary')
  await p.waitForSelector('[data-week-list] a')
  for(const track of ['core','all','sql']){
   await p.selectOption('[data-track]',track)
   await p.selectOption('[data-hours]','2')
   assert.equal(await p.locator('[data-milestones] button').count(),track==='sql'?1:4)
   await p.locator('[data-milestones] button').last().click()
   assert.match(await p.innerText('[data-week-list]'),track==='sql'?/P03/:/P12/)
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  }
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('[data-download-plan]')])
  const plan=readFileSync(await download.path(),'utf8')
  assert.ok(plan.includes('#/'+lang+'/grade/P03')&&!plan.includes('/grade/P02'))
  assert.equal(plan.match(/^- \[ \]/gm).length,13)
  const ids=await p.evaluate(()=>sequence.map(u=>u.id))
  for(const width of [320,900]){
   await p.setViewportSize({width,height:800})
   const over=await p.evaluate(ids=>ids.filter(id=>{
    history.replaceState(null,'',location.hash.split('/').slice(0,3).join('/')+'/'+id)
    render()
    main.querySelectorAll('.odCase').forEach(d=>d.open=true)
    main.querySelector('.odPractice [data-start]')?.click()
    return document.documentElement.scrollWidth>innerWidth+1
   }),ids)
   assert.deepEqual(over,[],lang+' '+width+' '+over)
  }
 }
 assert.equal(await p.evaluate(async()=>{
  let d={next:1,rows:[]}
  while(!d.done)d=await Delivery.page(d,AbortSignal.timeout(5000),true)
  return d.rows.length
 }),296)
 assert.deepEqual(errors,[])
 console.log('20 warm-ups · 32 reviews · 2 widths × 86 units × PT/EN · local pagination OK')
}finally{await b.close()}
