// Exercise the compiled modules in a browser, then switch to a guest-only
// package and back on the same origin. No real profiles, network APIs or SDK.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright-core'

const base=process.argv[2],candidate=base+'candidate/',course='data-engineering/2026.12/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  const p=await browser.newPage({reducedMotion:'reduce'})
  const errors=[],requests=[]
  p.on('pageerror',e=>errors.push(e.stack))
  p.setDefaultTimeout(7500)
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
    requests.push(url)
    return r.continue()
  })
  const go=async(id,site=base)=>{
    await p.goto(site+'#/pt/'+course+id)
    await p.waitForSelector('main:not([aria-busy]) '+(id.startsWith('01.02')?'[data-activity=q21]':id==='02.03'?'[data-activity=rule]':id==='03.02'?'[data-activity=columns]':id.endsWith('/files')?'.ingestFiles':'[data-activity^=step-]'))
  }
  async function pick(name){
    await p.click('.studyTrigger')
    await p.click('[data-person='+name+']')
    await p.waitForSelector('.studyTrigger:text("'+name+'")')
  }
  async function backup(){
    await p.click('.studyTrigger')
    const download=p.waitForEvent('download')
    await p.click('.studyExport')
    const data=JSON.parse(readFileSync(await (await download).path()))
    await p.keyboard.press('Escape')
    return data.study
  }
  const saved=()=>p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  await go('01.02/step-2')
  assert(!requests.some(url=>/workshops\/|portal\/|runtime\.js/.test(url)))
  await pick('Lia')
  await p.click('[data-activity=q21] .options button:last-child')
  await saved()
  const first=await backup()
  assert.deepEqual(first.last,{unit:'01.02',activity:'q21'})
  assert.equal(first.units['01.02'].passed.length,1)
  await go('02.03')
  await p.waitForSelector('.cm-content')
  await p.locator('.cm-content').press('Control+a')
  await p.keyboard.insertText('print(19 * 23)')
  await p.click('.editor .options .btn')
  await p.waitForSelector('.editor .terminal:has-text("437")',{timeout:25000})
  await saved()
  await go('03.02')
  await p.click('[data-sql=run]')
  await p.waitForSelector('.queryResult table:has-text("1001")',{timeout:25000})
  await go('05.02/files')
  await p.click('[data-ing=db-sample]')
  await p.click('[data-ing=db-commit]')
  const checkpoint=()=>p.waitForSelector('article :text-is("3 / 8")')
  await checkpoint()
  await pick('Rui')
  await p.waitForSelector('[data-ing=db-sample]')
  await pick('Lia')
  await checkpoint()
  await go('08.01/step-4')
  await p.click('.reflection button')
  await saved()
  const history=await backup()
  assert.equal(history.units['08.01'].level,3)
  assert.equal(history.units['02.03'].drafts.rule.pt,'print(19 * 23)')
  await p.route('**/framework/engineering/delivery.mjs',r=>r.abort(),{times:1})
  await p.goto(base+'#/pt/'+course+'07.03')
  await p.click('main button.btn:text("Tentar novamente")')
  await p.waitForSelector('[data-ops=budget-2]')
  assert.equal(p.url(),base+'#/pt/'+course+'07.03')
  requests.length=0
  await go('07.03',candidate)
  assert.equal(await p.locator('.studyTrigger,.galleryLink').count(),0)
  assert(!requests.some(url=>/demo-|examples|gallery|runtime\.js|workshops\/(?!7\.)\d+\.mjs/.test(url)))
  await p.click('[data-ops=budget-2]')
  await p.waitForSelector('[data-ops=budget-2][aria-pressed=true]')
  const link=p.locator('a[download][href$="P07.zip"]').first()
  const download=p.waitForEvent('download')
  await link.evaluate(a=>a.click())
  assert(readFileSync(await (await download).path()).equals(readFileSync(new URL('../../docs/delivery/P07.zip',import.meta.url))))
  for(let n=1;n<=12;n++){
    const id='P'+String(n).padStart(2,'0')
    await p.goto(candidate+'#/en/'+course+id)
    // A mistaken answer in each project must lead back to a specific lesson.
    await p.waitForSelector('main:not([aria-busy]) .reviewCase',{state:'attached'})
    await p.locator('.reviewCase').evaluate(box=>{
      box.querySelector('input[type=number]').value='99999999'
      box.querySelector('input[type=radio]').click()
      box.querySelector('[data-reason]').value='Checking the evidence'
      box.querySelector('[data-verify]').click()
    })
    await p.waitForSelector('.reviewCase a[href^="#/en/'+course+'"]',{state:'attached'})
    if(n<5)continue
    await p.waitForSelector('main:not([aria-busy]) [data-light-start]',{state:'attached'})
    await p.locator('[data-light-start]').evaluate(btn=>btn.click())
    await p.waitForSelector('.lightPlay h3',{state:'attached'})
  }
  const [giro]=await Promise.all([p.waitForEvent('download'),
    p.locator('.field [data-pack]').evaluate(btn=>btn.click())])
  assert.equal(giro.suggestedFilename(),'Giro-P12.zip')
  execFileSync('python3',['-c',`import sys,zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None
    assert {'README.md','DECISION.md','trips.csv','submission.py','cluster/worker.py'} <= set(z.namelist())`,await giro.path()])
  // The visitor build has no account tracking rules. The notes still count in either order.
  await p.goto(candidate+'#/en/'+course+'P02/step-4')
  await p.fill('[data-activity=notes] textarea','Rerun')
  await p.goto(candidate+'#/en/'+course+'P02/step-1')
  await p.fill('[data-activity=inspect] textarea','Lines 10 and 11')
  assert.match(await p.textContent('.paging span'),/1 of 4/)
  await go('02.03')
  await pick('Lia')
  await p.waitForSelector('.cm-content:has-text("print(19 * 23)")')
  assert.deepEqual(await backup(),history)
  await go('05.02/files')
  await checkpoint()
  await p.click('.studyTrigger')
  await p.click('.studyResume')
  await p.waitForSelector('.reflection button:disabled')
  assert.match(p.url(),/08\.01\/at-step-4$/)
  await p.click('.studyTrigger')
  await p.click('.studyErase')
  await p.click('.studyPending .btn')
  await p.waitForSelector('.studyDialog',{state:'hidden'})
  await saved()
  await go('05.02/files')
  await p.waitForSelector('[data-ing=db-sample]')
  assert.deepEqual(errors,[])
  console.log('Workshops · Python, SQL, checkpoint isolation, self-review, retry, guest package, P05–P12 light labs, ZIP, unchanged history OK')
}finally{await browser.close()}
