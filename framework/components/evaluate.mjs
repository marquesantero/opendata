// Re-run the learner's program with a changed input inside the same isolated worker.
function equalReport(a,b){
  if(a===b)return true
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
  return Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>Object.hasOwn(a,k)&&equalReport(a[k],b[k]))
}
const variants={
  'python-warm-1':[['price',30,'30']],
  'python-warm-2':[['price',14,'42'],['quantity',2,'24']],
  'python-warm-3':[['total',49,'8'],['total',51,'0']],
  'python-warm-4':[['sales',[3,4,9,1],'17']],
  'python-1':[['book',71,'216']]
}
function harness(b){
  const changes=variants[b.preset]
  if(!changes)return b.check
  return b.check+changes.map(([key,value,expected])=>`
import ast, io, contextlib
from pathlib import Path
_tree = ast.parse(Path(__file__).read_text(encoding="utf-8"))
for _node in _tree.body:
    if isinstance(_node, ast.Assign) and any(getattr(x, "id", None) == "${key}" for x in _node.targets):
        _node.value = ast.parse("${JSON.stringify(value)}", mode="eval").body
        break
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf):
    exec(compile(ast.fix_missing_locations(_tree), __file__, "exec"), {"__name__":"__main__", "__file__":__file__})
assert _buf.getvalue().strip() == "${expected}", "variant"
`).join('')
}
export async function evaluate(b,ctx,source,active,onCancel){
  const {lang,state,t}=ctx
  const python=b.kind==='python'
  const key=b.preset
  const result={output:'',passed:false,comment:b.hint}
  const variant=t('A resposta confere com o exemplo, mas falhou com outros dados. Use os valores de entrada no cálculo ou na consulta.','Your answer failed with different data. Use the input values in your calculation or query.')
  if(python){
    const run=async index=>{
      const [cwd,arg]=b.choices?.[index]??['/farol','orders.csv']
      const reply=await new Promise(done=>onCancel(PythonRunner.launch({source,files:b.files??{},cwd,args:[arg],checks:harness(b),english:lang==='en'},e=>{
        if(e.kind!=='ready')done(e)
      })))
      if(!reply.result)throw Error('runtime')
      return reply.result
    }
    const r=await run(state.choice??0)
    if(!active())return
    result.output=r.out.trim()
    if(r.error){
      result.output+=[result.output?'\n':'',r.error,r.line?t(' na linha ',' on line ')+r.line:'',' · ',r.detail].join('')
      return result
    }
    result.passed=r.pass
    if(b.baseline&&result.output===b.baseline)result.comment=b.baselineText
    if(r.hint==='variant')result.comment=variant
    if(key==='python-4'&&r.pass){
      const other=await run(state.choice?0:1)
      result.passed=!!other.pass
      if(!other.pass)result.comment=t('Confira os dois caminhos. Seu programa precisa tratar tanto o arquivo ausente quanto o existente.','Check both paths. Your program needs to handle missing and existing files.')
    }
    if(key==='replay'&&r.pass){
      let data
      try{data=JSON.parse(r.files[t('aceitos.json','accepted.json')])}catch{data=null}
      if(equalReport(data,b.reference))result.artifact=data
      else{
        result.passed=false
        result.comment=t('Confira o JSON gravado. O saldo, as posições, as tentativas e a quarentena precisam corresponder à simulação.','Check the saved JSON. The balance, positions, attempts and quarantine must match the simulation.')
      }
    }
    if(result.passed)result.comment=key==='replay'?t('As nove interrupções preservaram o saldo. Seu relatório está pronto para a auditoria.','All nine interruption points preserved the balance. Your report is ready for audit.'):t('O resultado confere.','The result matches.')
    return result
  }
  onCancel(()=>SqlEngine.stop())
  for(const test of [b,b.alternate,b.verify].filter(Boolean)){
    const reply=await SqlEngine.run(test===b.verify?{sql:test.sql,resume:true}:{sql:source,setup:test.setup??b.setup,files:test.files??b.files??{}})
    if(!active())return
    const r=reply.result
    if(!r){
      if(!reply.message)throw Error('runtime')
      result.output=reply.message
      return result
    }
    if(test===b)result.output=[r.columns,...r.rows.slice(0,50)].map(row=>row.map(x=>x??'NULL').join('    ')).join('\n')
    if(r.count!==test.expected.length||JSON.stringify(r.rows)!==JSON.stringify(test.expected)){
      if(test===b.alternate)result.comment=variant
      if(test===b.verify)result.comment=t('Confira o que ficou gravado na tabela.','Check what was actually stored in the table.')
      return result
    }
  }
  return {...result,passed:true,comment:t('A consulta retornou as linhas esperadas.','The query returned the expected rows.')}
}
