// Run against the exact visitor package, including deployments under a subpath.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {schedule} from '../../framework/planner.mjs'
import {chooseTheme} from './choose-theme.mjs'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const failures=[]
try{
  for(const lang of ['pt','en']){
    const page=await browser.newPage({reducedMotion:'reduce',viewport:{width:360,height:850}})
    page.setDefaultTimeout(10000)
    page.on('pageerror',e=>failures.push(e.message))
    page.on('response',r=>{if(r.status()>=400)failures.push(r.status()+' '+r.url())})
    await page.route('**/*',r=>{
      const url=r.request().url()
      if(/^https?:/.test(url)&&!url.startsWith(base)){failures.push(url);return r.abort()}
      return r.continue()
    })
    const root='#/'+lang+'/',engineering='data-engineering/2026.12'
    const read=async name=>(await page.request.get(base+'content/'+lang+'/'+name+'.json')).json()
    const catalog=await read('catalog')
    const data=await read('path-content')
    const open=async(path,selector)=>{
      await page.goto(base+root+path,{waitUntil:'domcontentloaded'})
      await page.waitForSelector('main:not([aria-busy]) '+selector)
    }
    const width=async()=>{
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url())
    }
    const audit=async()=>{
      await page.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
      const issues=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations
        .map(v=>[v.id,v.nodes.map(n=>n.target)]))
      assert.deepEqual(issues,[],page.url()+' '+JSON.stringify(issues))
    }
    for(const c of catalog){
      const key=c.id+'/'+c.edition
      const index=await read(key+'/index')
      await open('courses/plan/'+key,'.weeklyPlan .planLessons a[href*="'+key+'"]')
      assert.equal(await page.inputValue('[data-course]'),key)
      const track=await page.inputValue('[data-track]')
      for(const h of [2,4,6,8]){
        await page.selectOption('[data-hours]',String(h))
        const model=schedule(index.units.filter(u=>u.id!=='X01'),track,h)
        assert.equal(await page.locator('[data-week] option').count(),model.weeks.length)
        assert(model.weeks.every(w=>w.used<=h*60))
        assert.equal(model.weeks.reduce((sum,w)=>sum+w.used,0),model.max)
      }
      await width()
      if(key===engineering){
        await page.selectOption('[data-track]','sql')
        await page.click('.planProjects button:last-child')
        assert((await page.locator('.planLessons a:last-of-type').allTextContents()).some(v=>v.startsWith('P03')))
        const week=await page.inputValue('[data-week]')
        await page.reload()
        await page.waitForSelector('.planLessons a')
        assert.equal(await page.inputValue('[data-week]'),week)
        await page.selectOption('[data-track]','all')
        await page.selectOption('[data-hours]','2')
        await audit()
      }
      const saved=page.waitForEvent('download')
      await page.click('.weeklyPlan .btn')
      const body=readFileSync(await (await saved).path(),'utf8')
      const ids=[...body.matchAll(/\]\(([^)]+)\)/g)].map(m=>{
        assert(m[1].startsWith(base+root+key+'/'),m[1])
        return m[1].split('/').at(-1)
      })
      assert.deepEqual([...new Set(ids)],index.units.filter(u=>u.id!=='X01').map(u=>u.id))
    }
    await open('courses/map/area-data','.areaGuide #area-data[open]')
    assert.equal(await page.locator('.areaGuide > details[id]').count(),12)
    assert.equal(await page.locator('.areaGuide > details[id] ol a').count(),86)
    await width()
    await audit()
    for(const a of data.areas){
      const detail=page.locator('#area-'+a.id)
      await detail.evaluate(e=>{e.open=true})
      await detail.locator('.areaTest summary').click()
      for(const i of [0,1]){
        await detail.locator('.areaTest button').nth(i).click()
        const target=await detail.locator('.areaTest a').getAttribute('href')
        if(i===a.assessment.correct)assert.match(target,/\/P[0-9]{2}$/)
        else assert(target.endsWith('/'+a.assessment.review))
      }
      await width()
    }
    await page.click('.teaching > summary')
    assert.equal(await page.locator('.worksheet').isVisible(),true)
    await page.evaluate(()=>{window.print=()=>{window.printOK=!!document.querySelector('.printOnly');dispatchEvent(new Event('afterprint'))}})
    await page.click('[data-print]')
    assert(await page.evaluate(()=>window.printOK&&!document.querySelector('.printOnly')))
    const assets=await page.locator('.areaGuide [download]').evaluateAll(nodes=>nodes.map(a=>a.href))
    assert.equal(assets.length,5)
    for(const asset of assets)assert((await page.request.get(asset)).ok(),asset)
    await open('lab','.courseWorkshops')
    await page.click('.courseWorkshops summary')
    await page.waitForSelector('.courseWorkshops .sqFurther',{state:'attached'})
    assert.equal(await page.locator('.courseWorkshops .sqFurther').count(),9)
    await width()
    await page.click('.courseWorkshops a[href$="/03.01/lab"]')
    await page.waitForSelector('input#sqlFile',{state:'attached'})
    for(const name of ['world','ibge']){
      await page.click('.sqLabs a[href$="/'+name+'"]')
      await page.waitForSelector('.sqLabs a[aria-current][href$="/'+name+'"]')
      assert.equal(await page.locator('input#sample').count(),1)
    }
    let questions=0
    for(const [id,path] of Object.entries(data.paths)){
      await open('courses/path-'+id,'.pathLesson button[data-topic="'+path.steps[0]+'"]')
      await page.waitForFunction(before=>document.querySelector('.pathLesson p')?.textContent===before,path.before)
      for(const code of path.steps){
        await page.click('[data-topic="'+code+'"]')
        const topic=data.topics[code]
        assert.equal(await page.locator('.pathLesson h2').first().textContent(),topic.title)
        if(code==='join'){
          for(const [i,expected] of [[0,'200'],[1,'320']]){
            await page.locator('.pathLesson .scene button').nth(i).click()
            assert((await page.locator('.pathLesson svg').getAttribute('aria-label')).endsWith(expected))
          }
          await audit()
        }
        if(topic.quiz){
          questions++
          for(const [i,option] of topic.quiz.options.entries()){
            await page.locator('.pathLesson .options button').nth(i).click()
            assert((await page.innerText('.pathLesson .response')).includes(option.feedback))
            assert.equal(await page.locator('.pathLesson .response.right').count(),Number(i===topic.quiz.correct))
          }
        }
        await width()
      }
      assert((await page.innerText('.pathLesson')).includes(path.after))
    }
    assert.equal(questions,10)
    for(const [step,id,expected] of [[1,'store',[['007','7'],['7','7']]],[2,'price',lang==='pt'?[['R$ 1.250,00'],['R$ 12,50']]:[['$1,250.00'],['$12.50']]],[3,'key',[['1001','1001','1002'],['1','2','1'],['1001 · 1','1001 · 2','1002 · 1']]]]){
      await open(engineering+'/01.02/step-'+step,'[data-activity="'+id+'"]')
      await chooseTheme(page,['light','pink','dark'][step-1])
      for(const [i,values] of expected.entries()){
        await page.locator('.variantsBench .benchControls button').nth(i).click()
        assert.deepEqual(await page.locator('.variantsBench mark').allTextContents(),values)
      }
      await page.click('.variantsBench .benchReset')
      assert.deepEqual(await page.locator('.variantsBench mark').allTextContents(),expected[0])
      await width()
      await audit()
    }
    await open(engineering+'/01.02/step-4','[data-activity=q23]')
    await page.click('.paging .btn')
    await page.waitForSelector('main:not([aria-busy]) [data-activity=q30]')
    if(!await page.isVisible('.rail .mapLink'))await page.click('.rail .expand')
    await page.click('.mapLink')
    await page.waitForSelector('.areaGuide #area-data[open]')
    assert.deepEqual(failures,[])
    await page.close()
    console.log(lang,'· weekly plans and downloads, 12 areas, 6 paths, all choices, JOIN, 01.02, themes and axe OK')
  }
}finally{await browser.close()}
