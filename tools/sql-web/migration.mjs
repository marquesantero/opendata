import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {resolveLab} from '../courses/labs.mjs'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const errors=[]
try{
  for(const lang of ['pt','en']){
    const p=await browser.newPage({viewport:{width:375,height:840},reducedMotion:'reduce'})
    p.setDefaultTimeout(9000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{
      const url=r.request().url()
      if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
      return r.continue()
    })
    const go=async id=>{
      await p.goto(base+'#/'+lang+'/data-engineering/2026.12/'+id)
      await p.waitForSelector('a[aria-current][href$="'+id+'"]',{state:'attached'})
    }
    const step=async(i,id)=>{
      await p.selectOption('.stepBar select',String(i))
      await p.waitForSelector('[data-activity="'+id+'"]')
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' width')
    }
    async function solve(source,pass=true){
      await p.waitForSelector('.cm-editor, .editor textarea')
      if(source!==undefined){
        if(await p.locator('.cm-editor').count())await p.click('.editorTools button')
        await p.fill('.editor textarea',source)
      }
      await p.click('.editor .btn')
      await p.waitForSelector('.editor .btn:enabled',{timeout:55000})
      const result=await p.innerText('.editor .response')
      assert.equal(await p.locator('.editor .right').count(),Number(pass),lang+' '+await p.innerText('h3')+' '+result+' '+(await p.innerText('.terminal')).slice(-300))
    }
    await go('01.01')
    await p.click('[data-activity=basket] button:last-child')
    assert.match(await p.innerText('.ticket'),/1002.*80/s)
    await p.click('[data-activity=checkout] button:last-child')
    await p.waitForSelector('.problem .retry')
    await p.click('[data-activity=checkout] button:first-child')
    await p.click('.paging .btn')
    await p.click('[data-activity=rows] .options:first-child button:last-child')
    assert.equal(await p.locator('tbody tr').count(),3)
    await p.click('[data-activity=rows] .options button:last-child >> nth=1')
    assert.equal(await p.locator('tbody .selected').count(),3)
    for(const file of ['orders.csv','items.csv']){
      const pending=p.waitForEvent('download')
      await p.locator('[data-activity=downloads]').getByText('↓ '+file,{exact:true}).click()
      assert.deepEqual(readFileSync(await (await pending).path()),readFileSync('docs/caso/'+file))
    }
    await step(2,'amounts')
    await p.click('[data-activity=amounts] button:last-child')
    assert.match(await p.innerText('[data-activity=amounts] .response'),/320/)
    await p.click('.problem button:last-child')
    await step(3,'tickets')
    await p.click('[data-activity=bookings] button:nth-child(2)')
    await p.click('[data-activity=revenue] button:last-child')
    assert.match(await p.innerText('.paging'),/4 .* 6/)
    await go('P05')
    await p.click('.lightKit summary')
    const kit=p.waitForEvent('download')
    await p.click('.lightKit button')
    const zip=await kit
    assert.equal(zip.suggestedFilename(),'Giro-Porto-'+lang.toUpperCase()+'.zip')
    execFileSync('python3',['-c',`import sys, zipfile, pathlib
with zipfile.ZipFile(sys.argv[1]) as archive:
    assert archive.testzip() is None
    for name in ['practice.py', 'warehouse.py', 'README.md', 'bank.csv', 'light/mismatch.csv', 'trips.csv', 'porto/corrections.csv', 'LICENSE']:
        path = 'light/'+sys.argv[2]+'.md' if name=='README.md' else name
        assert archive.read(name)==pathlib.Path('docs/field',path).read_bytes()`,await zip.path(),lang.toUpperCase()])
    for(const [balance,count] of [[90,5],[140,13],[140,21],[145,22]]){
      await p.locator('[data-activity=incident] .options button:visible').first().click()
      if(count===21){
        await p.click('.eventStrip button:nth-child(6)')
        assert.match(await p.innerText('.trace code'),/stale → stale/)
        await p.click('.eventStrip button:nth-child(7)')
        assert.match(await p.innerText('.trace code'),/conflict → conflict/)
      }
      const data=await p.locator('.meters strong').allInnerTexts()
      assert.equal(data[0],(lang==='pt'?'R$ ':'$')+balance)
      assert.equal(Number(data[1]),count)
      assert.equal(Number(data[2]),count===5?0:1)
    }
    assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(x=>/runtime\.js|runner\.js/.test(x.name))),false)
    await go('01.01')
    await p.waitForSelector('[data-activity=revenue] .right')
    await p.setViewportSize({width:1080,height:900})
    for(const [id,kind,solutions] of [
      ['02.01','python',['price=35\nprint(price)','price=12\nquantity=3\nprint(price*quantity)','total=50\nshipping=0 if total>=50 else 8\nprint(shipping)','sales=[12,18,7]\ntotal=sum(sales)\nprint(total)','def fee(total): return 8 if total<50 else 0','def net(price,discount): return max(0,price-discount)']],
      ['03.01','sql',['SELECT amount FROM counter ORDER BY id','SELECT id,amount FROM counter WHERE amount>=25 ORDER BY id','SELECT amount FROM counter ORDER BY amount DESC LIMIT 2','SELECT id,amount FROM counter WHERE canceled=0 ORDER BY amount DESC']]
    ]){
      await go(id)
      for(const [i,answer] of solutions.entries()){
        await step(i,kind+'-warm-'+(i+1))
        await p.waitForSelector('.cm-editor')
        // Check the computed value, including alternate inputs, without
        // prescribing a variable for an intermediate result.
        if(kind==='python'&&i===2){
          await solve('total=50\nprint(0 if total==50 else 8)',false)
          await solve('total=50\nprint(0 if total>=50 else 8)')
        }
        if(kind==='python'&&i===3){
          await solve('sales=[12,18,7]\nprint(37)',false)
          await solve('sales=[12,18,7]\nprint(sum(sales))')
        }
        await solve(answer)
      }
      for(let n=1;n<=4;n++){
        const key=kind+'-'+n
        await step(solutions.length+n-1,key)
        await p.waitForSelector('.cm-editor')
        const {starter,solution}=resolveLab(key,lang)
        if(n===1){
          await solve(undefined,false)
          await solve(kind==='python'?'book=70\nbackpack=95\ntotal=215\nprint(total)':"VALUES (1001,'007',120),(1002,'7',80),(1003,'007',50)",false)
        }
        if(key==='python-3'){
          await p.selectOption('.argPicker select','1')
          await solve(undefined,false)
          await p.selectOption('.argPicker select','2')
        }
        if(key==='sql-2')await solve(starter.replace('VARCHAR','INTEGER'),false)
        if(kind==='sql'&&n>=3)await solve(undefined,false)
        await solve(solution??(key==='python-2'?starter.replace('orders.csv','items.csv'):starter))
      }
      console.log(lang,kind,'warm-ups and challenges OK')
    }
    await go('P05')
    await step(1,'replay')
    await p.waitForSelector('.cm-editor')
    await solve(undefined,false)
    await solve(resolveLab('replay',lang).solution)
    await step(2,'audit')
    assert.match(await p.innerText('[data-activity=audit] .note'),/seu programa|your program/)
    await p.waitForSelector('.cm-editor')
    await solve(resolveLab('audit',lang).solution)
    await step(3,'handoff')
    await p.fill('.argPicker:first-of-type textarea','line 5')
    const pending=p.waitForEvent('download')
    await p.getByText('↓ handoff.json').click()
    const report=JSON.parse(readFileSync(await (await pending).path()))
    assert.equal(report.audited,true)
    assert.equal(report.python.balance,140)
    assert.deepEqual(report.python,report.simulation)
    assert.match(report.sql,/positions/)
    assert.equal(Object.values(report.notes)[0],'line 5')
    const handoff=p.locator('[data-activity=handoff]')
    const check=async pattern=>{
      await handoff.getByRole('button',{name:/Conferir a entrega|Check handoff/}).click()
      assert.match(await handoff.locator('[role=status]').innerText(),pattern)
    }
    await check(/Falta incluir|Still needed/)
    const notes=['line 5','140 after audit','replay 1–8','E02 → owner, v3 → 145']
    for(const [i,line] of notes.entries())await handoff.locator('textarea').nth(i).fill(line)
    await check(/Registro preenchido|Notes complete/)
    await step(1,'replay')
    await p.waitForSelector('.cm-editor, .editor textarea')
    if(await p.locator('.cm-editor').count())await p.click('.editorTools button')
    await p.fill('.editor textarea','print(140)')
    await step(3,'handoff')
    await check(/relatório Python|Python report/)
    assert.equal(await handoff.locator('.proof li').filter({hasText:/pendente|pending/}).count(),2)
    for(const [i,line] of notes.entries())assert.equal(await handoff.locator('textarea').nth(i).inputValue(),line)
    await p.close()
    console.log(lang,'receipts, files, resume, replay, Python → SQL → handoff OK')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
