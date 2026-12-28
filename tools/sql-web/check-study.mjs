import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
try{
 const p=await b.newPage({viewport:{width:375,height:840}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'#/pt/grade/P01')
 await p.waitForSelector('.reviewCase summary')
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
  for(let n=1;n<=12;n++){
   const key='P'+String(n).padStart(2,'0')
   await go(lang+'/grade/'+key)
   const box=p.locator('.reviewCase')
   await box.locator('summary').click()
   if(n===9){
    const [download]=await Promise.all([p.waitForEvent('download'),box.locator('[data-csv]').click()])
    assert.equal(download.suggestedFilename(),'Open-Data-P09-01.csv')
    assert.equal(readFileSync(await download.path(),'utf8'),'store,bank,report,people\r\nA,42,46,5\r\nB,19,15,7\r\nC,42,42,6\r\n')
   }
   await box.evaluate((el,key)=>{
    const get=s=>el.querySelector(s)
    const check=(ok,reason)=>{if(!ok)throw Error(key+' '+get('.caseTools b').textContent+' '+reason)}
    for(let v=0;v<12;v++){
     const q=Review.scenario(key,v)
     check(get('.caseTools b').textContent.endsWith(' '+(v+1)+' / 12'),'sample')
     check(findUnit(q.link)&&get('tbody').rows.length===q.rows.length,'lesson or rows')
     const amount=get('[type=number]'),note=get('textarea'),examples=get('.caseExamples')
     const verify=()=>get('[data-verify]').click()
     const choose=j=>get('input[value="'+j+'"]').click()
     check(examples.hidden&&note.value===''&&amount.value==='','fresh')
     amount.value=q.expected
     choose(q.choice)
     verify()
     check(examples.hidden&&/Informe|Enter/.test(get('[role=status]').textContent),'missing explanation')
     note.value='Evidence '+v
     choose((q.choice+1)%q.options.length)
     verify()
     check(examples.hidden&&/Reveja a decisão|Reconsider/.test(get('[role=status]').textContent),'wrong action')
     check(get('[role=status] a').href.endsWith('/grade/'+q.link),'lesson link')
     amount.value=q.expected+1
     choose(q.choice)
     verify()
     check(examples.hidden&&/Confira a conta|Check the calculation/.test(get('[role=status]').textContent),'wrong amount')
     amount.value=q.expected
     amount.dispatchEvent(new Event('input',{bubbles:true}))
     verify()
     check(!examples.hidden&&examples.textContent.includes(q.why)&&examples.textContent.includes(q.partial),'rubric')
     check(/conferem|decision match/.test(get('[role=status]').textContent),'success')
     get('[data-new]').click()
    }
    check(get('.caseTools b').textContent.endsWith(' 1 / 12')&&get('textarea').value==='Evidence 0','wrap and restore')
   },key)
   if(n%3===0){
    await box.locator('[data-library]').click()
    const lab=box.locator('.caseLab')
    const [csv]=await Promise.all([p.waitForEvent('download'),box.locator('[data-csv]').click()])
    assert.equal(csv.suggestedFilename(),'Open-Data-library.csv')
    const file=readFileSync(await csv.path(),'utf8')
    assert.equal(file.trim().split('\r\n').length,262)
    assert.equal(file,await p.evaluate(()=>Review.csv(ReviewCases.library('P03'))))
    await lab.locator('summary').click()
    const run=async()=>{
     await lab.locator('[data-library-run]').click()
     await lab.locator('[data-library-run]:enabled').waitFor({timeout:50000})
     return lab.locator('tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent)))
    }
    assert.equal((await run()).length,3,key+' · '+await lab.locator('[aria-live]').innerText())
    const [value,choice,rows]={
     P03:[180,1,[['180']]], P06:[135,2,[['135']]],
     P09:[4,0,[['A','13'],['B','7'],['C','5'],['E','11']]], P12:[4,1,[['4']]]
    }[key]
    await box.locator('[type=number]').fill(String(value))
    await box.locator('[type=radio][value="'+choice+'"]').check()
    await box.locator('[data-reason]').fill('9001')
    await box.locator('[data-verify]').click()
    await box.locator('.caseAnswer summary').click()
    await lab.locator('textarea').fill(await box.locator('.caseAnswer pre').innerText())
    assert.deepEqual(await run(),rows,key+' · '+await lab.locator('[aria-live]').innerText())
    assert.ok(await box.locator('.caseExamples').isVisible())
    await p.setViewportSize({width:320,height:840})
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key)
    if(key==='P09'){
     await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
     for(const theme of ['dark','pink','light']){
      const issues=await p.evaluate(async theme=>{
       appearance.choose(theme)
       const review=document.querySelector('.reviewCase')
       // Read the chosen palette once the theme transition has finished.
       await Promise.all(review.getAnimations({subtree:true}).filter(a=>a instanceof CSSTransition).map(a=>a.finished.catch(()=>{})))
       const results=await axe.run(review,{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
       })
       return results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
      },theme)
      assert.deepEqual(issues,[],lang+' · '+theme+' · '+JSON.stringify(issues))
     }
    }
    await box.locator('[data-new]').click()
    assert.equal(await box.locator('[data-reason]').inputValue(),'Evidence 0')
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
 console.log('20 warm-ups · 288 short reviews · 8 library cases with SQL · 2 widths × 86 units × PT/EN · local pagination OK')
}finally{await b.close()}
