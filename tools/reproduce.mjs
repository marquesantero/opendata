// Compare JS verbatim and WASM after transport decompression. Node distributions
// may use different zlib implementations even for the exact same Node version.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, sep} from 'node:path'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const hash=data=>createHash('sha256').update(data).digest('hex')
const tmp=mkdtempSync(join(tmpdir(),'open-data-build-'))+sep
function unpack(text){
 const prefix='// DuckDB-Wasm · see NOTICE.txt\nwindow.SqlRuntime='
 assert.ok(text.startsWith(prefix)&&text.endsWith(';\n'),'Unexpected wrapper')
 const json=text.slice(prefix.length,-2)
 const runtime=JSON.parse(json)
 assert.ok(JSON.stringify(runtime)===json,'Non-canonical runtime')
 const bytes=x=>hash(gunzipSync(Buffer.from(x,'base64')))
 runtime.packed=bytes(runtime.packed)
 for(const key of Object.keys(runtime.extensions))runtime.extensions[key]=bytes(runtime.extensions[key])
 return hash(JSON.stringify(runtime))
}
try{
 for(const lang of ['python','sql']){
  execFileSync(process.execPath,['tools/'+lang+'-web/build.mjs'],{env:{...process.env,RUNTIME_DEST:tmp},stdio:'inherit'})
  for(const file of ['runtime.js','editor.js','NOTICE.txt']){
   const digest=lang==='sql'&&file==='runtime.js'?unpack:hash
   const path='docs/'+lang+'/'+file
   assert.equal(digest(readFileSync(path,'utf8')),digest(readFileSync(tmp+file,'utf8')),path)
   console.log(path,'OK')
  }
 }
}finally{rmSync(tmp,{recursive:true,force:true})}
