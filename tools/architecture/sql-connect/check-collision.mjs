// Browser fixture intercepts every URL. No cloud services or live learner sessions.
import assert from 'node:assert/strict'
import {chromium} from '../../sql-web/node_modules/playwright-core/index.mjs'
import {readFileSync} from 'node:fs'
const source=readFileSync(new URL('./collision.mjs',import.meta.url),'utf8')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try {
  for(const mode of ['pause','discard']){
    const page=await browser.newPage({viewport:{width:360,height:800}})
    page.setDefaultTimeout(4000)
    await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
    await page.goto('http://127.0.0.1:'+(mode==='pause'?19378:19377))
    await page.addScriptTag({type:'module',content:source+';window.probe=rehearsal'})
    await page.waitForFunction(()=>window.probe)
    await page.evaluate(mode=>{window.step=window.probe(mode)},mode)
    await page.getByText(mode==='pause'?/Celular pronto/:/Computador pronto/).waitFor()
    await assert.rejects(page.evaluate(mode=>window.probe(mode),mode==='pause'?'discard':'pause'),/rehearsal target/)
    const step=(stage,rev,attempt=0)=>page.evaluate(args=>window.step(...args),[stage,rev,attempt])
    const started=step('before',3)
    if(mode==='pause'){
      await page.getByText(/Revisão 3 lida/).waitFor()
      await page.getByRole('button',{name:'Liberar envio do celular'}).click()
      await started
      await step('retry',4,1)
      await step('before',4,1)
      await step('accepted',5,1)
      assert.equal(await page.locator('dialog').count(),0)
      await page.getByText(/Nova leitura após conflito. Revisão 4/).waitFor()
      await page.evaluate(()=>{window.step=window.probe('pause')})
      const interrupted=assert.rejects(step('before',5),/unavailable/)
      await page.getByRole('button',{name:'Interromper envio'}).click()
      await interrupted
    }else{
      await started
      await assert.rejects(step('accepted',4),/unavailable/)
      await page.getByText(/aceita na revisão 4/).waitFor()
      await step('accepted',5)
    }
    await page.close()
  }
  console.log('Local fixture passed · origins, release, retry, interruption and one lost receipt')
} finally {await browser.close()}
