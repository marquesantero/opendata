// Only make online runs this file. Routine CI uses local snapshots and simulated outages.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  for(const lang of ['pt','en']){
    const p=await browser.newPage({reducedMotion:'reduce'})
    const errors=[],sources=new Set()
    p.setDefaultTimeout(60000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{
      const url=new URL(r.request().url())
      if(url.protocol==='https:'&&['api.worldbank.org','servicodados.ibge.gov.br'].includes(url.hostname)){
        sources.add(url.hostname)
        return r.continue()
      }
      if(/^https?:/.test(url.protocol)&&url.origin!==new URL(base).origin)return r.abort()
      return r.continue()
    })
    const root=base+'#/'+lang+'/data-engineering/2026.12/'
    for(const mode of ['ibge','world','directory']){
      await p.goto(root+(mode==='directory'?'05.03/api':'03.01/'+mode))
      if(mode==='directory'){
        await p.click('[data-ing=all]')
        await p.waitForFunction(()=>document.querySelector('.ingestPanel .ingestStats')?.textContent.includes('✓'))
      }else{
        await p.waitForSelector('.sqLabs a[aria-current][href$="/'+mode+'"]')
        assert.equal(await p.isChecked('#sample'),false)
      }
      await p.click('[data-sql=run]')
      await p.waitForSelector('.editor .right')
      const n=Number(await p.locator('.queryResult .queryTable tbody tr').first().evaluate(row=>row.cells[1].textContent))
      assert(n>(mode==='ibge'?5500:200),mode+' '+n)
      console.log(lang,mode,n)
    }
    assert.equal(sources.size,2)
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{await browser.close()}
