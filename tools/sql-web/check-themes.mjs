import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const url=process.env.PORTAL||'http://127.0.0.1:18746/navegacao.html'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try {
 const context=await browser.newContext({colorScheme:'dark',reducedMotion:'reduce',viewport:{width:1440,height:1020}})
 const p=await context.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const menu=p.locator('.themeSwitch summary')
 const select=async theme=>{
  await menu.click()
  await p.locator('[data-choice-theme="'+theme+'"]').click()
  assert.equal(await p.getAttribute('html','data-theme'),theme)
  assert.equal(await p.locator('.themeSwitch[open]').count(),0)
 }
 const checkPopup=async()=>{
  const result=await p.locator('.themeChoices').evaluate(list=>{
   const box=list.getBoundingClientRect()
   const trigger=list.previousElementSibling.getBoundingClientRect()
   return {
    fits:box.x>=0&&box.right<=innerWidth&&box.bottom<=innerHeight&&box.top>trigger.bottom,
    onTop:[...list.querySelectorAll('button')].every(b=>{
     const r=b.getBoundingClientRect()
     return r.width>=160&&r.height>=44&&[.15,.5,.9].every(x=>
      b.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height/2)))
    })
   }
  })
  assert.deepEqual(result,{fits:true,onTop:true})
 }
 const shot=async name=>{
  if(process.env.SHOTS)await p.screenshot({animations:'disabled',path:process.env.SHOTS+'/theme-'+name+'.png'})
 }
 await p.goto(url+'#/pt/home')
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.getAttribute('html','data-theme'),'dark')
 await shot('dark')
 await p.emulateMedia({colorScheme:'light'})
 await p.waitForSelector('html[data-theme=light]')
 await menu.focus()
 await p.keyboard.press('Enter')
 await p.keyboard.press('Tab')
 await p.keyboard.press('Escape')
 assert.equal(await menu.evaluate(el=>el===document.activeElement),true)
 await menu.click()
 await checkPopup()
 await shot('picker')
 await p.click('.profileToggle')
 await p.waitForSelector('#profilePanel:visible',{timeout:3000})
 assert.equal(await p.locator('.themeSwitch[open]').count(),0)
 await p.click('.profileToggle')
 await menu.click()
 await p.click('h1')
 assert.equal(await p.locator('.themeSwitch[open]').count(),0)
 await select('pink')
 await p.reload()
 assert.equal(await p.getAttribute('html','data-theme'),'pink')
 await shot('pink')
 await p.locator('[data-lang=en]').click()
 await p.waitForSelector('html[lang=en-US]')
 assert.match(await menu.getAttribute('aria-label'),/Pink/)
 await p.goto(url+'#/en/grade/03.01')
 const editor=p.locator('.cm-content').first()
 await editor.click()
 await p.keyboard.press('Control+End')
 await p.keyboard.insertText(' -- keep this')
 await p.locator('[data-sql=run]').click()
 await select('dark')
 await p.waitForSelector('.pyResult table',{timeout:45000})
 await select('pink')
 assert.match(await editor.innerText(),/keep this/)
 await p.evaluate(()=>scrollTo(0,0))
 await shot('sql')
 const other=await context.newPage()
 await other.goto(url+'#/pt/home')
 await p.bringToFront()
 await p.goto(url+'#/pt/home')
 for(const width of [320,375,540,870,1001,1140,1280]){
  await p.setViewportSize({width,height:860})
  for(const theme of ['light','dark','pink']){
   await select(theme)
   await other.waitForSelector('html[data-theme='+theme+']',{state:'attached',timeout:4000})
   await menu.click()
   await checkPopup()
   if(width===320&&theme==='pink')await shot('mobile-picker')
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+theme)
   await p.keyboard.press('Escape')
  }
 }
 assert.deepEqual(errors,[])
 console.log('PT/EN · 3 themes · keyboard, storage, SQL and 7 widths OK')
}finally{await browser.close()}
