// Open both implementations in separate contexts. Never visit the public fallback.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const [preview,original]=process.argv.slice(2)
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const previous=await browser.newPage(),current=await browser.newPage()
  for(const page of [previous,current]){
    page.setDefaultTimeout(10000)
    await page.route('**/*',r=>/^https?:/.test(r.request().url())&&!r.request().url().startsWith('http://127.0.0.1:')?r.abort():r.continue())
  }
  for(const lang of ['pt','en']){
    for(const [id,selector,count] of [['01.01','[data-lesson]',5],['02.01','[data-py]',11],['03.01','[data-unit]',9],['P05','[data-ingest]',4]]){
      const url=preview+'#/'+lang+'/data-engineering/2026.12/'+id
      await Promise.all([previous.goto(original+'#/'+lang+'/grade/'+id),current.goto(url)])
      await previous.waitForSelector('.study'+selector)
      await current.waitForSelector('a[aria-current][href$="'+id+'"]',{state:'attached'})
      assert.equal(await current.locator('.stepBar option').count(),count)
      const parts=await current.evaluate(async path=>(await fetch(path)).json(),'content/'+lang+'/data-engineering/2026.12/'+id+'.json')
      if(id==='01.01'){
        const choices=[]
        for(let i=0;i<4;i++){
          await previous.click('.pathway [data-stage="'+i+'"]')
          choices.push(...await previous.locator('.activity .ask h3').allTextContents())
        }
        assert.equal(choices.length,4)
        assert.deepEqual(parts.filter(b=>b.type==='choice').slice(0,4).map(b=>b.options.length),[2,2,3,2])
        assert.equal(choices[0],parts.find(b=>b.id==='checkout').title)
        assert.ok(await current.locator('.reveal a[href$="/data-engineering/2026.12/01.02"]').count())
        assert.ok(await previous.locator('a[href$="/grade/01.02"]').count())
      }else{
        const source=await previous.evaluate(({lang,id})=>{
          const en=Number(lang==='en')
          if(id==='P05')return IngestLessons.make(en).at(-1).filter(x=>x.code).map(x=>x.code)
          const py=id==='02.01'
          return [...Basics.steps(py).map(x=>x[2]),...(py?Oficina[en].lessons()[0]:SqlLessons.make(en)[0]).map(x=>x.code??x.sql)]
        },{lang,id})
        assert.deepEqual(parts.filter(b=>b.kind).map(b=>b.starter),source)
      }
    }
  }
  console.log('Original and preview · PT/EN · four routes, receipt questions and every workshop starter OK')
}finally{await browser.close()}
