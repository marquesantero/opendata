// npm ci && node build.mjs (na pasta tools/python-web)
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const dest=process.env.RUNTIME_DEST||'../../docs/python/'
const lib='node_modules/pyodide/'
const text=p=>read(p,'utf8')
const runtime={worker:text('worker.mjs'),loader:text(lib+'pyodide.mjs'),asm:text(lib+'pyodide.asm.mjs'),wasm:read(lib+'pyodide.asm.wasm','base64'),stdlib:read(lib+'python_stdlib.zip','base64'),lock:JSON.parse(text(lib+'pyodide-lock.json'))}
write(dest+'runtime.js','// Pyodide · MPL-2.0 · see NOTICE.txt\nwindow.FarolRuntime='+JSON.stringify(runtime)+';\n')
const bundle=await build({absWorkingDir:process.cwd(),entryPoints:['editor.mjs'],bundle:true,outfile:dest+'editor.js',minify:true,metafile:true})
const notices=new Set()
for(const input of Object.keys(bundle.metafile.inputs)){
 let dir=resolve(input,'..')
 while(!existsSync(dir+'/package.json')&&dir!='/')dir=resolve(dir,'..')
 if(!dir.includes('node_modules'))continue
 const spec=JSON.parse(text(dir+'/package.json'))
 const file=['LICENSE','LICENSE.md','LICENSE.txt'].find(x=>existsSync(dir+'/'+x))
 if(!file)throw Error(dir)
 notices.add(spec.name+' '+spec.version+'\n'+text(dir+'/'+file))
}
write(dest+'NOTICE.txt',['Pyodide 314.0.8 (MPL-2.0) https://github.com/pyodide/pyodide/tree/314.0.8\nhttps://www.npmjs.com/package/pyodide/v/314.0.8',text('licenses/pyodide.txt'),'CPython '+runtime.lock.info.python,text('licenses/cpython.txt'),...notices].join('\n\n'))

