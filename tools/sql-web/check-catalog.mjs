import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
const errors=[],routes=new Set(),documents=new Set()
try{
 for(const locale of ['pt','en']){
  const page=await browser.newPage({viewport:{width:375,height:840}})
  page.on('pageerror',e=>errors.push(e.message))
  const root='#/'+locale+'/'
  await page.goto(base+root+'grade')
  if(new URL(base).pathname.endsWith('/rc/')){
   assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex')
  }
  await page.click('.planIntro a[href="'+root+'library"]')
  await page.waitForSelector('main a[href="'+root+'courses"]')
  await page.goBack()
  await page.waitForSelector('.planIntro')
  await page.evaluate(()=>loadWorkshops())
  const links=await page.evaluate(async root=>{
   const expect=(ok,msg)=>{if(!ok)throw new Error(root+msg)}
   const show=async route=>{
    history.replaceState(null,'',root+route)
    await render()
   }
   const lessons=outline.flatMap(area=>area.units.map(u=>u.id))
   const href=key=>root+'grade'+(key?'/'+key:'')
   const index=new Map(),urls=[]
   for(const [name,{modules}] of Object.entries(modulesByCourse)){
    await show(name)
    expect(main.querySelector('.topic a[href*="/blob/main/"]')?.href===git()+'/blob/main/'+modulesByCourse[name].source[lang],name+' notebook')
    expect(main.querySelector('.topic a[href*="/tree/main/"]'),name+' folder')
    for(const [number,title,en] of modules){
     const row=main.querySelector('#m'+number)
     expect(row?.textContent===number+' · '+(lang?en:title)&&!row.querySelector('a'),name+' '+number)
     index.set(root+name+'/m'+number,href(Study.companion(name,number)))
    }
   }
   for(const [i,key] of lessons.entries()){
    await show('grade/'+key)
    urls.push(location.href)
    expect(document.title===unitText(findUnit(key))[0]+' · Open Data',key+' title')
    expect(document.querySelector('meta[name="description"]').content===unitText(findUnit(key))[1],key+' description')
    expect(main.querySelector('.unit-index [aria-current="page"]')?.hash===href(key),key+' sidebar')
    const prev=main.querySelector('.travel a')
    expect(i?prev?.hash===href(lessons[i-1]):!prev,key+' previous')
    for(const a of main.querySelectorAll('.lessonReferences a')){
     expect(index.get(a.hash)===href(key),key+' reverse '+a.hash)
     index.delete(a.hash)
    }
    const steps=main.querySelectorAll('.pathway button')
    expect(steps.length===4,key+' steps')
    steps[steps.length-1].click()
    const next=main.querySelector('.travel a.action')
    expect(next?.hash===href(lessons[i+1]),key+' next '+next?.hash)
   }
   expect(!index.size,'missing links '+Array.from(index.keys()).join(', '))
   return urls
  },root)
  for(const link of links){
   routes.add(link)
   const request=new URL(link)
   request.hash=''
   documents.add(request.href)
  }
  // Exercise ordinary hash navigation, including an index with a leading zero.
  await page.goto(base+root+'grade/02.01')
  await page.locator('.lessonReferences summary').click()
  await page.click('.lessonReferences a[href="'+root+'ingest/m00"]')
  await page.waitForSelector('.modules[open] #m00.found')
  await page.goBack()
  await page.waitForSelector('.lessonReferences')
  assert.equal(new URL(page.url()).hash,root+'grade/02.01')
  // A markup-like title in the imported index must stay plain text throughout.
  const title='Literaltitle <b data-sample>sample</b>'
  await page.evaluate(value=>{modulesByCourse.ingest.modules[0][1+lang]=value;render()},title)
  await page.click('header .search')
  await page.fill('dialog input','Literaltitle')
  assert.equal(await page.locator('dialog .results h3').textContent(),'00 · '+title)
  assert.equal(await page.locator('dialog [data-sample]').count(),0)
  await page.click('dialog .results a')
  await page.waitForSelector('#m00.found')
  assert.equal(await page.locator('#m00 b').textContent(),'00 · '+title)
  assert.equal(await page.locator('[data-sample]').count(),0)
  await page.goto(base+root+'grade/02.01')
  await page.waitForSelector('.lessonReferences')
  assert.ok((await page.locator('.lessonReferences').textContent()).includes(title))
  assert.equal(await page.locator('[data-sample]').count(),0)
  await page.close()
 }
 assert.deepEqual(errors,[])
 assert.equal(routes.size,172)
 // Measure what a client that never runs the router can distinguish.
 const staticTitles=new Set()
 for(const url of documents){
  const page=await browser.newPage({javaScriptEnabled:false})
  const response=await page.goto(url)
  assert.ok(response.ok())
  staticTitles.add(await page.title())
  await page.close()
 }
 console.log('Initial HTML ·',staticTitles.size,'distinct title(s) before JavaScript')
 console.log('PT/EN ·',routes.size,'lesson and project links ·',documents.size,'distinct HTTP URL(s) · library round trips OK')
}finally{await browser.close()}
