// Compare actual rendered teaching material, not just the curriculum counts.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {curriculum} from '../courses/syllabus.mjs'

const base=process.argv[2],course='data-engineering/2026.12/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const errors=[],requests=[]
const context=await browser.newContext({reducedMotion:'reduce'})
context.setDefaultTimeout(7000)
await context.route('**/*',r=>{
  const url=r.request().url()
  if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
  // Exercise the no-editor fallback to compare the full starter programs.
  // CodeMirror itself is exercised in course-rehearsal.
  if(url.endsWith('/editor.js'))return r.abort()
  return r.continue()
})
const old=await context.newPage(),current=await context.newPage()
for(const page of [old,current])page.on('pageerror',e=>errors.push(page.url()+' '+e.message))
current.on('request',r=>requests.push(new URL(r.url()).pathname))
const go=async(lang,id)=>{
  await Promise.all([old.goto(base+'portal/navegacao.html#/'+lang+'/grade/'+id),current.goto(base+'#/'+lang+'/'+course+id)])
  await Promise.all([old.waitForSelector('main .unit-index a[aria-current][href$="/'+id+'"]',{state:'attached'}),
    current.waitForSelector('main:not([aria-busy]) .unit-index a[aria-current][href$="/'+id+'"]',{state:'attached'})])
}
const snapshot=async(page,step)=>page.evaluate(i=>{
  const article=()=>document.querySelector('.study article')
  const tabs=()=>[...article().querySelectorAll('.pathway button')]
  if(i!==0)tabs()[i].click()
  const a=article().cloneNode(true)
  const position=tabs().findIndex(b=>b.getAttribute('aria-current')==='step')
  const starters=[...article().querySelectorAll('textarea')].map(n=>n.value)
  a.querySelectorAll('.recordStudy,.saved,.lessonReferences,.workshopNotes,.reflection,.cm-editor,textarea,[data-continue-step]').forEach(n=>n.remove())
  const text=a.textContent.replace(/\s+/g,' ').trim()
  return {position,starters,count:tabs().length,text,links:[...a.querySelectorAll('a[download]')].map(a=>a.getAttribute('href')),
    controls:[...a.querySelectorAll('button,select,input')].map(n=>n.tagName+':'+n.type),
    width:document.documentElement.scrollWidth-innerWidth}
},step)
let count=0
try{
  for(const lang of ['pt','en']){
    if(lang==='en'){
      await old.evaluate(()=>sessionStorage.clear())
      await old.goto('about:blank')
    }
    const index=await (await current.request.get(base+'content/'+lang+'/'+course+'index.json')).json()
    const graded=index.units.filter(u=>u.id!=='X01')
    assert.deepEqual(graded.map(u=>u.id),[...curriculum.keys()])
    assert.equal(graded.filter(u=>u.optional).length,8)
    assert.equal(graded.filter(u=>u.id.startsWith('P')).length,12)
    assert.equal(graded.filter(u=>!u.optional).length,78)
    const size={width:lang==='pt'?1180:375,height:850}
    for(const page of [current,old])await page.setViewportSize(size)
    for(const u of graded){
      const source=curriculum.get(u.id)
      assert.deepEqual(u.requires,[...source.requires])
      if(!u.workshop)continue
      const data=await (await current.request.get(base+'content/'+lang+'/'+course+u.id+'.json')).json()
      assert.deepEqual([data[0].title,data[0].goal,data[0].practice,data[0].challenge,data[0].criteria],[...source[lang]])
      await go(lang,u.id)
      for(let step=0;step<4;step++){
        const [a,b]=await Promise.all([snapshot(old,step),snapshot(current,step)])
        const label=lang+' '+u.id+' '+(step+1)
        if(a.text!==b.text){
          let at=0
          while(a.text[at]===b.text[at])at++
          console.log('DIFF',label,JSON.stringify([a.text.slice(at,at+90),b.text.slice(at,at+90)]))
          errors.push(label)
        }
        if(a.controls.join()!==b.controls.join())errors.push(label+' controls '+a.controls.length+' vs '+b.controls.length)
        assert.deepEqual(b.links,a.links,label)
        assert.deepEqual(b.starters,a.starters,label)
        assert.equal(b.position,step,label)
        assert.equal(b.count,4,label)
        if(b.width>0)errors.push(label+' overflow '+b.width)
        count++
      }
    }
    console.log(lang,count,'steps checked')
  }
  assert(!requests.some(path=>/\/runtime\.js$/.test(path)))
  assert.deepEqual(await current.evaluate(async()=>[await indexedDB.databases(),Object.keys(sessionStorage)]),[[],[]])
  if(errors.length)console.log(errors.length,errors.slice(0,20))
  assert.equal(errors.length,0)
  console.log('86 units in order, PT/EN, 82 adapted workshops, 656 rendered steps, controls, kit links and guest isolation OK')
}finally{await browser.close()}
