// Run the shipped answers in the browser. Only trusted reference sources run in CPython.
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {readPortal} from '../courses/syllabus.mjs'
import solved from '../solucoes_python.cjs'
import {chooseTheme} from './choose-theme.mjs'

const base=process.argv[2]
const axe=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
async function get(control){
  const [file]=await Promise.all([control.page().waitForEvent('download'),control.click()])
  return [file.suggestedFilename(),readFileSync(await file.path(),'utf8')]
}
function checkKit(kit,names){
  const cwd=mkdtempSync(join(tmpdir(),'farol-'))
  try{
    for(const [file,body] of Object.entries(kit))writeFileSync(join(cwd,file),body)
    const run=(...args)=>execFileSync('python3',args,{cwd,encoding:'utf8',timeout:8000,stdio:'pipe'}).trim()
    run(names.test)
    for(const file of [names.batch,names.corrected]){
      assert.equal(run(names.script,file),'8 2')
      const result=()=>readFileSync(join(cwd,names.accepted),'utf8')
      const first=result()
      assert.equal(JSON.parse(first)[3].cents,file===names.batch?15000:15500)
      run(names.script,file)
      assert.equal(result(),first)
    }
  }finally{rmSync(cwd,{recursive:true,force:true})}
}
async function samples(p){
  const review=p.locator('.reviewCase')
  await review.locator('summary').click()
  const seen=new Set()
  for(let i=0;i<12;i++){
    const [file,csv]=await get(review.locator('[data-csv]'))
    seen.add(file)
    const rows=csv.trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
    const groups=new Map()
    for(const [key,value] of rows){
      if(!groups.has(key))groups.set(key,new Set())
      groups.get(key).add(value)
    }
    const valid=[...groups.values()].filter(s=>s.size===1&&!s.has(''))
    const amount=valid.reduce((sum,s)=>sum+Number([...s][0]),0)
    const choice=valid.length<groups.size?2:valid.length<rows.length?1:0
    await review.locator('input[type=number]').fill(String(amount))
    await review.locator('input[value="'+choice+'"][type=radio]').check()
    await review.locator('[data-reason]').fill('Compare IDs on replay.')
    await review.locator('[data-verify]').click()
    assert(await review.locator('.caseExamples strong').count(),file+' '+(await review.locator('.readout').textContent()))
    await review.locator('[data-new]').click()
  }
  assert.equal(seen.size,12)
}
try{
  for(const [i,lang] of ['pt','en'].entries()){
    const source=['aulas/dados','python/lessons','python/git'].map(readPortal).join('\n;')
    const {units,names,git,files,tests}=runInNewContext(source+'\n;({...Oficina[lang],units:Oficina[lang].lessons(),git:GitLab[lang]})',{lang:i,t:(a,b)=>i?b:a})
    const p=await browser.newPage({viewport:{width:320,height:850},reducedMotion:'reduce'})
    p.setDefaultTimeout(9000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{
      const url=r.request().url()
      if(/^https?:/.test(url)&&(!url.startsWith(base)||url.includes('/workshops/'))){
        errors.push(url)
        return r.abort()
      }
      return r.continue()
    })
    const root=base+'?etapa=12#/'+lang+'/data-engineering/2026.12/'
    async function go(id,k){
      await p.goto(root+id+'/step-'+(k+1))
      await p.waitForFunction(({id,k})=>document.querySelector('.rail a[aria-current]')?.hash.endsWith('/'+id)&&
        document.querySelector('main:not([aria-busy]) .stepBar select')?.value===String(k),{id,k})
      assert.deepEqual(errors,[])
    }
    async function audit(){
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
      const bad=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
        .violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]))
      assert.deepEqual(bad,[],p.url()+' '+JSON.stringify(bad))
    }
    const pick=async name=>{
      await p.click('.studyTrigger')
      await p.click('[data-person='+name+']')
      await p.waitForSelector('.studyTrigger:text("'+name+'")')
    }
    await go('02.02',0)
    await pick('Lia')
    await p.evaluate(axe)
    for(let k=0;k<4;k++){
      await go('02.02',k)
      await chooseTheme(p,['light','dark','pink'][k%3])
      const gitBox=p.locator('.gitBench')
      const next=gitBox.locator('.benchView .btn')
      if(!k){
        const boxes=gitBox.locator('input')
        await boxes.first().check()
        await next.click()
        assert.match(await gitBox.locator('.retry').textContent(),/\.env/)
        await gitBox.locator('.benchReset').click()
        for(const n of [1,3])await boxes.nth(n).check()
        await next.click()
        await gitBox.locator('.right').waitFor()
        await gitBox.locator('summary').last().click()
        const controls=gitBox.locator('.options button')
        assert.deepEqual(await get(controls.first()),[names.script,git.script])
        const [name,ignore]=await get(controls.last())
        assert.match(name,/^\.?gitignore$/)
        assert.equal(ignore,git.ignore)
      }else{
        for(let n=0;n<=[0,4,5,3][k];n++){
          const legacy=git.panel(k,{['git'+k]:n})
          const original=await p.evaluate(html=>{
            const doc=new DOMParser().parseFromString(html,'text/html')
            return [doc.querySelector('p').textContent,doc.querySelector('pre').textContent,
              doc.querySelector('[data-tool=gitStep]')?.textContent.slice(1).trim()]
          },legacy)
          assert.equal(await gitBox.locator('.benchGuide').textContent(),original[0])
          assert.equal(await gitBox.locator('.benchView pre').textContent(),original[1])
          if(original[2]){
            assert.equal(await next.textContent(),original[2])
            if(n===0)await next.click()
            else{
              assert(await next.evaluate(b=>document.activeElement===b))
              await p.keyboard.press('Enter')
            }
          }
        }
        assert.equal(await next.count(),0)
        assert.equal(await gitBox.locator('[aria-current]').textContent(),k===3?'C':'A')
      }
      await audit()
    }
    const plain=async()=>{
      await p.click('.editorTools button')
      return p.locator('.codeSurface textarea')
    }
    const run=async(shortcut=false)=>{
      if(shortcut)await p.locator('.codeSurface textarea').press('Control+Enter')
      else await p.click('.editor .options .btn')
      await p.waitForSelector('.editor .options .btn:enabled',{timeout:45000})
      return p.textContent('.editor .response')
    }
    await go('P02',3)
    assert.equal((await get(p.locator('.batchNote .options button').first()))[1],units[6][1].code)
    await p.fill('.batchNote textarea','Second read')
    for(let n=2;n<=6;n++){
      const id=n===6?'P02':'02.0'+(n+1)
      for(const [k,item] of units[n].entries()){
        await go(id,k)
        await chooseTheme(p,['light','dark','pink'][(k+n)%3])
        const field=await plain()
        const answer=solved(item,String(n)+k,names)
        assert.equal(await field.inputValue(),n===6&&k>1?units[6][1].solution:item.code,id+' '+k)
        if(n===2&&!k){
          await field.fill('print(2)\nif :')
          assert.match(await run(true),/SyntaxError/)
          await p.click('.editor .response button')
          assert.equal(await field.evaluate(e=>e.selectionStart),9)
          await field.fill('print(437)')
          await p.uncheck('.fileProgram .benchToggle input')
          await run()
          assert.equal(await p.locator('.editor .right').count(),0)
          assert.equal((await p.textContent('.terminal')).trim(),'437')
          await p.check('.fileProgram .benchToggle input')
          await run()
          assert.equal(await p.locator('.editor .retry').count(),1)
        }
        if(n===2&&k===1){
          await p.click('.fileProgram > details:last-child summary')
          await p.click('.fileProgram > details:last-child .btn')
          assert.equal(await field.inputValue(),answer)
          await p.click('.editor + .options button')
          assert.equal(await field.inputValue(),item.code)
        }
        if(n===6&&!k)await p.fill('.batchNote textarea','Lines and reasons')
        const trace=p.locator('.programmingTrace')
        if(n===4&&k===2){
          await trace.locator('input').fill('12.50')
          assert.match(await trace.locator('.readout').textContent(),/1250/)
        }else if(await trace.count()){
          for(const b of await trace.locator('button').all()){
            await b.click()
            assert.equal(await b.getAttribute('aria-pressed'),'true')
          }
          assert(!/undefined/.test(await trace.textContent()))
        }
        if(await field.inputValue()!==answer)await field.fill(answer)
        const output=await run()
        assert.equal(await p.locator('.editor .right').count(),Number(!!item.check),lang+' '+id+' '+k+' '+output)
        if(n===6&&k){
          const accepted=()=>p.locator('.generatedFile').filter({hasText:names.accepted}).locator('pre').textContent()
          assert.equal(JSON.parse(await accepted())[3].cents,k===3?15500:15000)
          if(k===2){
            await p.selectOption('.argPicker select','1')
            assert.equal(await p.locator('.generatedFile').count(),0)
            await run()
            assert.equal(JSON.parse(await accepted())[3].cents,15500)
          }
        }
        await audit()
      }
      console.log(lang,id,'OK')
    }
    const kit={}
    for(const control of await p.locator('.batchNote .options button').all()){
      const [file,body]=await get(control)
      kit[file]=body
    }
    assert.equal(Object.keys(kit).length,6)
    assert.equal(kit[names.script],units[6][1].solution)
    assert.equal(kit[names.test],tests)
    for(const name of [names.batch,names.corrected,names.invalid])assert.equal(kit[name],files[name])
    assert.match(kit[i?'report.txt':'relato.txt'],/Lines and reasons.*Second read/s)
    checkKit(kit,names)
    await samples(p)
    await p.click('.studyTrigger')
    const study=JSON.parse((await get(p.locator('.studyExport')))[1]).study
    await p.keyboard.press('Escape')
    for(const id of ['02.02','02.03','02.04','02.05','02.06','P02'])assert.equal(study.units[id].level,3,id)
    assert.equal(study.units.P02.drafts.validator[lang],kit[names.script])
    await pick('Rui')
    assert.equal(await (await plain()).inputValue(),units[6][1].code)
    await pick('Lia')
    assert.equal(await (await plain()).inputValue(),kit[names.script])
    assert.deepEqual(errors,[])
    console.log(lang,'· Git, 20 programs, errors, undo, P02 replay, 6 files, 12 reviews, profiles, axe and 320 px OK')
    await p.close()
  }
}finally{await browser.close()}
