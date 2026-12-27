
import {createDuckDB,VoidLogger,BROWSER_RUNTIME} from './node_modules/@duckdb/duckdb-wasm/dist/duckdb-browser-blocking.mjs'
let db,a,b
async function unpack(packed){
 const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0))
 const wasm=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 return wasm
}
async function start(packed,extensions){
 const wasm=await unpack(packed)
 const local={}
 for(const [name,data] of Object.entries(extensions)){
   local[name]=URL.createObjectURL(new Blob([await unpack(data)],{type:'application/wasm'}))
 }
 const original=XMLHttpRequest.prototype.open
 XMLHttpRequest.prototype.open=function(method,path,...args){
   // As extensões assinadas vêm do pacote, inclusive quando a página abre via file://.
   const key=Object.keys(local).find(n=>String(path)==='https://extensions.duckdb.org/v1.4.3/wasm_eh/'+n+'.duckdb_extension.wasm')
   if(!key)throw Error('Use the lab import controls to load data')
   return original.call(this,method,local[key],...args)
 }
 const url=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}))
 db=await createDuckDB({mvp:{mainModule:url},eh:{mainModule:url}},new VoidLogger(),BROWSER_RUNTIME)
 await db.instantiate()
 URL.revokeObjectURL(url)
}
function fresh({setup,files,playground}){
 a?.close();b?.close()
 db.open({path:':memory:',query:{castDecimalToDouble:true,castBigIntToDouble:false}})
 a=db.connect()
 a.query("SET autoinstall_known_extensions=false; SET autoload_known_extensions=false; SET memory_limit='128MB'; SET threads=1; SET preserve_insertion_order=true;")
 if(playground)a.query("SET memory_limit='256MB';")
 register(files)
 if(setup)a.query(setup)
 b=db.connect()
}
function register(files){
 for(const [name,body] of Object.entries(files||{})){
  if(body instanceof Uint8Array)db.registerFileBuffer(name,body)
  else if(name.endsWith('.parquet'))db.registerFileBuffer(name,Uint8Array.from(atob(body),c=>c.charCodeAt(0)))
  else db.registerFileText(name,body)
 }
}
function cell(v,type){
 if(v==null)return null
 if(type.startsWith('Date')||type.startsWith('Timestamp')){
  const iso=new Date(Number(v)).toISOString()
  return type.startsWith('Date')?iso.slice(0,10):iso
 }
 if(typeof v==='number'||typeof v==='boolean')return v
 if(typeof v==='bigint' && Number.isSafeInteger(Number(v)))return Number(v)
 return String(v)
}
// O binding retorna apenas o primeiro conjunto de dados de um lote.
// Separe instruções pelos tokens do DuckDB, preservando strings e comentários.
function statements(sql){
 const {offsets,types}=db.tokenize(sql)
 const bytes=new TextEncoder().encode(sql),decoder=new TextDecoder()
 const all=[]
 let start=0,nonempty=false
 for(let i=0;i<offsets.length;i++){
  const pos=offsets[i]
  if(types[i]===5)continue
  if(bytes[pos]===59){
   if(nonempty)all.push(decoder.decode(bytes.subarray(start,pos)))
   start=pos+1
   nonempty=false
  }else nonempty=true
 }
 if(nonempty)all.push(decoder.decode(bytes.subarray(start)))
 return all
}
function script(c,sql){
 const list=statements(sql),previous=[]
 let result
 if(!list.length)throw Error('No SQL statement')
 for(const part of list){
  if(result&&result.rows.length){
   previous.push({...result,rows:result.rows.slice(0,12)})
   if(previous.length>8)previous.shift()
  }
  result=query(c,part)
 }
 return {...result,previous}
}
function query(c,sql){
 const table=c.query(sql)
 const fields=table.schema.fields,types=fields.map(f=>String(f.type))
 const cols=fields.map((_,j)=>table.getChildAt(j))
 const rows=[]
 let bytes=0
 for(let i=0;i<Math.min(table.numRows,10000);i++){
  const row=cols.map((col,j)=>cell(col.get(i),types[j]))
  bytes+=JSON.stringify(row).length
  if(bytes>2000000)break
  rows.push(row)
 }
 return {columns:fields.map(f=>f.name),types,rows,count:table.numRows}
}
self.onmessage=async({data:d})=>{
 try{
  if(d.packed){await start(d.packed,d.extensions);postMessage({kind:'ready'});return}
  if(!d.resume)fresh(d)
  else if(d.files)register(d.files)
  const result=script(d.session==='B'?b:a,d.sql)
  postMessage({kind:'result',result})
 }catch(e){postMessage({kind:'error',message:String(e.message||e).slice(0,1400)})}
}

