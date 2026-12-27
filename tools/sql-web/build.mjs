import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dest=process.env.RUNTIME_DEST||'../../docs/sql/',lib='node_modules/@duckdb/duckdb-wasm/'
const text=p=>read(p,'utf8')
const bundle=entry=>build({absWorkingDir:process.cwd(),entryPoints:[entry],bundle:true,format:'iife',minify:true,metafile:true,write:false,logOverride:{'empty-import-meta':'silent'}})
const worker=await bundle('worker.mjs')
const editor=await bundle('editor.mjs')
write(dest+'editor.js',editor.outputFiles[0].text)
const runtime={worker:worker.outputFiles[0].text,packed:gzipSync(read(lib+'dist/duckdb-eh.wasm'),{level:9}).toString('base64')}
runtime.extensions=Object.fromEntries(['parquet','json'].map(name=>[name,gzipSync(read('extensions/'+name+'.wasm')).toString('base64')]))
write(dest+'runtime.js' ,'// DuckDB-Wasm · see NOTICE.txt\nwindow.SqlRuntime='+JSON.stringify(runtime)+';\n')
const notices=new Set()
for(const input of [...Object.keys(worker.metafile.inputs),...Object.keys(editor.metafile.inputs)]){
 let dir=resolve(input,'..')
 while(!existsSync(dir+'/package.json')&&dir!='/')dir=resolve(dir,'..')
 if(!dir.includes('node_modules'))continue
 const spec=JSON.parse(text(dir+'/package.json'))
 if(spec.name==='@duckdb/duckdb-wasm')continue
 const file=['LICENSE','LICENSE.md','LICENSE.txt','LICENSE-MIT','License.md'].find(x=>existsSync(dir+'/'+x))
 if(!file){console.warn('License?',dir);continue}
 notices.add(spec.name+' '+spec.version+'\n'+text(dir+'/'+file))
}
write(dest+'NOTICE.txt',['DuckDB-Wasm '+JSON.parse(text(lib+'package.json')).version,text('duckdb-wasm-LICENSE.txt'),'DuckDB',text('duckdb-LICENSE.txt'),text('node_modules/apache-arrow/NOTICE.txt'),...notices].join('\n\n'))

