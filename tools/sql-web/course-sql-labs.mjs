import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {student,get} from './query-helpers.mjs'

const base=process.argv[2],browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
  for(const lang of ['pt','en']){
    const {p,root,rows,plain,run,audit,errors}=await student(browser,base,lang)
    const samples=[]
    p.on('request',r=>{if(r.url().includes('/samples/'))samples.push(r.url())})
    await p.goto(root+'03.08/step-2')
    await p.waitForSelector('.queryDesk .cm-editor')
    const [,parquet]=await get(p.locator('.queryBand button').last())
    await p.click('.sqLabs a[href$="/lab"]')
    const field=await plain()
    const query=async text=>{await field.fill(text);return run(true)}
    await query('CREATE TABLE shared AS SELECT 37 AS n; SELECT n FROM shared;')
    assert.deepEqual(await rows(),[['37']])
    await p.selectOption('.queryDesk .bench select','B')
    await query('SELECT n + 5 FROM shared;')
    assert.deepEqual(await rows(),[['42']])
    await query('SELECT 1 AS first; SELECT i FROM range(101) t(i) ORDER BY i;')
    assert.equal((await rows()).length,50)
    await p.click('.queryPages button:last-child')
    assert.equal((await rows())[0][0],'50')
    await p.click('.queryPages button:last-child')
    assert.deepEqual(await rows(),[['100']])
    const [name,csv]=await get(p.locator('.queryResult > .options button').first())
    assert.equal(name,'result.csv')
    assert.equal(csv.toString().split('\r\n').length,102)
    await p.click('.queryResult details summary')
    assert.equal(await p.textContent('.queryResult details td'),'1')
    await query('SELECT * FROM missing_table')
    assert.match(await p.textContent('.editor .response'),/nomes|names/)
    await query('SELECT FROM ;')
    assert.match(await p.textContent('.editor .response'),/vírgulas|commas/)
    const upload=async(name,buffer)=>{
      await p.setInputFiles('#sqlFile',{name,mimeType:'application/octet-stream',buffer})
      await p.waitForFunction(()=>!['Parar','Stop'].includes(document.querySelector('[data-sql=run]').textContent),null,{timeout:45000})
    }
    await upload('empty.csv',Buffer.alloc(0))
    assert.match(await p.textContent('.editor .response'),/16 MB/)
    await upload('orders.parquet',parquet)
    assert.equal((await rows()).length,8)
    await upload('notes.json',Buffer.from('[{"text":"<strong>quoted</strong>"}]'))
    assert.deepEqual(await rows(),[['<strong>quoted</strong>']])
    assert.equal(await p.locator('.queryResult td strong').count(),0)
    await upload('a.csv',Buffer.from('id,price\nA,17\nB,28\n'))
    assert.deepEqual(await rows(),[['A','17'],['B','28']])
    await p.click('.queryResult details summary')
    assert.equal(await p.locator('.queryBar').count(),2)
    await audit()
    await p.click('.queryDesk .bench .options button:last-child')
    await query('SELECT * FROM imported')
    assert.match(await p.textContent('.editor .response'),/nomes|names/)
    await p.click('.queryDesk .bench .options button:first-of-type')
    await run()
    assert.equal((await rows())[0].length,3)
    await query('SELECT COUNT(*) FROM orders')
    await p.click('.queryDesk > details:not([hidden]):last-of-type > summary')
    assert.equal(await p.locator('.queryDesk > details[open] > details').count(),8)
    for(const mode of ['ibge','world']){
      await p.click('.sqLabs a[href$="/'+mode+'"]')
      await p.waitForSelector('.sqLabs a[aria-current][href$="/'+mode+'"]')
      const initial=samples.length
      // Simulate an outage in the browser. No request leaves the test machine.
      const domain=mode==='ibge'?'servicodados.ibge.gov.br':'api.worldbank.org'
      const failed=[]
      await p.route('https://'+domain+'/**',route=>{
        failed.push(route.request().url())
        return route.abort()
      })
      assert.match(await run(),/cópia local|local snapshot/)
      assert(failed.length>0)
      assert.equal(await p.locator('.queryResult').count(),0)
      await p.check('#sample')
      for(let k=0;k<4;k++){
        if(k)await p.selectOption('.stepBar select',String(k))
        await p.waitForSelector('.cm-content')
        if(k>=2){
          await run()
          assert(await p.locator('.editor .retry').count(),mode+' '+k)
          await p.click('.queryDesk > details:last-child summary')
          await p.click('.queryDesk > details:last-child .btn')
        }
        const text=await run()
        assert.equal(await p.locator('.editor .right').count(),1,mode+' '+k+' '+text)
        const data=await rows()
        if(k===0){
          assert.equal(data.length,1)
          assert(Number(data[0][1])>(mode==='ibge'?5500:200))
        }
        if(k===1)assert.equal(data[0][0],data[0][1])
        if(k===2&&mode==='ibge')assert.equal(data.reduce((acc,row)=>acc+Number(row[1]),0),27)
        if(k===3){
          assert.equal(data.length,mode==='ibge'?3:1)
          await p.fill('.batchNote textarea','Review')
        }
        assert.equal(samples.length,initial+2)
        assert(failed.length<=2)
        await audit()
      }
    }
    await p.click('article > a[href$="/03.08"]')
    await p.waitForSelector('[data-activity=month]')
    assert.deepEqual(errors,[])
    console.log(lang,'· SQL playground, 2 sessions, 3 file types, CSV export, chart, history, error recovery, IBGE and World Bank snapshots OK')
    await p.close()
  }
}finally{await browser.close()}
