// Executa só os exemplos da distribuição, em diretórios temporários.
// Requer Node.js e Python 3.10+ instalados.
const {mkdtempSync,readFileSync,writeFileSync,mkdirSync,rmSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {resolve,join}=require('node:path')
const {execFileSync}=require('node:child_process')
const {runInNewContext}=require('node:vm')
const assert=require('node:assert/strict')
const read=f=>readFileSync(resolve(__dirname,'../docs',f),'utf8')
const {lessons,files,tests}=runInNewContext(read('aulas/dados.js')+'\n'+read('python/lessons.js')+'\nOficina')
const temp=mkdtempSync(join(tmpdir(),'open-data-'))
const run=(...args)=>execFileSync(process.env.PYTHON||'python3',args,{cwd:temp,encoding:'utf8',timeout:8000})
const save=(name,text)=>writeFileSync(join(temp,name),text)
function solved(step,key){
 if(step.solution)return step.solution
 const edit={
 '01':['"orders.csv"','"items.csv"'],
 '20':['delivered < due','delivered <= due'],
 '22':['\n]\nfor','\n    ("0","2026-02-04","2026-02-05"),\n]\nfor'],
 '30':['1001, 1002]','1001, 1002, 1003]'],
 '31':['1003, 1001]','1003, 1001, 9999]'],
 '32':['n = 10','n = 1000'],
 '40':['row["store_id"])','row["store_id"], row["amount_brl"])'],
 '51':['print("OK")','assert status("0","2026-02-02","2026-02-02") == "pontual"'],
 '53':['suite =','    def test_late(self):\n        self.assertEqual(status("0","2026-02-04","2026-02-05"), "atrasado")\n\nsuite =']
 }[key]
 return edit?step.code.replace(...edit):step.code
}
try{
 mkdirSync(join(temp,'entrada'))
 for(const [name,content] of Object.entries(files)){save(name,content);save('entrada/'+name,content)}
 for(const lang of [0,1]){
  const units=lessons(lang)
  assert.equal(units.length,7)
  let count=0
  for(const [n,unit] of units.entries()){
   assert.equal(unit.length,4)
   for(const [i,item] of unit.entries()){
    for(const s of [item.title,item.body,item.tip,item.explain])assert(s&&s.length>5&&!s.includes('undefined'))
    if(n===1)continue
    const source=solved(item,String(n)+i)
    save('programa.py',source)
    save('checks.py',item.check)
    const arg=item.choices?.[0][1]||'orders.csv'
    run('-c',`import sys, io, contextlib
from pathlib import Path
sys.argv[0]='programa.py'
ns={'__name__':'__main__','__file__':'programa.py'}
buf=io.StringIO()
with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
    exec(compile(Path('programa.py').read_text(),'programa.py','exec'),ns)
exec(Path("checks.py").read_text(),dict(ns,_out=buf.getvalue()))
`,arg)
    count++
   }
  }
  save('teste.py',tests)
  assert.equal(run('teste.py').trim(),'OK')
  for(const batch of ['lote.csv','corrigido.csv']){
   assert.equal(run('programa.py',batch).trim(),'8 2')
   const first=readFileSync(join(temp,'aceitos.json'),'utf8')
   run('programa.py',batch)
   assert.equal(first,readFileSync(join(temp,'aceitos.json'),'utf8'))
   assert.equal(JSON.parse(first)[3].cents,batch==='lote.csv'?15000:15500)
  }
  console.log(lang?'EN':'PT','·',count,'programas com solução · 4 práticas de Git · entrega e reenvio OK')
 }
}finally{rmSync(temp,{recursive:true,force:true})}

