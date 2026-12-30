// Compare compressed HTTP entity bodies, excluding headers, redirects and TLS.
import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {readFileSync,statSync,mkdtempSync,rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {extname,resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const tmp=mkdtempSync(resolve(tmpdir(),'measure-'))
process.on('exit',()=>rmSync(tmp,{recursive:true,force:true}))
const root=resolve(tmp,'site')+'/'
execFileSync(process.execPath,[fileURLToPath(new URL('../courses/build.mjs',import.meta.url)),root,'--rehearsal'])
const cache=new Map()
let requests=[]
const server=createServer((req,res)=>{
 const path=resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname)
 if(!path.startsWith(root)||!statSync(path,{throwIfNoEntry:false})?.isFile()){
  res.writeHead(404);res.end();return
 }
 const mime={'.mjs':'text/javascript','.json':'application/json','.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.svg':'image/svg+xml'}[extname(path)]
 if(!cache.has(path))cache.set(path,gzipSync(readFileSync(path),{level:6}))
 const bytes=cache.get(path)
 requests.push([path.slice(root.length),bytes.length])
 res.writeHead(200,{'Content-Encoding':'gzip','Content-Type':mime||'application/octet-stream',
  'Content-Length':bytes.length,'Cache-Control':'public, max-age=600'})
 res.end(bytes)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM})
try{
 const base='http://127.0.0.1:'+server.address().port+'/index.html#/pt/'
 for(const [name,route] of Object.entries({home:'home',search:'home',learning:'learning',lesson:'data-engineering/2026.12/01.01',python:'data-engineering/2026.12/02.01',sql:'data-engineering/2026.12/03.01'})){
  const context=await browser.newContext()
  const results=[]
  for(const run of [0,1]){
   requests=[]
   const page=await context.newPage()
   await page.goto(base+route)
   await page.waitForSelector('main h1')
   if(name==='search'){
    await page.click('header .lookup')
    await page.fill('dialog input','03.01')
    await page.waitForSelector('dialog a[href*="03.01"]')
   }
   if(['python','sql'].includes(name))await page.evaluate(async engine=>{
    const {prepare}=await import('./framework/components/scripts.mjs')
    await prepare(engine+'/runner.js')
   },name)
   if(name==='python')assert.ok(await page.evaluate(async()=>new Promise(resolve=>{
    PythonRunner.launch({source:'print(3)',args:[],files:{}},m=>{if(m.kind!=='ready')resolve(m.result?.out?.trim()==='3')})
   })))
   if(name==='sql')assert.ok(await page.evaluate(async()=>!!(await SqlEngine.run({sql:'SELECT 3',setup:'',files:{}})).result))
   await page.waitForLoadState('networkidle')
   const engines=requests.filter(([key])=>key.endsWith('/runtime.js')).map(([key])=>key)
   assert.deepEqual(engines,!run&&['python','sql'].includes(name)?[name+'/runtime.js']:[])
   results.push({requests:requests.length,bytes:requests.reduce((total,[,n])=>total+n,0)})
   await page.close()
  }
  console.log(name,JSON.stringify(results))
  await context.close()
 }
}finally{await browser.close();server.close()}
