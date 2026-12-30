import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {student} from './query-helpers.mjs'
import {chooseTheme} from './choose-theme.mjs'

const base=process.argv[2],browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 for(const lang of ['pt','en']){
  const {p,root,run,errors,audit}=await student(browser,base,lang)
  const content=base+'content/'+lang+'/data-engineering/2026.12/'
  const index=await (await p.request.get(content+'index.json')).json()
  let total=0
  for(const {id,area} of index.units.filter(u=>u.area>=6)){
   const parts=await (await p.request.get(content+id+'.json')).json()
   for(const b of parts.filter(b=>b.kind)){
    await p.goto(root+id+'/'+b.id)
    await p.waitForSelector('main:not([aria-busy]) [data-activity="'+b.id+'"] .cm-editor')
    await chooseTheme(p,['light','dark','pink'][total%3])
    if(!total)await audit()
    await p.click('.editorTools button')
    const field=p.locator('.codeSurface textarea')
    assert.equal(await field.inputValue(),b.starter,b.test)
    if(b.solution){
      const solution=p.locator('.queryDesk .reveal,.fileProgram .reveal').filter({has:p.locator('button.btn')}).last()
      await solution.locator('summary').click()
      await solution.locator('button.btn').click()
      assert.equal(await field.inputValue(),b.solution,b.test)
    }
    if(b.kind==='python'){
      await field.press('Control+Enter')
      await p.waitForSelector('.editor .btn:enabled',{timeout:50000})
    }else await run()
    const message=await p.innerText('.editor .response')
    assert.equal(await p.locator('.editor .right').count(),1,b.test+' '+message)
    assert.deepEqual(errors,[])
    total++
   }
   if(id.startsWith('P'))console.log(lang,area,total,'Python and SQL OK')
  }
  assert.equal(total,50)
  await p.close()
 }
}finally{await browser.close()}
