import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL
const errors=[]
try{
 for(let i=1;i<=12;i++){
  const id=String(i).padStart(2,'0')
  const page=await browser.newPage()
  page.on('pageerror',err=>{errors.push(err.message);console.log(id,err.stack.slice(0,360))})
  const scripts=[]
  page.on('request',req=>{if(req.resourceType()==='script')scripts.push(new URL(req.url()).pathname)})
  await page.goto(base+'#/pt/grade/'+id+'.01')
  await page.waitForSelector('main h1',{timeout:6000})
  const units=await page.evaluate(i=>{
   if(workshopTopics[i].length!==outline[i].units.length)throw Error('Search index mismatch')
   return outline[i].units.map(u=>u.id)
  },i-1)
  if(!await page.locator('main h1').count())errors.push(id+' missing lesson')
  assert.ok(!scripts.some(path=>path.includes('/runtime.js')))
  assert.ok(!scripts.some(path=>path.endsWith(i===1?'/python/runner.js':'/aulas/area1.js')))
  for(const unit of units.slice(1)){
   await page.goto(base+'#/en/grade/'+unit)
   await page.waitForFunction(unit=>document.title===findUnit(unit).en[0]+' · Open Data',unit,{timeout:4000})
   assert.equal(await page.locator('main h1').count(),1)
  }
  assert.equal(scripts.length,new Set(scripts).size)
  await page.close()
 }
 const page=await browser.newPage()
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto(base+'#/en/home')
 await page.evaluate(()=>Promise.all([loadWorkshops(11),loadWorkshops(12),loadWorkshops(7),loadWorkshops()]))
 assert.equal(await page.evaluate(()=>new Set([...document.scripts].map(s=>s.src).filter(Boolean)).size===document.querySelectorAll('script[src]').length),true)
 await page.goto(base+'#/en/lab')
 await page.waitForSelector('main h1')
 await page.close()
 assert.deepEqual(errors,[])
 console.log('12 cold starts, lesson routes, project routes and overlapping requests OK')
}finally{await browser.close()}
