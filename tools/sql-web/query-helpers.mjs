import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const axe=readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8')
export async function get(control){
  const [file]=await Promise.all([control.page().waitForEvent('download'),control.click()])
  return [file.suggestedFilename(),readFileSync(await file.path())]
}
export async function student(browser,base,lang){
  const p=await browser.newPage({viewport:{width:320,height:860},reducedMotion:'reduce'})
  p.setDefaultTimeout(10500)
  const errors=[]
  await p.addInitScript({content:axe})
  p.on('pageerror',e=>errors.push(e.stack))
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(/^https?:/.test(url)&&(!url.startsWith(base)||url.includes('/workshops/'))){
      errors.push(url)
      return r.abort()
    }
    return r.continue()
  })
  const plain=async()=>{
    await p.click('.queryDesk .editorTools button')
    return p.locator('.codeSurface textarea')
  }
  const run=async(shortcut=false)=>{
    if(shortcut)await p.locator('.codeSurface textarea').press('Control+Enter')
    else await p.click('[data-sql=run]')
    await p.waitForFunction(()=>!['Parar','Stop'].includes(document.querySelector('[data-sql=run]')?.textContent),null,{timeout:57000})
    assert.deepEqual(errors,[])
    return p.textContent('.editor > .response')
  }
  async function audit(){
    assert.deepEqual(errors,[])
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
    const bad=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}))
      .violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]))
    assert.deepEqual(bad,[],p.url()+' '+JSON.stringify(bad))
  }
  const rows=()=>p.locator('.queryResult').first().locator('.queryTable').first().locator('tbody tr').evaluateAll(nodes=>nodes.map(row=>[...row.cells].map(c=>c.textContent)))
  const pick=async name=>{
    await p.click('.studyTrigger')
    await p.click('[data-person='+name+']')
    await p.waitForSelector('.studyTrigger:text("'+name+'")')
  }
  return {p,run,plain,rows,pick,audit,errors,root:base+'?etapa=12#/'+lang+'/data-engineering/2026.12/'}
}
