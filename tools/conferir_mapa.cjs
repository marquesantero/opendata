// Execute com Node.js a partir de qualquer pasta. O teste não depende de bibliotecas externas.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const read = name => fs.readFileSync(path.resolve(__dirname, '../docs', name), 'utf8')
const script=read('portal.js')
const source=['mapa.js','curriculo.js','modulos.js'].map(read).join('\n')+'\n'+script.slice(0,script.indexOf('function render()'))
const ctx=vm.createContext({document:{querySelector:()=>null},location:{hash:''}})
const run=x=>vm.runInContext(x,ctx)
run(source)
const [areas,paths,questions,ebooks]=run('[fields,tracks,tasks,modulesByCourse]')
const seen=new Set()
for(const [key,,,,,,,required] of areas){
 assert(!seen.has(key),key)
 required.forEach(dep=>assert(seen.has(dep),key+' → '+dep))
 seen.add(key)
}
let first
for(const lang of [0,1]){
 const items=run('lang='+lang+';catalog()')
 const keys=Object.keys(items).sort()
 if(lang===0)first=keys
 else assert.deepEqual(keys,first)
 const exists=x=>assert(Object.hasOwn(items,x),x)
 for(const k of keys){
  const item=items[k]
  assert(item.title&&item.summary,k)
  const chain=new Set([k])
  for(let parent=item.parent;parent;parent=items[parent].parent){
   exists(parent)
   assert(!chain.has(parent),'Ciclo no catálogo em '+k+' → '+parent)
   chain.add(parent)
  }
  item.related.forEach(exists)
 }
 for(const a of areas)a[8].forEach(exists)
 for(const [k,d] of Object.entries(paths)){
  exists(k)
  assert(d[6].length>=2)
  d[6].forEach(exists)
  assert(d[6].some(x=>items[x].parent==='lab'))
 }
 for(const [k,d] of Object.entries(questions)){
  assert([0,1].includes(d[8])&&d[6+lang].length===2&&d[9+lang].length===2,k)
  exists(d[11])
 }
 for(const [k,d] of Object.entries(ebooks)){
  exists(k)
  d.modules.forEach(([i,a,b,tag],n)=>{assert(Number(i)===n&&a&&b);exists(tag)})
 }
 const reachable=new Set(run('topKeys'))
 for(const x of reachable)for(const y of items[x].related)reachable.add(y)
 assert.deepEqual([...reachable].sort(),keys)
 console.log(lang?'EN':'PT',keys.length+1,'páginas, incluindo o início.',seen.size,'áreas, sem pré-requisitos circulares ou destinos ausentes.')
}
