import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {chooseTheme} from './choose-theme.mjs'
import {student,get} from './query-helpers.mjs'

const base=process.argv[2],browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const strings=rows=>rows.map(row=>row.map(v=>v===null?'NULL':v===''?'′′':String(v)))
async function samples(p){
  const panel=p.locator('.reviewCase')
  await panel.locator('summary').click()
  for(let i=0;i<12;i++){
    const [file,data]=await get(panel.locator('[data-csv]'))
    const rows=data.toString().trim().split(/\r?\n/).slice(1).map(l=>l.split(',')).filter(r=>r[4]==='0')
    const choice=i%4
    const groups=new Map()
    for(const [store,order,item,value] of rows){
      const key=[order,item,store+'-'+order,order][choice]
      if(!groups.has(key))groups.set(key,new Set())
      groups.get(key).add(Number(value))
    }
    const sum=[...groups.values()].reduce((s,g)=>g.size===1?s+[...g][0]:s,0)
    await panel.locator('input[type=number]').fill(String(sum))
    await panel.locator('input[type=radio][value="'+choice+'"]').check()
    await panel.locator('[data-reason]').fill('Check the key before summing')
    await panel.locator('[data-verify]').click()
    assert.equal(await panel.locator('.caseExamples strong').count(),2,file)
    await panel.locator('[data-new]').click()
  }
}
try{
  for(const lang of ['pt','en']){
    const {p,run,plain,rows,pick,audit,errors,root}=await student(browser,base,lang)
    const site=base+'content/'+lang+'/data-engineering/2026.12/'
    const ids=['03.02','03.03','03.04','03.05','03.06','03.07','03.08','P03']
    await p.goto(root+'03.02')
    await pick('Lia')
    for(const id of ids){
      const parts=await (await p.request.get(site+id+'.json')).json()
      const steps=parts.filter(b=>b.type==='query')
      assert.equal(steps.length,4)
      for(const [k,b] of steps.entries()){
        await p.goto(root+id+'/step-'+(k+1))
        await p.waitForSelector('main:not([aria-busy]) .queryDesk[data-activity="'+b.id+'"] .cm-content')
        await chooseTheme(p,['light','dark','pink'][k%3])
        const field=await plain()
        const verify=async expected=>{
          const message=await run()
          assert.equal(await p.locator('.editor .right').count(),1,id+'/'+k+' '+message)
          if(Array.isArray(expected))assert.deepEqual(await rows(),strings(expected),b.test)
        }
        assert.equal(await field.inputValue(),b.shared?steps[0].answer:b.starter,b.test)
        if(b.actions){
          for(const [j,[,session,source,expected]] of b.actions.entries()){
            assert.equal(await field.inputValue(),source)
            const note=await run()
            assert(note.includes(' '+session),note)
            assert.deepEqual(await rows(),strings(expected))
            assert.equal(await p.locator('.editor .right').count(),Number(j===3))
          }
          await run()
          assert.equal(await field.inputValue(),b.actions[0][2])
          assert.equal(await p.locator('.queryTimeline li[aria-current]').count(),1)
        }else{
          if(b.baseline||b.failure||b.tie){
            const msg=await run()
            assert.equal(await p.locator('.editor .retry').count(),1,b.test+' '+msg)
            if(b.baseline)assert.deepEqual(await rows(),strings(b.baseline))
          }
          if(b.visual==='join'){
            await p.click('.queryJoin .options button:last-child')
            assert.equal(await p.locator('.goods .product').count(),1)
            await p.click('.queryJoin .options button:first-child')
            assert.equal(await p.locator('.goods .product').count(),2)
          }
          if(b.visual==='files'){
            const [name,body]=await get(p.locator('.queryBand button').last())
            assert.equal(name,'orders.parquet')
            assert.equal(body.subarray(0,4).toString(),'PAR1')
          }
          if(b.answer&&!b.shared){
            await p.click('.queryDesk > details:last-child summary')
            await p.click('.queryDesk > details:last-child .btn')
            assert.equal(await field.inputValue(),b.answer)
          }
          if(b.scenario==='report'){
            await field.fill(b.answer.replace('SUM(amount)','SUM(DISTINCT amount)'))
            await run()
            assert(await p.locator('.queryScenario[open]').count()>0)
            await field.fill(b.answer)
          }
          await verify(b.expected)
          if(b.scenario==='audit'){
            await p.click('.queryDesk > .queryTabs button:last-child')
            await p.waitForSelector('.queryResult .options b')
            assert.deepEqual(await rows(),[])
          }
          if(b.scenario==='report'){
            assert.equal(await p.locator('.queryScenario').count(),3)
            const summaries=await p.locator('.queryScenario > summary').allTextContents()
            assert.deepEqual(summaries.map(s=>s.slice(-3)),['650','650','770'])
          }
          if(b.moreSQL){
            await p.locator('.queryDesk > .options').getByText(b.moreLabel,{exact:true}).click()
            await verify(b.moreExpected)
            // Editing a second example must keep its own expected result.
            await field.fill(b.moreSQL+'\n-- test')
            await verify(b.moreExpected)
            await p.locator('.queryDesk > .options button').last().click()
            assert.equal(await field.inputValue(),b.answer??b.starter)
          }
          if(await p.locator('.batchNote textarea').count())await p.fill('.batchNote textarea','Analysis '+b.test)
        }
        await audit()
      }
      console.log(lang,id,'OK')
    }
    const kit={}
    for(const control of await p.locator('.batchNote .options button').all()){
      const [file,body]=await get(control)
      kit[file]=body.toString()
    }
    assert.equal(Object.keys(kit).length,5)
    assert.match(kit[lang==='en'?'report.txt':'relato.txt'],/Analysis P03-3.*Analysis P03-4/s)
    const script=kit['farol.sql']
    assert.equal(script.match(/ROLLBACK;/g).length,2)
    const replay=await p.evaluate(async({script,kit})=>{
      const files=Object.fromEntries(Object.entries(kit).filter(([name])=>name.endsWith('.csv')))
      return SqlEngine.run({sql:script,setup:'',files})
    },{script,kit})
    assert.deepEqual(replay.result?.rows,[['007',4,420],['7',3,230]],replay.message)
    await samples(p)
    await p.click('.studyTrigger')
    const study=JSON.parse((await get(p.locator('.studyExport')))[1]).study
    await p.keyboard.press('Escape')
    for(const id of ids)assert.equal(study.units[id].level,3,id)
    await pick('Rui')
    assert.equal(await p.inputValue('.batchNote textarea'),'')
    await pick('Lia')
    assert.equal(await p.inputValue('.batchNote textarea'),'Analysis P03-4')
    assert.deepEqual(errors,[])
    await p.close()
    console.log(lang,'· 32 SQL steps, alternatives, transactions, 3 scenarios, 5 files, 12 reviews, profiles and axe OK')
  }
}finally{await browser.close()}
