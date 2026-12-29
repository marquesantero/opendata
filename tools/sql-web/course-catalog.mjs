import {resolveLab} from '../courses/labs.mjs'
import {chooseTheme} from './choose-theme.mjs'
// Browser regression for discovery, isolation and transfer size. No cloud services.
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.argv[2],preview=base+'?etapa=13'
const errors=[]
const engineering='data-engineering/2026.12',later='data-engineering/2027.01',analytics='analytics/2026.12'
const axe=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
const audit=async page=>{
  const findings=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
    .violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]))
  assert.deepEqual(findings,[],page.url()+' '+JSON.stringify(findings))
}
async function tab(){
  const p=await browser.newPage({viewport:{width:1220,height:900},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8500)
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
    return r.continue()
  })
  return p
}
const labs=await (await fetch(base+'content/pt/labs.json')).json()
assert.equal(labs.length,5)
assert.equal(labs.find(c=>c.id==='python-foundations').items.length,57)
const labCount=scale=>labs.slice(0,scale).reduce((n,g)=>n+g.items.length,0)+Math.max(0,scale-labs.length)*labs[0].items.length
async function measure(path,scale){
  const page=await tab()
  const requests=[]
  page.on('request',r=>requests.push(new URL(r.url()).pathname))
  if(scale!==labs.length)await page.route('**/content/*/{catalog,labs,browse}.json',async route=>{
    const original=await route.fetch()
    const data=await original.json()
    if(!Array.isArray(data)){
      const rows=Object.entries(data)
      const extra=Array.from({length:Math.max(0,scale-rows.length)},(_,i)=>['test-'+i+'/2026.12',rows[0][1]])
      return route.fulfill({json:Object.fromEntries([...rows.slice(0,scale),...extra])})
    }
    const more=Array.from({length:Math.max(0,scale-data.length)},(_,n)=>({...data[0],id:'test-'+n}))
    await route.fulfill({json:[...data.slice(0,scale),...more]})
  })
  await page.goto(base+path,{waitUntil:'networkidle'})
  const metrics=await page.evaluate(()=>{
    const list=performance.getEntries().filter(e=>['navigation','resource'].includes(e.entryType))
    return {requests:list.length,bytes:list.reduce((s,e)=>s+e.decodedBodySize,0)}
  })
  assert(!requests.some(s=>/\/(runtime|editor|runner)\.js|\/labs\/|\/(?:\d\d\.\d\d|P\d\d)\.json/.test(s)),requests.join(' '))
  if(path.includes('portal/')){
    assert(!requests.some(s=>/\/(?:ingest|processing|delivery|trust|security|infra|arch|product|sql|python)\/.+\.js/.test(s)))
    assert.equal(await page.locator('.sqFurther').count(),path.endsWith('/lab')?9:0)
  }else{
    assert(!requests.some(s=>s.endsWith('/index.json')||s.includes('/components/')))
    if(path.endsWith('/courses'))assert.equal(await page.locator('.volume').count(),Math.min(scale,6))
    else assert.equal(await page.locator('.listing').count(),labCount(scale))
  }
  console.log(path,scale,metrics)
  await page.close()
  return metrics
}
// Include the complete directory metadata in the scale test, not just cloned titles.
async function largeDirectory(lang){
  const p=await tab()
  const requests=[]
  p.on('request',r=>requests.push(new URL(r.url()).pathname))
  const path=base+'content/'+lang+'/'
  const catalog=await (await p.request.get(path+'catalog.json')).json()
  const info=await (await p.request.get(path+'browse.json')).json()
  const rows=Array.from({length:1000},(_,i)=>{
    const source=catalog[i%catalog.length]
    const id='example-'+String(i+1).padStart(4,'0')
    const meta=info[source.id+'/'+source.edition]
    info[id+'/'+source.edition]={...meta,order:i+1}
    return {...source,id,title:id+' '+source.title}
  })
  await p.route(path+'catalog.json',r=>r.fulfill({json:rows}))
  await p.route(path+'browse.json',r=>r.fulfill({json:info}))
  await p.goto(base+'#/'+lang+'/courses',{waitUntil:'networkidle'})
  const cards=p.locator('.courseEntry')
  assert.equal(await cards.count(),6)
  assert.match(await p.innerText('.courseCount'),/1–6 .*1000/)
  await p.click('.chooseCourse')
  await p.click('.courseDialog .coursePages button:last-child')
  await p.click('.courseSituations button:first-child')
  assert.match(await p.getAttribute('.recommendation a','href'),/example-0007/)
  await p.keyboard.press('Escape')
  const initial=requests.length
  await cards.first().locator('input').check()
  await p.click('.coursePages button:last-child')
  assert.match(await cards.first().innerText(),/example-0007/)
  await cards.first().locator('input').check()
  assert.equal(await p.locator('.compareChoice input:disabled').count(),5)
  await p.click('.compareTray .btn')
  assert.deepEqual((await p.locator('.courseCompare h3').allTextContents()).map(x=>x.slice(0,12)),['example-0001','example-0007'])
  await p.keyboard.press('Escape')
  await p.click('.coursePages button:first-child')
  assert(await cards.first().locator('input').isChecked())
  await p.fill('.courseTerm input','example-1000')
  assert.equal(await cards.count(),1)
  assert.match(await cards.first().innerText(),/example-1000/)
  await p.click('.resetCourses')
  assert.equal(await cards.count(),6)
  assert.equal(requests.length,initial)
  assert(!requests.some(r=>/\/index\.json|\/find\/|\/labs\/|\/(runtime|runner|editor)\.js/.test(r)))
  await p.goto(base+'#/'+lang+'/courses?page=9999')
  await p.waitForSelector('.coursePages button:last-child:disabled')
  assert.equal(await cards.count(),4)
  await p.close()
  console.log(lang,'1,000 courses · 6 rendered · filters, page bounds and comparison across pages OK')
}

async function browseCourses(lang){
  const p=await tab()
  const prefix='#/'+lang+'/courses'
  const courses=p.locator('.courseEntry')
  const checkWidth=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.goto(base+prefix,{waitUntil:'networkidle'})
  await p.evaluate(axe)
  assert.equal(await courses.count(),5)
  assert.equal(await courses.first().locator('a').getAttribute('href'),prefix+'/logic/2026.12')
  await p.click('.chooseCourse')
  assert.equal(await p.locator('.courseSituations button').count(),5)
  await audit(p)
  await p.click('.courseSituations button:nth-child(2)')
  assert.equal(await p.getAttribute('.recommendation a','href'),prefix+'/python-for-data/2026.12')
  await p.click('.guideActions button')
  await p.click('.courseSituations button:nth-child(4)')
  assert.equal(await p.getAttribute('.recommendation a','href'),prefix+'/applied-python-data/2026.12')
  await p.keyboard.press('Escape')
  assert(await p.locator('.chooseCourse:focus').count())
  const q=p.locator('.courseTerm input')
  const [subject,prior,time]=await p.locator('.courseFilters select').all()
  await q.fill(lang==='pt'?'funcoes':'functions')
  assert.equal(await courses.count(),1)
  assert.match(await courses.first().locator('a').getAttribute('href'),/python-foundations/)
  await q.fill('not-a-term')
  assert(await p.isVisible('.emptyShelf'))
  await p.click('.resetCourses')
  await subject.selectOption('python')
  assert.equal(await courses.count(),4)
  await prior.selectOption('logic')
  assert.equal(await courses.count(),2)
  await time.selectOption('short')
  assert.equal(await courses.count(),1)
  await time.selectOption('')
  await p.selectOption('.courseOrder select','duration')
  await p.click('button[data-view=list]')
  await courses.first().locator('input').check()
  await courses.last().locator('input').check()
  await p.click('.compareTray .btn')
  assert.equal(await p.locator('.courseCompare section').count(),2)
  for(const width of [320,390,720,1210]){
    await p.setViewportSize({width,height:790})
    await checkWidth()
    assert(await p.locator('.courseDialog').evaluate(d=>d.scrollWidth<=d.clientWidth))
  }
  await audit(p)
  await p.keyboard.press('Escape')
  const url=p.url()
  await courses.first().locator('.volume').click()
  await p.waitForSelector('.editions')
  await p.click('.returnLink')
  await p.waitForSelector('.courseShelf[data-view=list]')
  assert.equal(p.url(),url)
  assert.equal(await courses.count(),2)
  await p.reload()
  await p.waitForSelector('.courseShelf[data-view=list]')
  assert.equal(await p.locator('.compareChoice input:checked').count(),2)
  await p.click('.pickedCourses button:first-child')
  await p.click('.pickedCourses button:first-child')
  await p.click('.lang button[aria-pressed=false]')
  await p.waitForSelector('html[lang="'+(lang==='pt'?'en':'pt-BR')+'"] .courseShelf[data-view=list]')
  assert.equal(await courses.count(),2)
  await p.click('.resetCourses')
  await p.selectOption('.courseOrder select','title')
  assert.equal(await courses.count(),5)
  for(const width of [320,390,680,761,1001,1191,1360]){
    await p.setViewportSize({width,height:800})
    await checkWidth()
    await p.click('button[data-view=grid]')
    await checkWidth()
    await p.click('button[data-view=list]')
  }
  await p.close()
  console.log(lang,'Guide, comparison, search, combined filters, history, languages and both layouts OK')
}

try{
  for(const lang of ['pt','en']){
    await largeDirectory(lang)
    await browseCourses(lang)
    const prefix='#/'+lang+'/'
    const home=await tab()
    const requests=[]
    home.on('request',r=>requests.push(new URL(r.url()).pathname))
    const url=base+'#/'+lang
    await home.goto(url,{waitUntil:'networkidle'})
    assert.equal(await home.locator('.picks .volume').count(),5)
    assert.equal(await home.locator('.destinations [aria-current]').count(),0)
    assert.equal(await home.getAttribute('.welcome .btn','href'),prefix+'logic/2026.12/01.01')
    assert.equal(await home.getAttribute('.subheading a','href'),prefix+'courses')
    await home.evaluate(axe)
    await audit(home)
    assert.equal(await home.locator('.startGuide a').count(),4)
    assert.equal(await home.locator('.picks small').count(),5)
    assert.match(await home.innerText('.homeLinks'),new RegExp(String(labCount(5))))
    const choices=home.locator('.caseOptions button')
    for(const [index,unit] of ['data-engineering/2026.12/01.01','logic/2026.12/01.01','python-foundations/2026.12/04.02','applied-python-data/2026.12/01.01','python-for-data/2026.12/02.01'].entries()){
      assert.equal(await home.getAttribute('.caseOptions a','href'),prefix+unit)
      assert((await home.request.get(base+'content/'+lang+'/'+unit+'.json')).ok())
      for(const i of [1,0]){
        await choices.nth(i).click()
        assert.equal(await choices.nth(i).getAttribute('aria-pressed'),'true')
        assert((await home.innerText('.caseAnswer')).length>20)
        if(index===0){
          const clues=await home.innerText('.caseClues')
          assert(clues.includes((lang==='pt'?'R$ ':'$')+(i?320:200)))
          assert.equal(await home.getAttribute('.caseAnswer a','href'),prefix+engineering+'/03.04')
        }
      }
      await home.click('.caseNav button:last-child')
    }
    await home.click('.caseNav button:first-of-type')
    assert.match(await home.getAttribute('.caseOptions a','href'),/02.01$/)
    await home.click('.caseNav button:last-child')
    assert(!requests.some(r=>/\/(python|sql)\/|\/(labs|paths|index)\.json/.test(r)))
    const input=home.locator('.tryCode textarea')
    const run=async expected=>{
      await home.click('.tryEditor .btn')
      await home.waitForFunction(value=>document.querySelector('.tryOutput').textContent.trim()===value,expected,{timeout:30000})
    }
    await run('1')
    await input.fill((await input.inputValue()).replace('None','0'))
    await run('2')
    await home.click('.tryCode [data-mode=sql]')
    assert(!requests.some(r=>r.includes('/sql/')))
    await run('total\n200')
    await input.fill((await input.inputValue()).replace('80','90'))
    await run('total\n210')
    await home.click('.tryCode [data-mode=python]')
    assert(!(await input.inputValue()).includes('None'))
    await home.click('.tryTools button:last-child')
    assert((await input.inputValue()).includes('None'))
    assert.equal(await home.innerText('.tryOutput'),'')
    assert.deepEqual(await home.evaluate(()=>indexedDB.databases()),[])
    await chooseTheme(home,'dark')
    for(const width of [320,375,760,768,1190,1360]){
      await home.setViewportSize({width,height:740})
      assert(await home.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+' '+width)
      assert(await home.locator('.picks .volume').evaluateAll(cards=>cards.every(card=>card.clientWidth>=240&&card.clientHeight<700)))
      await home.click('.themeSwitch summary')
      const panel=home.locator('.themeChoices')
      const box=await panel.boundingBox()
      assert(box.x>=0&&box.x+box.width<=width,JSON.stringify({width,box}))
      await panel.locator('button').last().click({trial:true})
      await home.keyboard.press('Escape')
    }
    assert.equal(await home.locator('a[href$="/search"]').count(),1)
    await home.keyboard.press('/')
    await home.waitForSelector('dialog input:focus')
    assert.equal(home.url(),url)
    await home.fill('dialog input','p')
    await home.waitForTimeout(320)
    assert.equal(await home.locator('dialog .listing').count(),0)
    assert(!requests.some(r=>/\/(find\/|search\.json)/.test(r)))
    requests.length=0
    await home.fill('dialog input','python')
    await home.waitForSelector('dialog .nextResults')
    const rows=home.locator('dialog .listing')
    assert.equal(await rows.count(),8)
    assert(requests.length<=5&&requests.every(r=>r.includes('/find/')),requests.join(' '))
    const first=await rows.allTextContents()
    await audit(home)
    await home.click('dialog .nextResults')
    await home.waitForSelector('dialog .listing')
    assert.notDeepEqual(await rows.allTextContents(),first)
    await home.click('dialog .pageButtons button:first-child')
    await home.waitForSelector('dialog .listing')
    assert.deepEqual(await rows.allTextContents(),first)
    await home.keyboard.press('Escape')
    await home.waitForSelector('dialog.lookupDialog',{state:'detached'})
    await home.click('header .lookup')
    await home.waitForSelector('dialog input:focus')
    assert.equal(await home.inputValue('dialog input'),'')
    await home.route('**/find/pages.json',r=>r.abort(),{times:1})
    await home.selectOption('dialog .finder select:last-of-type','lesson')
    await home.click('dialog .pageButtons button:not(.nextResults)')
    await home.waitForSelector('dialog .listing')
    assert.equal(await rows.count(),8)
    await home.keyboard.press('Escape')
    await home.waitForSelector('dialog.lookupDialog',{state:'detached'})
    await home.click('.homeLinks a[href$="/paths"]')
    await home.waitForSelector('.pathsList')
    assert.equal(await home.locator('.pathsList a').count(),6)
    assert.equal(await home.locator('main h1').count(),1)
    await home.close()
    const p=await tab()
    const go=async(path,selector)=>{
      await p.goto(preview+prefix+path)
      await p.waitForSelector('main:not([aria-busy]) '+selector)
    }
    const choose=async name=>{
      await p.click('.studyTrigger')
      await p.click('[data-person='+name+']')
      await p.waitForSelector('.studyTrigger:text("'+name+'")')
    }
    await go('courses','.volume')
    await p.evaluate(axe)
    assert.equal(await p.locator('.volume').count(),6)
    assert.equal(await p.locator('.volume svg').count(),6)
    await p.keyboard.press('/')
    await p.waitForSelector('.finder input:focus')
    assert.equal(await p.locator('.finder select:last-of-type option').count(),6)
    await p.fill('.finder input',lang==='pt'?'calculo':'calculation')
    await p.selectOption('.finder select:first-of-type',analytics)
    await p.selectOption('.finder select:last-of-type','lesson')
    await p.waitForSelector('dialog .listing')
    assert.equal(await p.locator('dialog .listing').count(),1)
    await p.click('dialog .listing')
    await p.waitForSelector('.lesson')
    assert(p.url().endsWith(analytics+'/02.01'))
    await p.goBack()
    await p.waitForSelector('dialog .listing')
    assert.equal(await p.locator('dialog .listing').count(),1)
    await p.click('.finder button')
    assert.equal(await p.locator('.finder option[value=notebook],.listing[href*="/library/"]').count(),0)
    await p.fill('.finder input','zzqq')
    await p.waitForSelector('dialog .matchesList:not([aria-busy])',{state:'attached'})
    assert.equal(await p.locator('dialog .listing').count(),0)
    await p.click('.finder button')
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog.lookupDialog',{state:'detached'})
    await go('courses/'+engineering,'.editions')
    assert.equal(await p.locator('.editions a').count(),2)
    await p.click('.editions a:last-child')
    await p.waitForSelector('.editions a:last-child[aria-current]')
    assert.equal(await p.locator('.listing').count(),2)
    await go('courses','.pathsList')
    assert.equal(await p.locator('.pathsList a[href*="/courses/path-"]').count(),6)
    await go('courses/path-start','.listing')
    assert(p.url().endsWith('/courses/path-start'))
    assert.equal(await p.locator('.listing').count(),3)
    await go('library/path-start','.material')
    assert(p.url().endsWith('/library'))
    assert.equal(await p.locator('.material').count(),5)
    assert.equal(await p.locator('main a[href^="#"],main .pathsList,main .bookIndex,main progress,main ol').count(),0)
    const repo='https://github.com/marquesantero/'+(lang==='pt'?'Cursos':'DataCourses')
    assert.equal(await p.locator('.material a[href*="/blob/"],.material a[href$=".ipynb"]').count(),0)
    const folders=p.locator('.materialActions a[href^="'+repo+'/tree/main/"][target="_blank"][rel~="noopener"]')
    assert.equal(await folders.count(),4)
    for(const row of await p.locator('.material:has(h2 a)').all()){
      assert.equal(await row.locator('.materialActions a').count(),1)
      assert.equal(await row.locator('h2 a').getAttribute('href'),await row.locator('.materialActions a').getAttribute('href'))
    }
    await p.keyboard.press('/')
    await p.waitForSelector('.library input:focus')
    await p.selectOption('.library select','markdown')
    assert.equal(await p.locator('.material:visible').count(),1)
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('.material a[download]')])
    assert.equal(download.suggestedFilename(),lang==='pt'?'conferir-join.md':'check-join.md')
    assert.match(readFileSync(await download.path(),'utf8'),/WHERE EXISTS/)
    await p.fill('.library input','zzqq')
    assert.equal(await p.locator('.material:visible').count(),0)
    await p.click('.finder button')
    await p.selectOption('.library select','notebook')
    await p.fill('.library input','SQL')
    const sql=p.locator('.material:visible').first()
    assert.equal(await sql.locator('h2 a').getAttribute('href'),repo+'/tree/main/databricks-sql')
    await p.fill('.finder input','VARIANT')
    assert(await sql.isVisible())
    await go('courses','.volume')
    await p.goBack()
    await p.waitForSelector('.material')
    assert.equal(await p.inputValue('.finder input'),'VARIANT')
    assert.equal(await p.inputValue('.finder select'),'notebook')
    await go('library/sql','.material')
    await p.waitForURL('**/library')
    assert.equal(await p.locator('main a[href^="#"],main .bookIndex,main .pathsList').count(),0)
    await go('learning','.panorama')
    assert.deepEqual(await p.evaluate(()=>indexedDB.databases()),[])
    await choose('Lia')
    for(const [scope,step] of [[engineering,'2'],[analytics,'0'],[later,'0']]){
      await go(scope+'/01.01','.stepBar')
      if(step!=='0')await p.selectOption('.stepBar select',step)
      await p.locator('.problem button').first().click()
      if(scope===engineering){
        await p.click('.studyTrigger')
        await p.click('.reviewDate')
        await p.waitForSelector('.studyControls details:not(.otherCourses)')
        await p.keyboard.press('Escape')
      }
    }
    await go('','.bookmark')
    assert.equal(await p.locator('.welcome').count(),0)
    assert.deepEqual(await p.locator('.bookmark a').evaluateAll(all=>all.map(a=>a.hash)),[later,analytics,engineering].map(scope=>prefix+scope+'/resume'))
    await go('learning','.topPick')
    const shelf=()=>p.locator('.bookmark a').evaluateAll(all=>all.map(a=>a.getAttribute('href')))
    const expected=[later,analytics,engineering].map(scope=>prefix+scope+'/resume')
    assert.deepEqual(await shelf(),expected)
    await go('library','.material')
    await go('learning','.topPick')
    assert.deepEqual(await shelf(),expected)
    for(const width of [320,1220]){
      await p.setViewportSize({width,height:900})
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      assert(await p.locator('.bookmark').evaluateAll(items=>items.every(item=>{
        const box=item.getBoundingClientRect(),meter=item.querySelector('progress').getBoundingClientRect()
        return meter.top>=box.top&&meter.bottom<=box.bottom&&meter.left>=box.left&&meter.right<=box.right
      })))
      await audit(p)
    }
    await p.click('.bookmark:nth-of-type(3) a')
    await p.waitForSelector('.stepBar')
    assert.equal(await p.inputValue('.stepBar select'),'2')
    assert(p.url().includes(engineering+'/01.01/at-equal'))
    await go('learning','.topPick')
    const resumed=[expected[2],expected[0],expected[1]]
    assert.deepEqual(await shelf(),resumed)
    await go('lab','.finder')
    await p.selectOption('.finder select:first-of-type',engineering)
    await p.selectOption('.finder select:last-of-type','lab')
    assert.equal(await p.locator('.listing').count(),1)
    await p.click('.listing')
    await p.waitForSelector('.solo .workshop')
    await p.locator('.workshop .options button:visible').first().click()
    const blocks=[]
    p.on('request',r=>{if(r.url().includes('/labs/'))blocks.push(r.url())})
    for(const [activity,code] of [['02.01-python-warm-1','price = 35\nprint(price)'],['03.01-sql-warm-1','SELECT amount FROM counter ORDER BY id']]){
      await go('lab/'+engineering+'/'+activity,'.solo .cm-editor')
      const explanation=resolveLab(activity.slice(6),lang).feedback
      assert(!(await p.innerText('.solo')).includes(explanation))
      await p.click('.editorTools button')
      await p.fill('.editor textarea',code)
      await p.click('.editor .btn')
      await p.waitForSelector('.editor .right',{timeout:55000})
      assert((await p.innerText('.editor .right')).includes(explanation))
      assert.equal(await p.locator('.solo h1').count(),1)
    }
    assert.equal(blocks.length,2)
    await go('learning','.topPick')
    assert.deepEqual(await shelf(),resumed)
    assert((await p.locator('.topPick .subject').innerText()).includes('01.01'))
    await choose('Rui')
    await p.waitForSelector('.panorama')
    assert.deepEqual(await shelf(),[])
    for(const [path,selector] of [['courses','.volume'],['courses/'+engineering,'.editions'],['library','.material'],['lab','.finder'],['search','.finder'],['learning','.panorama']]){
      await go(path,selector)
      for(const [theme,width] of [['light',320],['pink',640],['dark',1220]]){
        await p.setViewportSize({width,height:900})
        await chooseTheme(p,theme)
        await p.evaluate(()=>document.fonts.ready)
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width)
        await audit(p)
      }
    }
    for(const topic of ['terms','privacy','licenses']){
      await p.click('footer a[href="'+prefix+topic+'"]')
      await p.waitForFunction(()=>document.querySelector('.legalPage h1')?.textContent===document.querySelector('footer [aria-current]')?.textContent)
      assert.equal(await p.textContent('.legalPage h1'),await p.textContent('footer [aria-current]'))
      assert.equal(await p.locator('footer').count(),1)
      for(const [theme,width] of [['light',320],['pink',640],['dark',1220]]){
        await p.setViewportSize({width,height:900})
        await chooseTheme(p,theme)
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),topic+' '+width)
        await audit(p)
      }
    }
    const plan=await tab()
    await plan.goto(base+'portal/navegacao.html'+prefix+'grade/plan')
    await plan.waitForSelector('.studyPlan[open] [data-week-list] a')
    await plan.close()
    await p.close()
    for(const route of ['home','lab'])await measure('portal/navegacao.html'+prefix+route,1)
    for(const route of ['courses','lab']){
      const a=await measure(prefix+route,1)
      for(const scale of [2,3,4,5,16]){
        const b=await measure(prefix+route,scale)
        assert.equal(b.requests,a.requests)
        assert(b.bytes>a.bytes&&b.bytes-a.bytes<8000*(scale-1))
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Catalog, discovery, saved scopes, standalone practice, keyboard, axe and transfer budgets OK')
}finally{await browser.close()}
