// Verify the exact payloads the course compiler fingerprints for the browser.
const fs=require('node:fs'),crypto=require('node:crypto')
process.chdir(__dirname+'/../docs')
const hashes={}
for(const lang of ['python','sql']){
 const bytes=fs.readFileSync(lang+'/runtime.js')
 const name=lang==='python'?'FarolRuntime':'SqlRuntime'
 const payload=bytes.toString().split('\n').at(1)
 if(!payload.startsWith('window.'+name+'=')||!JSON.parse(payload.slice(payload.indexOf('=')+1,-1)).worker)throw Error(lang)
 hashes[lang]=crypto.createHash('sha256').update(bytes).digest('hex')
}
console.log('Runtime SHA-256',hashes)
