import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {summary,grade,validate} from '../pilot/logic/records.mjs'

const {DESK,STUDENT}=process.env
assert.notEqual(DESK,STUDENT)
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const context=await browser.newContext({viewport:{width:320,height:840},reducedMotion:'reduce'})
const errors=[]
context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
context.setDefaultTimeout(7000)
await context.route('**/*',route=>{
  const url=route.request().url()
  if(/^https?:/.test(url)&&(![DESK,STUDENT].some(prefix=>url.startsWith(prefix))||url.includes('/runtime.js'))){
    errors.push(url)
    return route.abort()
  }
  return route.continue()
})
const axeSource=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
async function audit(page){
  if(!await page.evaluate(()=>!!window.axe))await page.evaluate(axeSource)
  const issues=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[],page.url()+' '+JSON.stringify(issues))
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url())
}
try{
  const d=await context.newPage(),p=await context.newPage()
  await d.goto(DESK)
  await d.waitForSelector('#mode option',{state:'attached'})
  await audit(d)
  await d.click('#begin')
  await d.selectOption('#activity','lockers')
  await audit(d)
  const {plan,pilot}=await d.evaluate(()=>({plan,pilot}))
  assert.equal(plan.tasks.length,10)
  assert.equal(plan.minutes,910)
  assert.deepEqual(Array.from({length:6},(_,i)=>plan.units.filter(u=>u.id.startsWith('0'+(i+1)+'.')||u.id==='P0'+(i+1)).reduce((s,u)=>s+u.minutes,0)),[110,130,130,145,195,200])
  assert.equal(plan.units.length,26)
  const answer=async(page,choices)=>{
    for(const [field,value] of Object.entries(choices))await page.selectOption('[name="'+field+'"]',value)
  }
  const valid={result:'done',first:'read',help:'none',block:'none',reason:'alone'}
  const high={s0:'2',s1:'2',s2:'2',s3:'2'}
  await d.click('#play')
  await d.waitForTimeout(1050)
  await d.click('#delay')
  await d.waitForTimeout(1050)
  await d.click('#pause')
  await answer(d,{...valid,...high})
  await d.click('#observation button')
  assert.match(await d.textContent('#rows'),/8\/8/)
  const download=d.waitForEvent('download')
  await d.click('#download')
  const r=JSON.parse(readFileSync(await (await download).path(),'utf8'))
  assert.equal(r.mode,'practice')
  assert(r.rows[0].work>=1&&r.rows[0].wait>=1)
  validate(r,pilot,plan)
  const file=obj=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))})
  await d.reload()
  await d.click('#files summary')
  await d.setInputFiles('#resume',file({...r,notes:'unexpected'}))
  await d.waitForSelector('#notice:not(:empty)')
  await d.setInputFiles('#resume',file(r))
  await d.waitForSelector('#cancel:visible')
  await d.click('#begin')
  assert.equal(await d.locator('#activity option[value=lockers]').count(),0)
  assert.match(await d.textContent('#rows'),/8\/8/)
  const group=Array.from({length:3},(_,i)=>({...r,code:String(i).repeat(24),rows:[
    ...r.rows,...plan.units.slice(0,4).map(u=>({id:u.id,work:(i+1)*60,wait:90,...valid,...(u.id==='P01'?high:{})}))
  ]}))
  const studio={...r.rows[0],id:'studio',exposure:'new',delay:'three'}
  assert.equal(grade({...studio,exposure:'seen'}),null)
  assert.throws(()=>validate({...r,rows:[studio,{...studio,id:'garden'}]},pilot,plan))
  const delayed=group.map(rec=>({...rec,rows:[studio]}))
  assert.match(summary(delayed,pilot,plan),/primeiro contato · Três dias depois/)
  delayed[0].rows=[{...studio,delay:'today'}]
  assert(!summary(delayed,pilot,plan).includes('primeiro contato'))
  const report=summary(group,pilot,plan)
  assert.match(report,/L01 · 3 módulos completos · mediana ativa 480 s · previsão editorial 110 min/)
  assert(!report.includes(group[0].code))
  const incomplete=structuredClone(group)
  incomplete[0].rows.at(-1).result='technical'
  assert(!summary(incomplete,pilot,plan).includes('módulos completos'))
  for(const invalid of [{mode:'observed'},{code:group[0].code},{lang:'en'},{consent:false},{revision:'bad'},{rows:[...r.rows,...r.rows]},{rows:[{...r.rows[0],work:-1}]},{rows:[{...r.rows[0],s2:'3'}]}]){
    assert.throws(()=>summary([group[0],group[1],{...group[2],...invalid}],pilot,plan))
  }
  assert.throws(()=>summary(group.slice(1),pilot,plan))
  assert.equal(grade({...r.rows[0],s1:'1'}).ready,false)
  assert.equal(grade({...r.rows[0],s3:'1'}).ready,false)
  assert.equal(grade({...r.rows[0],s0:'1'}).ready,true)
  assert.equal(grade({...r.rows[0],s0:'na'}),null)
  await d.reload()
  await d.click('#files summary')
  await d.setInputFiles('#compare',group.map(file))
  await d.waitForSelector('#summary:not(:empty)')
  assert.equal(await d.textContent('#summary'),report)
  for(const mode of ['review','observed']){
    await d.reload()
    await d.selectOption('#mode',mode)
    await d.selectOption('#lang','en')
    assert(await d.isDisabled('#begin'))
    await d.locator('#consent').focus()
    await d.keyboard.press('Space')
    await d.keyboard.press('Tab')
    await d.keyboard.press('Enter')
    await d.waitForSelector('#session:visible')
    await d.selectOption('#activity','P06')
    assert.equal(await d.locator('[name=match]').count(),Number(mode==='review'))
    await d.click('#answers summary')
    await audit(d)
  }
  for(const path of ['plan.js','config.js','records.mjs','desk.mjs','tasks.json','.git/HEAD','framework/gallery.mjs','framework/draft.mjs']){
    assert.equal((await p.request.get(STUDENT+path)).status(),404,path)
  }
  let steps=0,cards=0
  const numbers=text=>text.match(/\d+/g)?.map(Number)??[]
  for(const lang of ['pt','en']){
    await d.reload()
    await d.selectOption('#lang',lang)
    await d.click('#begin')
    const base=STUDENT+'content/'+lang+'/logic/'+pilot.edition+'/'
    const index=await (await p.request.get(base+'index.json')).json()
    assert(!index.tracking)
    for(const t of plan.tasks){
      await d.selectOption('#activity',t.id)
      const links=await d.locator('#links a').evaluateAll(nodes=>nodes.map(n=>n.href))
      if(t.unit)assert.equal(links.shift(),STUDENT+'#/'+lang+'/logic/'+pilot.edition+'/'+t.unit+'/step-'+t.step)
      for(const prompt of [t,t.change].filter(Boolean)){
        await p.goto(links.shift())
        assert.equal(await p.textContent('blockquote'),prompt[lang])
        assert(!(await p.content()).includes(t.key))
        assert.deepEqual(numbers(prompt.pt),numbers(prompt.en))
        await audit(p)
        cards++
      }
      assert.equal(links.length,0)
    }
    await p.goto('about:blank')
    for(const u of index.units){
      const parts=await (await p.request.get(base+u.id+'.json')).json()
      const headings=parts.filter(b=>b.type==='heading')
      assert.equal(headings.length,3)
      for(const [i,h] of headings.entries()){
        await p.goto(STUDENT+'#/'+lang+'/logic/'+pilot.edition+'/'+u.id+'/step-'+(i+1))
        await p.waitForFunction(([title,body])=>document.querySelector('main h1')?.textContent===title&&document.querySelector('.lesson h2')?.textContent===body,[u.title,h.body])
        assert.equal(await p.locator('.studyTrigger,.galleryLink').count(),0)
        if(u.id==='01.01'&&i===1){
          const slider=p.getByRole('slider')
          await slider.press('Home')
          for(let j=0;j<4;j++)await slider.press('ArrowRight')
          assert.match(await slider.getAttribute('aria-valuetext'),lang==='pt'?/Lugares livres, 4/:/Free seats, 4/)
          assert.match(await p.innerText('.logline'),/B/)
          await slider.press('ArrowLeft')
          assert.match(await p.innerText('.logline'),/A/)
        }
        if(u.id==='02.01'&&i===1){
          const condition=p.locator('.instructions select').first()
          await p.locator('.validateRules').press('Enter')
          await p.locator('.runs button').first().press('Enter')
          assert(await p.locator('.logline').evaluate(e=>e===document.activeElement))
          await condition.press('Home')
          assert.equal(await condition.inputValue(),'fits')
          await p.locator('.validateRules').press('Enter')
          await p.waitForSelector('.crossing .right')
          await p.locator('.ruleTools button').last().press('Enter')
          assert.equal(await condition.inputValue(),'small')
          await p.locator('.validateRules').press('Enter')
          await p.waitForSelector('.crossing .retry')
        }
        if(u.id==='P02'&&i===1){
          await p.locator('.queueSettings summary').press('Enter')
          await p.locator('.customLine div button').first().press('Enter')
          const focused=()=>p.evaluate(()=>document.activeElement.getAttribute('aria-label'))
          assert.match(await focused(),/ A$/)
          await p.locator('.customLine > button').first().press('Enter')
          assert.match(await focused(),/ D$/)
          assert.equal(await p.getByRole('checkbox',{name:/ · .* D$/}).count(),1)
          await p.locator('.customLine > button').last().press('Enter')
          assert(await p.locator('.customLine > button').last().evaluate(e=>e===document.activeElement))
        }
        await audit(p)
        steps++
      }
    }
  }
  assert.equal(steps,156)
  assert.deepEqual(errors,[])
  console.log('Logic pilot ·',steps,'guest steps and',cards,'prompt cards, PT/EN at 320px, axe, private desk, clock, consent, restart, rubric and aggregation OK')
}finally{await browser.close()}
