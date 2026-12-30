import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {chooseTheme} from './choose-theme.mjs'
import {student,get} from './query-helpers.mjs'

const base=process.argv[2],browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const wait=(p,n)=>p.waitForFunction(n=>document.querySelector('.ingestPanel .ingestStats strong')?.textContent===n,n)
const click=(p,k)=>p.click('[data-ing=db-'+k+']')
async function review(p){
  const panel=p.locator('.reviewCase')
  await panel.locator('summary').click()
  for(let i=0;i<12;i++){
    const [name,data]=await get(panel.locator('[data-csv]'))
    const [a,b,c]=data.toString().trim().split(/\r?\n/).slice(1).map(line=>line.split(','))
    const prior=[a,b].find(x=>x[0]===c[0])
    const decision=!prior?1:prior[1]===c[1]?0:2
    const expected=+a[2]+ +b[2]+(prior?0:+c[2])
    await panel.locator('input[type=number]').fill(String(expected))
    await panel.locator('input[value="'+decision+'"][type=radio]').check()
    await panel.locator('[data-reason]').fill('Compare batch and checksum')
    await panel.locator('[data-verify]').click()
    assert.equal(await panel.locator('.caseExamples strong').count(),2,name)
    await panel.locator('[data-new]').click()
  }
}
async function zip(p,selector,entries,lang){
  const [f]=await Promise.all([p.waitForEvent('download'),p.click(selector)])
  execFileSync('python3',['-c',`import zipfile,sys
from pathlib import Path
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None
    assert set(sys.argv[3:])<=set(z.namelist())
    for name in z.namelist():
        path=sys.argv[2] if name=='README.md' else name
        assert z.read(name)==(Path('docs/field')/path).read_bytes(),name`,await f.path(),lang.toUpperCase().replace('PORTO/','porto/')+'.md',...entries])
}
try{
  for(const lang of ['pt','en']){
    const context=await browser.newContext({viewport:{width:320,height:860},reducedMotion:'reduce'})
    const {p,run,rows,pick,audit,errors,root}=await student(context,base,lang)
    const start=root+'05.02/files'
    await p.goto(start)
    await p.waitForSelector('#igUpload')
    await chooseTheme(p,lang==='pt'?'pink':'dark')
    const checkpoint=async()=>JSON.parse((await get(p.locator('.ingestPanel button:has-text("checkpoint.json")')))[1])
    const upload=async buffer=>p.setInputFiles('#igUpload',{name:'<b>test</b>.jsonl',mimeType:'text/plain',buffer})
    await upload(Buffer.alloc(262145))
    await p.waitForSelector('.ingestPanel .response:has-text("256 KiB")')
    await upload(Buffer.from('{"batch":"A","id":"<em>text</em>","version":1,"op":"UPSERT","amount":0,"event_time":"10:30","arrival":"10:30"}\r\n'))
    await wait(p,'0 / 1')
    await click(p,'all')
    await wait(p,'1 / 1')
    assert.equal((await checkpoint()).state[0].amount,0)
    assert.equal(await p.locator('.ingestPanel em,.ingestPanel strong b').count(),0)
    await click(p,'confirm');await click(p,'keep')
    await click(p,'confirm');await click(p,'delete')
    await click(p,'faults')
    await wait(p,'0 / 11')
    await click(p,'commit')
    await wait(p,'3 / 11')
    const before=await checkpoint()
    assert.equal(before.state.reduce((n,x)=>n+x.amount,0),200)
    await click(p,'abort')
    await p.waitForSelector('.ingestPanel .response:text-matches("abort","i")')
    assert.deepEqual(await checkpoint(),before)
    await p.goto(root+'05.06/files')
    await p.waitForSelector('main:not([aria-busy]) .travel a[href$="/05.06"]')
    await wait(p,'3 / 11')
    await click(p,'all')
    await wait(p,'11 / 11')
    await click(p,'replay')
    await p.waitForFunction(()=>document.querySelector('.ingestPanel strong')?.textContent.endsWith(' 2'))
    const replay=await checkpoint()
    assert.equal(replay.history.length,22)
    assert.deepEqual(replay.quarantine.map(x=>x.decision),['conflict','invalid_amount','invalid_json'])
    assert.equal(replay.state.reduce((n,x)=>n+x.amount,0),140)
    await run()
    const decisions=await rows()
    assert(decisions.some(([key,n,m])=>key==='invalid_json'&&n==='2'&&m==='1'))
    await audit()
    await pick('Lia')
    await click(p,'sample')
    await wait(p,'0 / 8')
    const other=await p.context().newPage()
    await other.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
    await other.goto(start)
    await other.click('.studyTrigger')
    await other.click('[data-person=Lia]')
    await wait(other,'0 / 8')
    await click(p,'commit')
    await wait(p,'3 / 8')
    await click(other,'commit')
    await wait(other,'3 / 8')
    assert.match(await other.textContent('.ingestPanel .response'),/Outra aba|Another tab/)
    await other.close()
    await p.goto(root.replace('/'+lang+'/',lang==='pt'?'/en/':'/pt/')+'05.02/files')
    await p.waitForSelector('#igUpload')
    await p.goto(root+'P05')
    await p.waitForSelector('[data-activity=incident]')
    await review(p)
    await p.click('.field summary')
    await zip(p,'[data-pack]',['README.md','dispatch.py','cluster/worker.py','warehouse.py','tests/total.sql'],lang)
    await p.click('.portoLab summary')
    await p.click('[data-porto-demo=recovery]')
    await p.waitForSelector('.portoResume')
    await zip(p,'[data-porto-download]',['README.md','porto/recovery.py','porto/example.json','porto/flow.py'],'porto/'+lang)
    for(const [suffix,mode] of [['servers',2],['labs',0]]){
      await p.goto(root+'P05/'+suffix)
      await p.waitForSelector('main:not([aria-busy]) .labAccess [data-mode="'+mode+'"][aria-pressed=true]')
      assert.equal(await p.locator('.labAccess [data-mode]:focus').count(),1)
    }
    assert.deepEqual(errors,[])
    await context.close()
    console.log(lang,'guest and two-tab file workbench, rollback, replay, languages, SQL audit, P05 reviews, Giro and Porto OK')
  }
}finally{await browser.close()}
