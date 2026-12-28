import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
const source=path=>readFileSync(new URL('../../docs/field/porto/'+path,import.meta.url))
try{
 const page=await browser.newPage({viewport:{width:1220,height:920},reducedMotion:'reduce'})
 const errors=[],remote=[]
 page.setDefaultTimeout(8500)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('request',req=>{
  if(req.method()!=='GET'||new URL(req.url()).origin!==new URL(base).origin)remote.push(req.method())
 })
 for(const lang of ['pt','en']){
  await page.goto(base+'#/'+lang+'/grade/P07')
  if(lang==='pt')await page.evaluate(readFileSync(new URL('node_modules/axe-core/axe.min.js',import.meta.url),'utf8'))
  const lab=page.locator('.portoLab')
  await lab.locator('summary').click()
  const tabs=lab.locator('.portoSteps button'), sheet=lab.locator('.portoSheet')
  for(const [name,count,amount] of [['example',4,24],['mismatch',3,18]]){
   await lab.locator('[data-porto-demo='+name+']').click()
   await tabs.nth(count-1).waitFor()
   assert.equal(await tabs.count(),count)
   for(let i=0;i<count;i++){
    await tabs.nth(i).click()
    assert.equal(await tabs.nth(i).getAttribute('aria-pressed'),'true')
   }
   const choices=sheet.locator('.odChoices button')
   await choices.nth(name==='example'?1:0).click()
   assert.match(await sheet.locator('[role=status]').innerText(),/A7/)
   await choices.nth(name==='example'?0:1).click()
   const text=await sheet.locator('[role=status]').innerText()
   assert.match(text,/Isso mesmo|Correct/)
   assert.ok(text.includes(String(amount))&&text.includes('R$')===(lang==='pt'))
  }
  const captured=JSON.parse(source('incident.json'))
  await lab.locator('[data-porto-demo=incident]').click()
  const incident=lab.locator('.portoIncident'),answers=incident.locator('.odChoices')
  await incident.waitFor()
  assert.equal(await incident.locator('.portoReads b').count(),captured.silver.recovery.events_read)
  await answers.first().getByText('6',{exact:true}).click()
  assert.equal(await answers.count(),1)
  await answers.first().getByText(String(captured.silver.recovery.events_read-6),{exact:true}).click()
  assert.equal(await answers.count(),2)
  assert.match(await incident.innerText(),/HTTP 412/)
  await answers.last().locator('button').first().click()
  assert.match(await incident.locator('[role=status]').last().innerText(),/412/)
  await answers.last().locator('button').last().click()
  assert.ok((await incident.locator('[role=status]').last().innerText()).includes(' '+captured.release.race.winner+' '))
  for(const [theme,width] of [['light',1200],['pink',375],['dark',320]]){
   await page.evaluate(theme=>appearance.choose(theme),theme)
   await page.setViewportSize({width,height:900})
   assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1))
   const issues=await page.evaluate(async()=> (await axe.run('.portoLab',{runOnly:{type:'rule',values:['color-contrast','button-name','label','aria-valid-attr-value']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
   assert.deepEqual(issues,[])
   if(process.env.PORTO_SCREEN&&lang==='pt')await lab.screenshot({path:'/tmp/porto-'+theme+'.png'})
  }
  const upload=buffer=>lab.locator('input').setInputFiles({name:'run.json',mimeType:'application/json',buffer})
  for(const [name,n,correct] of [['continuous',3,1],['identity',4,0]]){
   await lab.locator('[data-porto-demo='+name+']').click()
   const rows=sheet.locator('.portoLedger button')
   await rows.nth(n-1).waitFor()
   assert.equal(await rows.count(),n)
   for(let i=0;i<n;i++){
    await rows.nth(i).click()
    assert.equal(await rows.nth(i).getAttribute('aria-pressed'),'true')
    const note=await sheet.locator('[aria-live]').innerText()
    if(name==='continuous'){
     assert.ok(note.includes(['0 → 4','4 → 4','2 → 4'][i]))
     assert.equal(note.includes('R$'),i===2&&lang==='pt')
    }else assert.ok((await rows.nth(i).innerText()).includes([200,403,403,401][i]))
   }
   const choices=sheet.locator('.odChoices button')
   await choices.nth(1-correct).click()
   assert.doesNotMatch(await sheet.locator('[role=status]').innerText(),/Isso mesmo|Correct/)
   await choices.nth(correct).click()
   const answer=await sheet.locator('[role=status]').innerText()
   assert.match(answer,/Isso mesmo|Correct/)
   if(name==='continuous')assert.match(answer,lang==='pt'?/R\$\s*21,50/:/\$21\.50/)
   else assert.match(answer,/401/)
   if(name==='continuous')assert.match(answer,lang==='pt'?/em espera/:/Hold the release/)
   for(const [theme,width] of [['light',1200],['pink',375],['dark',320]]){
    await page.evaluate(theme=>appearance.choose(theme),theme)
    await page.setViewportSize({width,height:900})
    assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1))
    const issues=await page.evaluate(async()=>(await axe.run('.portoLab',{runOnly:{type:'rule',values:['color-contrast','button-name','aria-valid-attr-value']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
    assert.deepEqual(issues,[])
    if(process.env.PORTO_SCREEN&&lang==='pt')await lab.screenshot({path:'/tmp/porto-'+name+'-'+theme+'.png'})
   }
   await upload(source(name+'.json'))
   await rows.nth(n-1).waitFor()
   const wrong=JSON.parse(source(name+'.json'))
   if(name==='identity')wrong.kubernetes.access.reader_list=200
   else wrong.airflow.cycles[1].next[1]=4
   await upload(Buffer.from(JSON.stringify(wrong)))
   await lab.locator('[role=status]').filter({hasText:/64 KiB/}).waitFor()
   assert.equal(await rows.count(),0)
  }
  await lab.locator('[data-porto-demo=recovery]').click()
  const resume=lab.locator('.portoResume'),actions=resume.locator('.odChoices')
  await resume.waitFor()
  assert.deepEqual(await resume.locator('.portoGap td').allTextContents(),['4','2','4','4'])
  for(const i of [0,2]){
   await actions.first().locator('button').nth(i).click()
   assert.equal(await actions.count(),1)
  }
  await actions.first().locator('button').nth(1).click()
  assert.equal(await actions.count(),2)
  const values=await resume.locator('.portoCompare td').allTextContents()
  assert.equal(values[4],values[5])
  assert.notEqual(values[0],values[1])
  assert.equal(values[4].includes('R$'),lang==='pt')
  for(const i of [0,2]){
   await actions.last().locator('button').nth(i).click()
   assert.equal(await resume.locator('.portoProof').count(),0)
  }
  await actions.last().locator('button').nth(1).click()
  assert.match(await resume.innerText(),/P1 2 → 4/)
  assert.match(await resume.innerText(),/em espera|Hold the release/)
  for(const [theme,width] of [['light',1200],['pink',375],['dark',320]]){
   await page.evaluate(theme=>appearance.choose(theme),theme)
   await page.setViewportSize({width,height:900})
   assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1))
   const issues=await page.evaluate(async()=>(await axe.run('.portoLab',{runOnly:{type:'rule',values:['color-contrast','button-name','aria-valid-attr-value']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
   assert.deepEqual(issues,[])
   if(process.env.PORTO_SCREEN&&lang==='pt')await lab.screenshot({path:'/tmp/porto-resume-'+theme+'.png'})
  }
  await actions.first().locator('button').first().click()
  assert.equal(await resume.locator('.portoProof').count(),0)
  for(const patch of [{writes:[1,1]},{kafka_after:[4,2]},{etag_preserved:false},{replayed:7},{control:{A7:1200,B8:950}}]){
   await upload(source('recovery.json'))
   await resume.waitFor()
   const invalid=JSON.parse(source('recovery.json'))
   Object.assign(invalid.airflow.recovery,patch)
   await upload(Buffer.from(JSON.stringify(invalid)))
   await lab.locator('[role=status]').filter({hasText:/64 KiB/}).waitFor()
   assert.equal(await resume.count(),0)
  }
  // A second valid ordering exercises both partitions and the other winner.
  const alternate=JSON.parse(source('incident.json'))
  const x=alternate.silver.recovery,y=alternate.release.race
  x.partition=1-x.partition
  x.reads.reverse()
  x.events_read=x.partition===0?10:8
  y.winner=y.winner==='A'?'B':'A'
  y.status={A:y.status.B,B:y.status.A}
  await upload(Buffer.from(JSON.stringify(alternate)))
  await incident.waitFor()
  assert.equal(await incident.locator('.portoReads b').count(),x.events_read)
  assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  const raw=source('example.json')
  await upload(raw)
  await tabs.nth(3).waitFor()
  const invalid=JSON.parse(raw)
  invalid.verify.kubernetes.sha256='a'.repeat(64)
  const stale=structuredClone(alternate)
  stale.release.race.status={A:200,B:200}
  alternate.silver.recovery.events_read=6
  for(const buffer of [Buffer.from(JSON.stringify(stale)),Buffer.from(JSON.stringify(alternate)),Buffer.from(JSON.stringify(invalid)),Buffer.from('null'),Buffer.alloc(65537)]){
   await upload(buffer)
   await lab.locator('[role=status]').filter({hasText:/64 KiB/}).waitFor()
   assert.equal(await tabs.count(),0)
  }
  if(process.env.PORTO_SCREEN){
   for(const [mode,n] of [['data',3],['kube',1]]){
    await upload(readFileSync('.venv/porto/evidence-'+mode+'.json'))
    await tabs.nth(n-1).waitFor()
    assert.equal(await tabs.count(),n)
   }
  }
  const [download]=await Promise.all([page.waitForEvent('download'),lab.locator('[data-porto-download]').click()])
  const parts=[]
  for await(const chunk of await download.createReadStream())parts.push(chunk)
  const zip=Buffer.concat(parts)
  for(const path of ['lab.py','sandbox.py','stages.py','flow.py','transform.py','requirements.lock','requirements.in','artifacts.json','kube.py','guest.sh','job.yaml','example.json','mismatch.json','incident.json','identity.py','issuer.py','access.yaml','identity.json','cycle.py','corrections.csv','continuous.json','recovery.py','recovery.json',lang.toUpperCase()+'.md','../LICENSE','../bank.csv','../trips.csv']){
   assert.ok(zip.includes(source(path)),path)
  }
  if(process.env.PORTO_SCREEN)await download.saveAs('/tmp/porto-'+lang+'.zip')
  for(const id of ['P05','P06','P09','P10','P11','P12']){
   await page.goto(base+'#/'+lang+'/grade/'+id)
   await lab.locator('summary').waitFor()
  }
 }
 assert.deepEqual(errors,[])
 assert.deepEqual(remote,[])
 console.log('Porto · PT/EN, six recorded runs, local imports, responsive themes and ZIP OK')
}finally{await browser.close()}
