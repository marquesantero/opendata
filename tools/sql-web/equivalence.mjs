// Exercise the five anchor lessons against the compiled bilingual contracts.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const [preview]=process.argv.slice(2)
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const current=await browser.newPage()
  for(const page of [current]){
    page.setDefaultTimeout(10000)
    await page.route('**/*',r=>/^https?:/.test(r.request().url())&&!r.request().url().startsWith('http://127.0.0.1:')?r.abort():r.continue())
  }
  for(const lang of ['pt','en']){
    for(const [id,count] of [['01.01',5],['01.02',4],['02.01',11],['03.01',9],['P05',4]]){
      await current.goto(preview+'#/'+lang+'/data-engineering/2026.12/'+id)
      await current.waitForSelector('a[aria-current][href$="'+id+'"]',{state:'attached'})
      assert.equal(await current.locator('.stepBar option').count(),count)
      const parts=await current.evaluate(async path=>(await fetch(path)).json(),'content/'+lang+'/data-engineering/2026.12/'+id+'.json')
      if(id==='01.01'){
        assert.deepEqual(parts.filter(b=>b.type==='choice').slice(0,4).map(b=>[b.id,b.options.length]),[['checkout',2],['equal',2],['bookings',3],['revenue',2]])
        assert.ok(await current.locator('.reveal a[href$="/data-engineering/2026.12/01.02"]').count())
      }
      let step=-1
      for(const block of parts){
        if(block.type==='heading'){
          await current.selectOption('.stepBar select',String(++step))
          await current.waitForFunction(n=>document.querySelector('main:not([aria-busy]) .stepBar select')?.selectedIndex===n,step)
        }
        if(block.type==='choice'){
          const group=current.locator('[data-activity="'+block.id+'"]')
          assert((await group.textContent()).includes(block.title))
          assert.equal(await group.locator('button').count(),block.options.length)
        }
        if(block.starter&&block.kind){
          const field=current.locator('[data-activity="'+block.id+'"] .codeSurface textarea')
          if(!await field.count())await current.locator('[data-activity="'+block.id+'"] .editorTools button').first().click()
          assert.equal(await field.inputValue(),block.starter)
        }
      }
    }
  }
  console.log('PT/EN · five anchor lessons, guided steps, questions and starter code OK')
}finally{await browser.close()}
