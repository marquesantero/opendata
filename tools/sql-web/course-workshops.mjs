// Exercise every published engineering step in the same renderer used in lessons.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {curriculum} from '../courses/syllabus.mjs'
import {chooseTheme} from './choose-theme.mjs'

const base=process.argv[2],course='data-engineering/2026.12/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 for(const lang of ['pt','en']){
  const p=await browser.newPage({viewport:{width:lang==='pt'?320:1180,height:890},reducedMotion:'reduce'})
  const requests=[],errors=[]
  p.setDefaultTimeout(6500)
  p.on('pageerror',e=>errors.push([p.url(),e.message]))
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(/^https?:/.test(url)&&(!url.startsWith(base)||/\/(portal|workshops)\/|\/runtime\.js/.test(url))){
      requests.push(url)
      return r.abort()
    }
    return url.endsWith('/editor.js')?r.abort():r.continue()
  })
  const read=async name=>(await p.request.get(base+'content/'+lang+'/'+course+name+'.json')).json()
  const {units}=await read('index')
  assert.deepEqual(units.filter(u=>u.id!=='X01').map(u=>u.id),[...curriculum.keys()])
  assert.equal(units.filter(u=>u.optional).length,8)
  let total=0
  for(const u of units){
    assert(!u.workshop)
    if(!(u.area>=6))continue
    const parts=await read(u.id)
    const steps=parts.filter(b=>b.type==='engineering')
    assert.equal(steps.length,4)
    for(const b of steps){
      await p.goto(base+'#/'+lang+'/'+course+u.id+'/'+b.id)
      await p.waitForSelector('main:not([aria-busy]) [data-activity="'+b.id+'"]',{state:'attached'})
      if(!b.i)await chooseTheme(p,['light','dark','pink'][total%3])
      const info=await p.evaluate(()=>{
        const text=document.querySelector('.lesson')
        for(const d of text.querySelectorAll('.resources details,.skillGuide,.igPanel details'))d.open=true
        return {
          position:document.querySelector('.stepBar select').selectedIndex,
          title:text.querySelector('h1').textContent,
          code:text.querySelector('.codeSurface textarea')?.value,
          panel:text.querySelector('.igPanel')?.textContent,
          overflow:document.documentElement.scrollWidth-innerWidth,
          broken:text.innerText.includes('undefined'),
          review:!!text.querySelector('.reviewCase'),kit:!!text.querySelector('[data-pack]'),
          files:[...text.querySelectorAll('.resources a[download]')].map(a=>a.getAttribute('href'))
        }
      })
      assert.equal(info.position,b.i,b.test)
      assert.equal(info.title,u.title,b.test)
      assert.equal(info.code,b.starter,b.test)
      if(b.panel)assert(info.panel?.trim(),b.test)
      assert(!info.broken,b.test)
      assert.equal(info.overflow,0,b.test)
      assert.equal(info.review,b.n===6,b.test)
      assert.equal(info.kit,b.n===6,b.test)
      if(u.area>6)assert(info.files.some(h=>h.endsWith('/P'+String(u.area).padStart(2,'0')+'.zip')),b.test)
      total++
    }
  }
  assert.equal(total,196)
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[])
  assert.deepEqual(await p.evaluate(async()=>[await indexedDB.databases(),Object.keys(sessionStorage)]),[[],[]])
  console.log(lang,total,'native steps, panels, starters, review, navigation, downloads, guest isolation and on-demand runtimes OK')
  await p.close()
 }
}finally{await browser.close()}
