import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'

const base=process.argv[2]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 for(const lang of ['pt','en']){
  const page=await browser.newPage({viewport:{width:320,height:850},reducedMotion:'reduce'})
  page.setDefaultTimeout(8500)
  const errors=[],unwanted=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url())
   if(url.origin!==new URL(base).origin||req.method()!=='GET'||/runtime\.js|\.lock$|\.wasm$/.test(url.pathname)){
    unwanted.push(url.pathname)
    return route.abort()
   }
   return route.continue()
  })
  const lab=page.locator('.labAccess')
  const pick=i=>lab.locator('[data-mode="'+i+'"]').click()
  const width=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const audit=async()=>{
   const issues=await lab.evaluate(async el=>(await axe.run(el,{
    runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
   })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
   assert.deepEqual(issues,[])
   await width()
  }
  await page.goto(base+'#/'+lang+'/data-engineering/2026.12/P08/labs')
  await lab.waitFor()
  assert.equal(await lab.count(),1)
  await page.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  await page.route('**/field/bank.csv',route=>route.abort(),{times:1})
  await lab.locator('[data-light-start]').click()
  await lab.locator('.lightPlay [role=status]').filter({hasText:/conexão|connection/}).waitFor()
  await lab.locator('[data-light-start]').click()
  const play=lab.locator('.lightPlay'),next=play.locator('[data-next]')
  for(const answer of [1,0,2,2]){
   const options=play.locator('[data-answer]')
   await options.nth((answer+1)%3).click()
   assert.ok(await next.isHidden())
   assert.match(await play.innerText(),/Tente de novo|Try again/)
   await options.nth(answer).click()
   assert.match(await play.innerText(),/Isso mesmo|Correct/)
   assert.match(await play.innerText(),lang==='pt'?/R\$ 24,00|R\$ 21,50/:/\$24\.00|\$21\.50/)
   if(lang==='en')assert.doesNotMatch(await play.innerText(),/R\$|Viagem|Versão/)
   await width()
   await next.click()
  }
  assert.match(await play.innerText(),/1 \/ 4/)
  for(const theme of ['light','dark','pink']){
   await page.evaluate(t=>appearance.choose(t),theme)
   for(const n of [0,1,2]){
    await pick(n)
    await audit()
   }
  }
  await pick(1)
  const [kit]=await Promise.all([page.waitForEvent('download'),lab.locator('[data-light-zip]').click()])
  assert.equal(kit.suggestedFilename(),'Giro-Porto-'+lang.toUpperCase()+'.zip')
  execFileSync('python3',[fileURLToPath(new URL('../check_light.py',import.meta.url)),
   '--lang',lang.toUpperCase(),'--zip',await kit.path()])
  if(process.env.LIGHT_OUTPUT)await kit.saveAs(process.env.LIGHT_OUTPUT+'/'+kit.suggestedFilename())
  await page.setViewportSize({width:1080,height:900})
  await pick(2)
  await lab.locator('[data-path="2"] a').click()
  await page.waitForSelector('main:not([aria-busy]) a[aria-current][href$="/P07"]',{state:'attached'})
  await page.waitForFunction(()=>document.querySelector('.labAccess')?.getBoundingClientRect().top<150)
  assert.ok(await lab.locator('[data-path="2"]').isVisible())
  await page.goto(base+'#/'+lang+'/data-engineering/2026.12/P07/labs')
  await lab.locator('[data-light-start]').waitFor()
  for(const key of ['P05','P06','P08','P09','P10','P11','P12','P07']){
   await page.goto(base+'#/'+lang+'/data-engineering/2026.12/'+key)
   await page.waitForSelector('main:not([aria-busy]) a[aria-current][href$="/'+key+'"]',{state:'attached'})
   await lab.waitFor()
   assert.equal(await lab.count(),1)
   if(Number(key.slice(1))>=7){
    const hint=page.locator('.lesson .kitInfo').first()
    assert.match(await hint.textContent(),/Python 3\.\d+\+.*16 KiB/)
   }
   assert.ok(await lab.evaluate(el=>el.closest('.lesson')!==null))
   await width()
  }
  await lab.locator('[data-light-open=giro]').click()
  await page.waitForSelector('.giroCluster .runTabs button:nth-child(2)[aria-pressed=true]')
  await lab.locator('[data-light-open=porto]').click()
  await page.waitForSelector('.portoResume')
  await pick(2)
  for(const [name,target] of [['field','.field [data-pack]'],['kit','.portoLab [data-porto-download]']]){
   await lab.locator('[data-light-open='+name+']').click()
   assert.ok(await page.locator(target).isVisible())
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(unwanted,[])
  await page.close()
 }
 console.log('Lightweight labs · PT/EN · 4 steps · 8 projects · 3 themes · offline Python ZIP · no runtime download OK')
}finally{await browser.close()}
