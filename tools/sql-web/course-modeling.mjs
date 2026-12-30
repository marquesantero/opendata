import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {chooseTheme} from './choose-theme.mjs'
import {student,get} from './query-helpers.mjs'

const base=process.argv[2],browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const strings=rows=>rows.map(row=>row.map(v=>v===null?'NULL':v===''?'′′':String(v)))
const ids=['04.01','04.02','04.03','04.04','04.05','04.06','P04']
async function samples(p){
  const panel=p.locator('.reviewCase')
  await panel.locator('summary').click()
  for(let i=0;i<12;i++){
    const [file,data]=await get(panel.locator('[data-csv]'))
    const rows=data.toString().trim().split(/\r?\n/).slice(1).map(l=>l.split(','))
    const january=j=>rows.reduce((sum,row)=>sum+(row[j]==='1'?Number(row[3]):0),0)
    const difference=january(1)-january(2)
    const choice=difference===0?0:difference>0?1:2
    await panel.locator('input[type=number]').fill(String(Math.abs(difference)))
    await panel.locator('input[type=radio][value="'+choice+'"]').check()
    await panel.locator('[data-reason]').fill('Separate sale and payment dates')
    await panel.locator('[data-verify]').click()
    assert.equal(await panel.locator('.caseExamples strong').count(),2,file)
    await panel.locator('[data-new]').click()
  }
}
async function interact(p,b){
  if(b.panel==='contract'){
    const fields=p.locator('.contractForm select')
    if(b.test==='P04-1'){
      assert.match(await p.textContent('.contractForm output'),/✓/)
      assert.equal(await p.inputValue('.batchNote textarea'),'Analysis 04.01-4')
    }
    await fields.first().selectOption('store_id')
    assert.match(await p.textContent('.contractForm output'),/chave|key/)
    for(const [i,key] of ['order_id','ordered_on','event_id','posted_on'].entries())await fields.nth(i).selectOption(key)
    assert.match(await p.textContent('.contractForm output'),/✓/)
  }
  if(b.panel==='weight'){
    await p.locator('.modelRange input').press('End')
    assert.match(await p.textContent('.modelBox output'),/28 .*2[,.]260.*80[,.]71.*90[,.]83/)
  }
  if(b.panel==='star'){
    for(const [i,key] of ['order_id','order_id + line_id','event_id'].entries()){
      await p.locator('.modelStar button').nth(i).click()
      assert.equal(await p.textContent('.modelKey code'),key)
      assert.equal(await p.textContent('.starMap div:nth-of-type(2) b'),['f_order','f_item','f_cash'][i])
    }
  }
  if(b.panel==='bridge'){
    const inputs=p.locator('.bridgeModel input')
    await inputs.last().check()
    assert.match(await p.textContent('.bridgeModel output'),/E04/)
    await inputs.last().uncheck()
    await inputs.first().check()
    await inputs.nth(1).check()
    assert.match(await p.textContent('.bridgeModel output'),/510.*✓/)
  }
}
try{
  for(const lang of ['pt','en']){
    const {p,run,plain,rows,pick,audit,errors,root}=await student(browser,base,lang)
    const site=base+'content/'+lang+'/data-engineering/2026.12/'
    await p.goto(root+'04.01')
    await pick('Lia')
    const study=async()=>{
      await p.click('.studyTrigger')
      const backup=JSON.parse((await get(p.locator('.studyExport')))[1]).study
      await p.keyboard.press('Escape')
      return backup
    }
    for(const id of ids){
      const parts=await (await p.request.get(site+id+'.json')).json()
      const steps=parts.filter(b=>b.type==='model')
      assert.equal(steps.length,4)
      for(const [k,b] of steps.entries()){
        await p.goto(root+id+'/step-'+(k+1))
        await p.waitForSelector('main:not([aria-busy]) [data-activity="'+b.id+'"] .cm-content')
        await chooseTheme(p,['light','dark','pink'][k%3])
        const field=await plain()
        assert.equal(await field.inputValue(),b.starter,b.test)
        await interact(p,b)
        const verify=async(expected,pass=true)=>{
          const message=await run()
          assert.equal(await p.locator(pass?'.editor .right':'.editor .retry').count(),1,b.test+' '+message)
          if(expected)assert.deepEqual(await rows(),strings(expected),b.test)
        }
        if(b.answer){
          await verify(b.baseline,false)
          await p.click('.queryDesk > details:last-child summary')
          await p.click('.queryDesk > details:last-child .btn')
          assert.equal(await field.inputValue(),b.answer)
        }
        await verify(b.expected)
        if(b.moreSQL){
          await p.locator('.queryDesk > .options').getByText(b.moreLabel,{exact:true}).click()
          await verify(b.moreExpected)
        }
        if(b.variants){
          const tabs=p.locator('.modelBox .queryTabs button')
          await field.fill(b.starter+'\n-- draft')
          for(const [i,v] of b.variants.entries()){
            if(i===0)continue
            await tabs.nth(i).click()
            await p.waitForSelector('.modelDesk .cm-content')
            assert.equal(await (await plain()).inputValue(),v.starter)
            await verify(v.expected)
            await audit()
          }
          await tabs.first().click()
          await p.waitForSelector('.modelDesk .cm-content')
          assert.equal(await (await plain()).inputValue(),b.starter+'\n-- draft')
          await verify(b.expected)
        }
        if(await p.locator('.batchNote textarea').count()&&b.test!=='P04-4')await p.fill('.batchNote textarea','Analysis '+b.test)
        await audit()
      }
      console.log(lang,id,'OK')
    }
    const check=async failures=>{
      await p.click('.batchNote > button.btn')
      await p.waitForSelector('.modelChecks button:nth-child(7)',{timeout:50000})
      assert.equal(await p.locator('.modelChecks [data-outcome=retry]').count(),failures)
    }
    await check(1)
    assert.equal((await study()).units.P04.level,2)
    await p.fill('.batchNote textarea','Analysis P04-4')
    await p.fill('.codeSurface textarea','SELECT 0')
    await check(1)
    await p.click('.modelChecks [data-outcome=retry]')
    await p.waitForSelector('[data-activity=releases] .cm-content')
    await p.click('.queryDesk > details:last-child summary')
    await p.click('.queryDesk > details:last-child .btn')
    await check(0)
    await audit()
    const kit={}
    for(const control of await p.locator('.batchNote .options button').all()){
      const [name,body]=await get(control)
      kit[name]=body.toString()
    }
    assert.equal(Object.keys(kit).length,5)
    assert.match(kit['P04.md'],/order_id · ordered_on.*event_id · posted_on.*Analysis P04-1.*erDiagram.*Analysis P04-4/s)
    const replay=await p.evaluate(kit=>SqlEngine.run({setup:'',sql:kit['P04.sql'],
      files:Object.fromEntries(Object.entries(kit).filter(([name])=>name.endsWith('.csv')))}),kit)
    assert.deepEqual(replay.result?.rows,[['v1',530],['v2',510]],replay.message)
    assert.equal(replay.result.previous.length>=3,true)
    await samples(p)
    const history=await study()
    for(const id of ids)assert.equal(history.units[id].level,3,id)
    assert.deepEqual(history.units.P04.passed,['delivery'])
    await pick('Rui')
    assert.equal(await p.inputValue('.batchNote textarea'),'')
    await pick('Lia')
    assert.equal(await p.inputValue('.batchNote textarea'),'Analysis P04-4')
    await p.goto(root+'04.01/step-4')
    await p.waitForSelector('[data-activity=totals] .cm-content')
    assert.equal(await p.inputValue('.batchNote textarea'),'Analysis 04.01-4')
    await p.goto(root+'P04/lab')
    await p.waitForSelector('main:not([aria-busy]) #sqlFile')
    await p.waitForSelector('.cm-content')
    const editor=await plain()
    assert.match(await editor.inputValue(),/FROM f_cash/)
    await run()
    assert.equal((await rows()).length,8)
    await editor.fill('SELECT (SELECT count(*) FROM store_history), (SELECT count(*) FROM releases), (SELECT count(*) FROM store_metrics)')
    await run()
    assert.deepEqual(await rows(),[['3','2','2']])
    await p.goto(root+'03.01/lab')
    await p.waitForSelector('main:not([aria-busy]) #sqlFile')
    await p.waitForSelector('.cm-content')
    assert.doesNotMatch(await (await plain()).inputValue(),/store_history/)
    assert.deepEqual(errors,[])
    console.log(lang,'28 steps, all model variants, 7 checks, 5 downloads, replay, 12 samples, profiles, labs and axe OK')
    await p.close()
  }
}finally{await browser.close()}
