import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {chooseTheme} from './choose-theme.mjs'
import {student,get} from './query-helpers.mjs'

const base=process.argv[2],browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const ids=['05.01','05.02','05.03','05.04','05.05','05.06']
const strings=rows=>rows.map(row=>row.map(v=>v===null?'NULL':String(v)))
async function interact(p,b){
  const panel=p.locator('.ingestPanel')
  const click=id=>panel.locator('[data-ing="'+id+'"]').click()
  const stats=()=>panel.locator('.ingestStats strong').allTextContents()
  const notice=()=>panel.locator('[role=status]').innerText()
  switch(b.panel){
    case 'raw':
      for(let i=0;i<8;i++){
        await click('line-'+i)
        const row=JSON.parse(await panel.locator('pre').textContent())
        assert.equal((await stats())[0],row.id+' v'+row.version)
        assert((await notice()).includes(row.arrival))
      }
      break
    case 'manifest':assert.deepEqual((await stats()).map(v=>Number(v.split(' ')[0])),[3,5]);break
    case 'receive':
      for(const id of ['copy','change','cut','empty','none']){
        await click('scenario-'+id)
        await click('compare')
        const msg=await notice()
        assert.match(msg,({copy:/idêntica|Identical/,change:/125/,cut:/diverge|differs/,empty:/diverge|differs/,none:/Nada|No delivery/})[id])
        const save=panel.getByRole('button',{name:/A.jsonl/})
        if(id==='none')assert.equal(await save.count(),0)
        else{
          const [,file]=await get(save)
          assert.equal(file.length,Number(await panel.locator('tbody tr:last-child td:last-child').textContent()))
          if(id==='change')assert.equal(JSON.parse(file.toString().split('\n')[0]).amount,125)
        }
      }
      break
    case 'publish':
      for(const id of ['stage-a','stage-cut','publish'])await click(id)
      assert.deepEqual(await stats(),['3 / 3','2 / 5','0'])
      await click('stage-b');await click('publish');await click('publish')
      assert.match(await notice(),/já publicada|already exists/)
      await click('stage-cut');await click('publish')
      assert.equal((await stats()).at(-1),'1')
      break
    case 'cursor':
      await click('api-crash')
      assert.equal((await stats())[1],'0 / 8')
      await click('api-lost')
      assert.deepEqual((await stats()).slice(0,2),['start','3 / 8'])
      await click('api-commit')
      assert.deepEqual((await stats()).slice(0,2),['p7k','3 / 8'])
      await click('api-commit');await click('api-commit')
      assert.equal((await stats())[1],'8 / 8')
      break
    case 'limit':
      for(const wait of [3,4]){
        await click('api-limit')
        assert((await panel.locator('[data-ing=api-wait]').textContent()).includes(wait+' s'))
        assert(await panel.locator('[data-ing=api-commit]').isDisabled())
        await click('api-wait')
      }
      await click('api-limit')
      assert.match(await notice(),/interrompida|stopped/)
      assert.deepEqual(await stats(),['start','0 / 8','7 s'])
      await click('api-reset')
      break
    case 'queue':
      await click('tick');await click('finish')
      const balance=async()=>Number((await stats())[1].replace(/[^0-9]/g,''))
      assert.equal(await balance(),b.limit===3?200:b.limit===6?90:140)
      if(b.forget){
        await click('forget')
        assert.equal(await balance(),210)
        await click('forget')
        assert.equal(await balance(),90)
      }
      if(b.correction){
        await click('fix')
        assert.equal(await balance(),145)
        assert.deepEqual((await stats()).filter((_,i)=>i!==1),['9','1'])
      }
      break
  }
}
async function live(p,run,rows){
  const click=id=>p.click('[data-ing="'+id+'"]')
  assert.match(await run(),/Conclua|Finish/)
  let blocked=0
  await p.route('https://api.worldbank.org/**',r=>{blocked++;return r.abort()})
  await click('fetch')
  await p.waitForFunction(()=>document.querySelector('[data-ing=fetch]')?.disabled===false)
  assert.equal(blocked,1)
  assert.match(await p.textContent('.ingestPanel [role=status]'),/checkpoint/i)
  await click('sample');await click('fetch')
  await p.waitForSelector('.ingestPanel table')
  assert.match(await p.textContent('.ingestPanel'),/100 \/ /)
  assert.match(await run(),/Conclua|Finish/)
  await click('all')
  await p.waitForFunction(()=>document.querySelector('.ingestPanel .ingestStats').textContent.includes('✓'))
  const [name,body]=await get(p.locator('.ingestPanel button:has-text("directory.json")'))
  const data=JSON.parse(body)
  assert.equal(name,'directory.json')
  assert(data.length>200&&new Set(data.map(row=>row.id)).size===data.length)
  await run()
  assert.deepEqual(await rows(),strings([[data.length,data.length,data.filter(r=>r.region==='Aggregates').length]]))
  assert.equal(blocked,1)
}
try{
  for(const lang of ['pt','en']){
    const {p,run,rows,pick,audit,errors,root}=await student(browser,base,lang)
    await p.goto(root+'05.01')
    await pick('Lia')
    for(const id of ids){
      const parts=await (await p.request.get(base+'content/'+lang+'/data-engineering/2026.12/'+id+'.json')).json()
      const steps=parts.filter(b=>b.type==='ingest')
      assert.equal(steps.length,4)
      for(const [i,b] of steps.entries()){
        await p.goto(root+id+'/step-'+(i+1))
        await p.waitForSelector('main:not([aria-busy]) [data-activity="'+b.id+'"]')
        await chooseTheme(p,['light','dark','pink'][i%3])
        await interact(p,b)
        if(b.kind){
          await p.waitForSelector('.cm-content')
          await p.click('.editorTools button')
          const field=p.locator('.codeSurface textarea')
          assert.equal(await field.inputValue(),b.starter)
          if(b.test==='05.01-1'){
            await field.fill('from pathlib import Path\nPath("missing.jsonl").read_text()')
            await field.press('Control+Enter')
            await p.waitForSelector('.editor .btn:enabled',{timeout:50000})
            assert.match(await p.innerText('.editor .response'),/nome do arquivo|file name/)
            await field.fill(b.starter)
          }
          const execute=async pass=>{
            if(b.kind==='sql')await run()
            else{
              await field.press('Control+Enter')
              await p.waitForSelector('.editor .btn:enabled',{timeout:50000})
            }
            const message=await p.innerText('.editor .response')
            assert.equal(await p.locator('.editor '+(pass?'.right':'.retry')).count(),1,b.test+' '+message)
          }
          if(b.panel==='live')await live(p,run,rows)
          else{
            if(b.solution){
              await execute(false)
              const solution=p.locator('.ingestLesson .reveal').filter({has:p.locator('button.btn')}).last()
              await solution.locator('summary').click()
              await solution.locator('button.btn').click()
              assert.equal(await field.inputValue(),b.solution)
            }
            await execute(true)
            if(b.kind==='sql')assert.deepEqual(await rows(),strings(b.expected))
          }
        }
        if(await p.locator('.batchNote textarea').count())await p.fill('.batchNote textarea','Review '+b.test)
        await audit()
      }
      console.log(lang,id,'OK')
    }
    await p.click('.studyTrigger')
    const history=JSON.parse((await get(p.locator('.studyExport')))[1]).study
    await p.keyboard.press('Escape')
    for(const id of ids)assert.equal(history.units[id].level,3,id)
    assert.equal(history.units['05.05'].drafts['conflict-note'][lang],'Review 05.05-3')
    await p.goto(root+'05.03/api')
    await p.waitForSelector('[data-activity=directory] .cm-editor')
    assert.match(await p.textContent('.ingestPanel'),/✓/)
    assert.deepEqual(errors,[])
    console.log(lang,'24 steps, Python, SQL, uploads, cursor, replay, CDC, World Bank snapshot, notes, credit and axe OK')
    await p.close()
  }
}finally{await browser.close()}
