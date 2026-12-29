import {chooseTheme} from './choose-theme.mjs'
// Run the bilingual program labs through the actual sandbox, without remote requests.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'

const base=process.argv[2],course='python-foundations/2026.12'
// Keep each local preview check bounded as more chapters are added.
const groups={F01:[1,3,78,28,104],F04:[4,6,84,30,114],F07:[7,9,84,28,120],F10:[10,12,84,28,128]}
const group=process.argv[3]
if(group)assert(Object.hasOwn(groups,group))
const [first,last,steps,labs,cases]=group?groups[group]:[1,12,330,114,466]
const answers=JSON.parse(readFileSync(new URL('../courses/foundation-solutions.json',import.meta.url)))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:320,height:840}})
const errors=[]
p.setDefaultTimeout(9000)
p.on('pageerror',e=>errors.push(e.message))
await p.route('**/*',r=>{
  const url=r.request().url()
  if(/^https?:/.test(url)&&!url.startsWith(base)){errors.push(url);return r.abort()}
  return r.continue()
})
const go=async(lang,id,step)=>{
  await p.goto(base+'#/'+lang+'/'+course+'/'+id+'/step-'+step)
  await p.waitForFunction(n=>document.querySelector('main:not([aria-busy]) .stepBar select')?.value===String(n-1),step)
}
const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
async function audit(){
  if(!await p.evaluate(()=>window.axe!==undefined))await p.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  const issues=await p.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
  assert.deepEqual(issues,[],JSON.stringify(issues))
  await fit()
}
const output=()=>p.innerText('.editor .response')
async function run(source,ok){
  await p.fill('.editor textarea',source)
  await p.click('.editor .btn')
  await p.waitForSelector('.editor .btn:enabled',{timeout:58000})
  assert.equal(await p.locator('.editor .right').count(),Number(ok),p.url()+' · '+await output()+' · '+(await p.innerText('.programDisplay')).slice(0,200))
  await fit()
}
const pick=async who=>{
  await p.click('.studyTrigger')
  await p.click('[data-person='+who+']')
  await p.waitForSelector('.studyTrigger:text("'+who+'")')
}
let visits=0,solved=0,trials=0
try{
  for(const lang of ['pt','en']){
    await p.goto('about:blank')
    const data=async id=>(await p.request.get(base+'content/'+lang+'/'+course+'/'+id+'.json')).json()
    const index=await data('index')
    assert.equal(index.units.length,55)
    assert.equal(index.minutes,2760)
    for(const [i,u] of index.units.entries()){
      assert.deepEqual(u.requires,i?[index.units[i-1].id]:[])
      const chapter=Number(u.chapter.slice(1))
      if(chapter<first||chapter>last)continue
      const parts=await data(u.id)
      let step=0
      for(const part of parts){
        if(part.type==='heading'){
          await go(lang,u.id,++step)
          await p.waitForFunction(title=>document.querySelector('.lesson h2')?.textContent===title,part.body)
          await fit()
          visits++
        }else if(part.type==='choice'){
          await p.locator('[data-activity="'+part.id+'"] button').nth(part.correct).click()
        }else if(part.type==='number'){
          await p.fill('.problem input',String(part.expected))
          await p.locator('.problem input').press('Enter')
          if(u.id==='01.01'&&step===3)assert.equal(await p.locator('.startAdvice a').count(),0)
        }else if(part.scenarios){
          const key=u.id+'/'+part.id,solution=answers[key][lang]
          await p.click('.editorTools button')
          const starter=part.from?answers[u.id+'/'+part.from][lang]:part.starter
          assert.equal(await p.inputValue('.editor textarea'),starter)
          if(part.id==='loans'||part.id==='handoff'){
            assert.equal(starter,'')
            await run('',false)
            if(part.id==='loans'){
              await p.waitForSelector('.loanDesk')
              await p.locator('.loanSlips button').nth(3).click()
              assert.match(await p.innerText('.loanDetail'),/2, 4/)
              await p.selectOption('.loanDesk select','2')
              assert.match(await p.innerText('.loanDetail'),/A · 2/)
              assert.equal(await p.locator('.loanDownloads button').last().isDisabled(),true)
              await audit()
              await run(solution.replace(lang==='pt'?'permite(ativos[codigo])':'allow(active[code])','True'),false)
            }else{
              await run(solution.replace(lang==='pt'?'enumerate(arquivo, 1)':'enumerate(file, 1)',lang==='pt'?'enumerate(list(arquivo), 1)':'enumerate(list(file), 1)'),false)
              assert.equal(await p.locator('.programInput select').inputValue(),'0')
              assert.match(await p.getAttribute('.exitReview','href'),/P08$/)
              await run(solution.replace('n > 0','n >= 0'),false)
              await p.locator('.caseTabs button').nth(2).click()
              assert.match(await p.getAttribute('.exitReview','href'),/06\.03$/)
            }
          }else if(part.id==='sample'){
            assert.equal(starter,'')
            await run(solution.replace(lang==='pt'?'in origem':'in source',lang==='pt'?'in list(origem)':'in list(source)'),false)
            assert.match(await p.innerText('.fault'),/ReadAhead/)
          }else if(part.id==='boarding'){
            assert.equal(part.starter,'')
            await run('',false)
            assert.equal(await p.locator('.caseTabs').count(),0)
            await run('print(3, 4, 2)',false)
            assert.equal(await p.locator('.caseTabs button').count(),8)
            assert.equal(await p.inputValue('.programInput select'),'1')
          }else{
            await run(starter,false)
            if(part.id==='reserve'){
              assert.equal(starter,'')
              await run(lang==='pt'?'def reservar(fila, livres, regra):\n    return [], livres':'def reserve(queue, free, rule):\n    return [], free',false)
              assert.equal(await p.locator('.caseTabs button').count(),5)
            }
            if(part.id==='alias'){
              await p.locator('.programDisplay input').press('End')
              assert.match(await p.innerText('.objectMap'),/, .* → #1/)
            }
            if(part.id==='catalog'){
              await run(solution+'\n'+(lang==='pt'?'codigos':'codes')+'.append("extra")',false)
              assert.match(await p.innerText('.fault'),/entrada mudou|input changed/)
            }
            if(part.id==='convert'){
              await run(solution.replace('except ValueError:', 'except TypeError:\n        return "TypeError"\n    except ValueError:'),false)
              assert.equal(await p.locator('.programPair pre').first().textContent(),"'TypeError'")
            }
            if(part.id==='scope'||part.id==='diagnose'){
              assert.equal(await p.locator('.programTrace button').count(),2)
              assert.equal(await p.locator('.callStack button').count(),3)
              await p.locator('.callStack button').first().click()
              assert.match(await p.innerText('.programMemory'),/taxa|fee|texto|text/)
              await p.locator('.programTrace button').last().click()
              const line=part.id==='scope'?2:3
              assert.equal(await p.locator('.editor textarea').evaluate(e=>e.value.slice(e.selectionStart,e.selectionEnd)),starter.split('\n')[line-1])
              await audit()
            }
            const error={scope:'UnboundLocalError',diagnose:'ValueError',lookup:'KeyError',syntax:'SyntaxError',name:'NameError',walk:'StepLimit',sale:'ValueError'}[part.id]
            if(error)assert.match(await p.innerText('.fault'),new RegExp(error))
            if(part.id==='name'){
              assert.equal(await p.innerText('.programPair pre:first-of-type >> nth=0'),'1')
              await p.click('.jumpLine')
              assert.equal(await p.locator('.editor textarea').evaluate(e=>e.value.slice(e.selectionStart,e.selectionEnd)),part.starter.split('\n')[1])
            }
            if(part.id==='walk'){
              await run(solution.replace(' < ',' <= '),false)
              assert.match(await p.innerText('.fault'),/IndexError/)
              await run('while True:\n    print("x" * 100)',false)
              assert.match(await p.innerText('.fault'),/OutputLimit/)
              await p.fill('.editor textarea','while True:\n    pass')
              await p.click('.editor .btn')
              await p.locator('.editor .options button').nth(1).click()
              assert.match(await output(),/interrompida|stopped/)
            }
          }
          await run(solution,true)
          const buttons=p.locator('.caseTabs button')
          assert.equal(await buttons.count(),part.scenarios.length)
          for(const [j,c] of part.scenarios.entries()){
            await buttons.nth(j).click()
            assert.equal(await p.locator('.programPair pre').first().textContent(),c.expected)
            await fit()
            trials++
          }
          if(part.id==='shelves'){
            await buttons.first().click()
            await p.locator('.programDisplay input').press('End')
            await p.locator('.callStack button').first().click()
            assert.match(await p.innerText('.programMemory'),/(Estante|Shelf)\(2\/3\)/)
            assert.match(await p.innerText('.programMemory'),/(Estante|Shelf)\(1\/1\)/)
          }
          if(part.id==='loans'){
            for(const [i,suffix] of ['starter','project'].entries()){
              const download=p.waitForEvent('download')
              await p.locator('.loanDownloads button').nth(i).click()
              const file=await download
              assert.equal(readFileSync(await file.path()).subarray(0,2).toString(),'PK')
              if(process.env.OD_TEST_KITS)await file.saveAs(process.env.OD_TEST_KITS+'/'+lang+'-'+suffix+'.zip')
            }
            await buttons.first().click()
            for(const theme of ['light','dark','pink']){
              await chooseTheme(p,theme)
              await audit()
            }
          }
          if(part.id==='alias'){
            await buttons.first().click()
            await p.locator('.programDisplay input').press('End')
            assert.match(await p.innerText('.objectMap'),/#1[\s\S]*#2/)
            await audit()
          }
          if(part.id==='sample'){
            await buttons.first().click()
            const range=p.locator('.readingLog input')
            assert.equal(await range.inputValue(),'4')
            assert.equal(await p.locator('.readStrip .pending').count(),1)
            await range.press('Home')
            assert.equal(await p.locator('.readStrip .pending').count(),5)
            await range.press('End')
            await audit()
          }
          if(part.id==='csvrows'){
            await buttons.nth(1).click()
            await p.locator('.fileView button').nth(1).click()
            assert.match(await p.innerText('.fileView pre'),/CRLF.*LF/s)
            await p.locator('.fileView button').last().click()
            assert.match(await p.innerText('.fileView pre'),/^105 100 44/)
            await audit()
          }
          if(part.id==='versions'){
            const download=p.waitForEvent('download')
            await p.click('.terminalKit')
            const file=await download
            assert.equal(file.suggestedFilename(),'terminal-'+lang+'.zip')
            assert.equal(readFileSync(await file.path()).subarray(0,2).toString(),'PK')
            await audit()
          }
          if(part.id==='reserve'){
            await buttons.first().click()
            const download=p.waitForEvent('download')
            await p.locator('.editor .options').first().locator('button').last().click()
            const text=readFileSync(await (await download).path(),'utf8')
            assert(text.includes(solution)&&text.includes(lang==='pt'?'def especial':'def special'))
            await audit()
          }
          if(part.id==='report'){
            await buttons.first().click()
            await p.locator('.programStops button').last().click()
            assert.match(await p.innerText('.programDisplay .readout'),/ValueError/)
            assert(!/R7|R2|R9/.test(await p.locator('.programPair pre').first().textContent()))
            await p.selectOption('.programStops select','2')
            await p.locator('.programStops button').first().click()
            assert.match(await p.innerText('.programDisplay .readout'),/(Linha|Line) 2/)
            await audit()
          }
          if(part.id==='timing'){
            await buttons.first().click()
            const range=p.locator('.programDisplay input')
            await range.press('Home')
            assert.equal(await p.locator('.programMemory .fresh').count(),0)
            await range.press('ArrowRight')
            assert.equal(await p.innerText('.programMemory .fresh dd'),'5')
            await range.press('End')
            assert.equal((await p.innerText('.programPrint')).trimEnd(),'3')
            await range.press('Home')
            assert.equal(await p.innerText('.programMemory dd:first-of-type >> nth=0'),'8')
          }
          if(part.id==='boarding'){
            for(const theme of ['light','pink','dark']){
              await chooseTheme(p,theme)
              await audit()
            }
            const download=p.waitForEvent('download')
            await p.locator('.editor .options').first().locator('button').last().click()
            const file=await download
            const text=readFileSync(await file.path(),'utf8')
            assert(text.includes(lang==='pt'?'capacidade = 8':'capacity = 8'))
            assert(text.includes('False')&&text.endsWith(solution+'\n'))
            await run(solution.replace('        break','        continue'),false)
            await run(solution,true)
          }
          if(part.id==='limited'){
            await go(lang,'P05',2)
            await p.click('.editorTools button')
            assert.equal(await p.inputValue('.editor textarea'),answers['P05/reserve'][lang])
          }
          if(part.id==='tomorrow'){
            await go(lang,'P03',2)
            await p.click('.editorTools button')
            assert.equal(await p.inputValue('.editor textarea'),answers['P03/boarding'][lang])
          }
          solved++
          console.log(lang,key,'OK')
        }
      }
      assert.equal(step,3)
    }
  }
  assert.equal(visits,steps)
  assert.equal(solved,labs)
  assert.equal(trials,cases)
  await go('pt','P03',2)
  await pick('Lia')
  await p.click('.editorTools button')
  await p.fill('.editor textarea','print(237)')
  await p.waitForSelector('.studySignal:text("Salvo neste navegador")')
  await p.reload()
  await pick('Lia')
  await p.waitForSelector('.cm-content:has-text("print(237)")')
  await go('en','P03',2)
  await p.click('.editorTools button')
  assert.equal(await p.inputValue('.editor textarea'),'')
  await go('pt','P03',2)
  await pick('Rui')
  await p.click('.editorTools button')
  assert.equal(await p.inputValue('.editor textarea'),'')
  await go('pt','01.01',3)
  assert((await p.getAttribute('.startAdvice a','href')).includes('/logic/2026.12/01.03'))
  assert.deepEqual(errors,[])
  console.log('Python foundations ·',visits,'steps,',solved,'labs,',trials,'cases, traces, recovery, stop, download, profiles, PT/EN, axe and 320px OK')
}finally{await browser.close()}
