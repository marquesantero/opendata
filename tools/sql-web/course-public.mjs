// Test the actual --public artifact. Author previews include progress keys even for visitors.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  for(const lang of ['pt','en']){
    const catalog=await (await page.request.get(base+'content/'+lang+'/catalog.json')).json()
    assert(catalog.length>0)
    for(const {id,edition} of catalog){
      const key=id+'/'+edition
      const index=await (await page.request.get(base+'content/'+lang+'/'+key+'/index.json')).json()
      assert(!index.tracking)
      const root=base+'#/'+lang+'/'
      const open=async()=>{
        await page.goto(root+'courses/'+key)
        await page.waitForFunction(title=>document.querySelector('.intro h1')?.textContent===title,index.title)
        assert.equal(await page.locator('a[href$="/resume"]').count(),0,key)
      }
      const start=async()=>{
        await page.waitForFunction(title=>document.querySelector('main:not([aria-busy]) .lesson h1')?.textContent===title||
          document.querySelector('main:not([aria-busy]) .workshopUnit')!==null,index.units[0].title)
        assert.equal(page.url(),root+key+'/'+index.units[0].id)
      }
      await open()
      const button=page.locator('.intro a.btn')
      assert.equal(await button.textContent(),lang==='pt'?'Começar o curso →':'Start course →')
      const links=await page.locator('.directory .listing').evaluateAll(rows=>rows.map(a=>a.hash))
      assert.deepEqual(links,index.units.map(u=>'#/'+lang+'/'+key+'/'+u.id))
      await button.click()
      await start()
      await open()
      await page.locator('.directory .listing').first().click()
      await start()
      await open()
      await page.goto(root+key+'/resume')
      await start()
    }
    console.log(lang,catalog.length,'public courses · start button, outline and old resume links OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
