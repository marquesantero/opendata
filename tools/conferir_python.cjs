// Executa só os exemplos da distribuição, em diretórios temporários.
// Requer Node.js e Python 3.10+ instalados.
const {mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {resolve,join}=require('node:path')
const {execFileSync}=require('node:child_process')
const {runInNewContext}=require('node:vm')
const assert=require('node:assert/strict')
const read=f=>readFileSync(resolve(__dirname,'../docs',f),'utf8')
const editions=runInNewContext(read('aulas/dados.js')+'\n'+read('python/lessons.js')+'\nOficina')
const temp=mkdtempSync(join(tmpdir(),'open-data-'))
const run=(...args)=>execFileSync(process.env.PYTHON||'python3',args,{cwd:temp,encoding:'utf8',timeout:8000})
const save=(name,text)=>writeFileSync(join(temp,name),text)
const solved=require('./solucoes_python.cjs')
try{
 for(const lang of [0,1]){
  const {lessons,files,tests,names}=editions[lang]
  mkdirSync(join(temp,names.input))
  for(const [name,content] of Object.entries(files)){save(name,content);save(names.input+'/'+name,content)}
  const units=lessons()
  assert.equal(units.length,7)
  let count=0
  for(const [n,unit] of units.entries()){
   assert.equal(unit.length,4)
   for(const [i,item] of unit.entries()){
    for(const s of [item.title,item.body,item.tip,item.explain])assert(s&&s.length>5&&!s.includes('undefined'))
    if(n===1)continue
    const source=solved(item,String(n)+i,names)
    save(names.script,source)
    save('checks.py',item.check)
    const arg=item.choices?.[0][1]||'orders.csv'
    run('-c',`import sys, io, contextlib
from pathlib import Path
sys.argv[0]='${names.script}'
ns={'__name__':'__main__','__file__':'${names.script}'}
buf=io.StringIO()
with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
    exec(compile(Path('${names.script}').read_text(),'${names.script}','exec'),ns)
exec(Path("checks.py").read_text(),dict(ns,_out=buf.getvalue()))
`,arg)
    count++
   }
  }
  save(names.test,tests)
  assert.equal(run(names.test).trim(),'OK')
  for(const batch of [names.batch,names.corrected]){
   assert.equal(run(names.script,batch).trim(),'8 2')
   const first=readFileSync(join(temp,names.accepted),'utf8')
   run(names.script,batch)
   assert.equal(first,readFileSync(join(temp,names.accepted),'utf8'))
   assert.equal(JSON.parse(first)[3].cents,batch===names.batch?15000:15500)
  }
  console.log(lang?'EN':'PT','·',count,'programas com solução · 4 práticas de Git · entrega e reenvio OK')
 }
}finally{rmSync(temp,{recursive:true,force:true})}

