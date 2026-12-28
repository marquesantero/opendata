// Tiny inert fixtures exercise the same parser, Web Locks and Cache Storage as a real interpreter.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
const base=process.env.PORTAL||'http://127.0.0.1:18768/navegacao.html'
const fixture='// public fixture\nwindow.SqlRuntime={"worker":"fixture"};\n'
const hash=createHash('sha256').update(fixture).digest('hex')
try{
 const context=await browser.newContext()
 let requests=0,cacheControl='public',body=fixture
 await context.route('**/sql/runtime.js*',async route=>{
  assert.equal(new URL(route.request().url()).searchParams.get('v'),hash)
  requests++
  await route.fulfill({body,headers:{'Cache-Control':cacheControl}})
 })
 async function open(){
  const page=await context.newPage()
  await page.goto(base+'#/pt/grade/03.01')
  await page.waitForSelector('.sqlCourse')
  await page.evaluate(hash=>{runtimeHashes.sql=hash},hash)
  return page
 }
 const [a,b]=await Promise.all([open(),open()])
 assert.equal(requests,0)
 const read=page=>page.evaluate(async()=>{
  await RuntimeCache.load('sql')
  return window.SqlRuntime.worker
 })
 assert.deepEqual(await Promise.all([read(a),read(b)]),['fixture','fixture'])
 assert.equal(requests,1)
 await a.evaluate(async()=>{
  const keys=await caches.keys()
  if(keys.length!==1||!keys[0].endsWith('/sql/runtime.js'))throw Error('scope')
  const cache=await caches.open(keys[0])
  const [req]=await cache.keys()
  await cache.put(req,new Response('window.SqlRuntime={"worker":"corrupt"};'))
 })
 assert.equal(await read(b),'fixture')
 assert.equal(requests,2)
 await b.evaluate(async()=>{for(const k of await caches.keys())await caches.delete(k)})
 body='window.SqlRuntime={"worker":"unverified"};'
 await assert.rejects(read(a),/runtime integrity/)
 body=fixture
 cacheControl='no-store'
 assert.equal(await read(a),'fixture')
 assert.equal(await read(b),'fixture')
 assert.equal(requests,5)
 cacheControl='public'
 await a.evaluate(()=>Object.defineProperty(window,'caches',{get(){throw Error('blocked')}}))
 assert.equal(await read(a),'fixture')
 assert.equal(requests,6)
 await b.evaluate(()=>{Cache.prototype.put=async()=>{throw Error('quota')}})
 assert.equal(await read(b),'fixture')
 assert.equal(requests,7)
 console.log('Runtime cache OK · parallel tabs, corrupted entry, integrity rejection, no-store, blocked and full storage')
}finally{await browser.close()}
