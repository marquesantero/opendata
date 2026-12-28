import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
const raw=readFileSync(new URL('../../docs/field/cluster/example.json',import.meta.url))
try{
 const page=await browser.newPage({viewport:{width:1220,height:920},reducedMotion:'reduce'})
 const errors=[],remote=[]
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{
  if(req.method()!=='GET'||new URL(req.url()).origin!==new URL(base).origin)remote.push(req.method())
 })
 for(const lang of ['pt','en']){
  await page.goto(base+'#/'+lang+'/grade/P07')
  if(lang==='pt')await page.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  const lab=page.locator('.giroCluster')
  await lab.locator('summary').click()
  await lab.locator('[data-demo]').click()
  const tabs=lab.locator('.runTabs button')
  await tabs.nth(4).waitFor()
  const log=lab.locator('.runLog')
  const choose=lab.locator('input')
  for(const i of [0,1,2,3,4]){
   await tabs.nth(i).click()
   const text=await log.innerText()
   assert.match(text,lang==='pt'?/R\$\s*24/:/\$\s*24/)
   if(lang==='en')assert.ok(!text.includes('R$'))
   assert.equal(await log.locator('.again').count(),i===1?1:0)
   if(i>2)assert.match(text,/18/)
   const correct=[0,1,0,1,0][i]
   await log.locator('button').nth(1-correct).click()
   assert.match(await log.locator('[role=status]').innerText(),/detalhe|closer/)
   await log.locator('button').nth(correct).click()
   assert.match(await log.locator('[role=status]').innerText(),/Isso mesmo|right/)
  }
  await tabs.nth(1).click()
  for(const [theme,width] of [['light',1200],['pink',375],['dark',320]]){
   await page.evaluate(theme=>appearance.choose(theme),theme)
   await page.setViewportSize({width,height:900})
   assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1))
   const issues=await page.evaluate(async()=> (await axe.run('.giroCluster',{runOnly:{type:'rule',values:['color-contrast','button-name','label']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
   assert.deepEqual(issues,[])
   if(process.env.GIRO_SCREEN&&lang==='pt')await lab.screenshot({path:'/tmp/giro-'+theme+'.png'})
  }
  const upload=buffer=>choose.setInputFiles({name:'run.json',mimeType:'application/json',buffer})
  await upload(raw)
  await lab.locator(':scope > [role=status]').filter({hasText:/apenas|only/}).waitFor()
  const before=remote.length
  const bad=JSON.parse(raw)
  bad.runs[0].cluster.leader='<i data-giro-invalid>unexpected</i>'
  for(const data of [Buffer.from(JSON.stringify(bad)),Buffer.from('null'),Buffer.alloc(65537)]){
   await upload(data)
   await lab.locator(':scope > [role=status]').filter({hasText:/64 KiB/}).waitFor()
   assert.equal(await page.locator('[data-giro-invalid]').count(),0)
   assert.equal(await tabs.count(),0)
  }
  assert.equal(remote.length,before)
  const [download]=await Promise.all([page.waitForEvent('download'),lab.locator('[data-giro-kit]').click()])
  const parts=[]
  for await(const chunk of await download.createReadStream())parts.push(chunk)
  const zip=Buffer.concat(parts)
  for(const path of ['lab.py','sandbox.py','worker.py','pipeline.py','requirements.lock','requirements.in','access.sql']){
   assert.ok(zip.includes(readFileSync(new URL('../../docs/field/cluster/'+path,import.meta.url))),path)
  }
  if(process.env.GIRO_SCREEN)await download.saveAs('/tmp/oda-giro-'+lang+'.zip')
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(remote,[])
 console.log('Giro · 5 scenarios, 2 languages, 3 themes, report validation and downloaded kit OK')
}finally{await browser.close()}
