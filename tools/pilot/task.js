// Only synthetic inputs. No model answers or observation data on this origin.
const $=id=>document.getElementById(id)
const route=/^#(pt|en)\/(python|sql|replay)\/(B|C)$/.exec(location.hash)
const lang=Number(route?.[1]==='en')
const t=(pt,en)=>lang?en:pt
const later=route?.[3]==='C'
document.documentElement.lang=t('pt-BR','en-US')
function showTask(){
 const kind=route[2],py=kind==='python'
 $('round').textContent=later?t('Retorno','Follow-up'):t('Segunda atividade','Second task')
 document.title=document.querySelector('h1').textContent={
  python:later?t('Aluguel de bicicletas','Bike rental'):t('A conta da mesa','The café bill'),
  sql:later?t('Inscrições no curso','Course registrations'):t('Reservas de passeios','Tour bookings'),
  replay:later?t('O repasse pode sair?','Can we release the payout?'):t('Uma entrega repetida','A repeated delivery')
 }[kind]
 if(kind==='replay'){
  $('brief').textContent=t('Cada pagamento vale uma vez. Uma versão mais recente substitui o valor anterior. Se a mesma chave e versão tiverem valores diferentes, preserve o último valor aceito e suspenda o repasse para conferir com a origem.',
   'Count each payment once. A newer version replaces the previous amount. If the same key and version carry different amounts, keep the last accepted value and hold the payout until the source confirms it.')
  $('data').textContent=t('Ordem   ID   Versão   Valor (R$)','Order   ID   Version   Amount ($)')+'\n'+(later?
   '1       A      1         14\n2       B      1          6\n3       A      2         18\n4       A      2         19':
   '1       X      1         12\n2       Y      1          8\n3       X      1         12\n4       Y      2         10')
  $('data').hidden=false
  $('explain').textContent=t('As linhas chegaram nessa ordem. Qual saldo fica registrado? Você liberaria o repasse? Mostre como conferiu cada linha e o que aconteceria se o lote inteiro chegasse outra vez.',
   'The rows arrived in this order. What balance is on record? Would you release the payout? Walk through each row and explain what would happen if the entire batch arrived again.')
  return
 }
 const rows=later?[[41,35,1],[42,20,0],[43,60,0],[44,70,1]]:[[11,25,0],[12,65,1],[13,45,0],[14,15,0]]
 if(py){
  $('brief').textContent=later?
   t('O aluguel de uma bicicleta subiu de R$ 18 para R$ 23. A taxa de R$ 6 continua igual. Atualize o programa e confira o total de dois aluguéis mais uma taxa.','A bike rental went up from $18 to $23. The $6 fee stayed the same. Update the program and check the total for two rentals and one fee.'):
   t('Uma mesa pediu dois sanduíches e uma bebida. Cada sanduíche passou de R$ 12 para R$ 16. A bebida continua custando R$ 7. Atualize o programa e confira a conta.','A table ordered two sandwiches and one drink. Each sandwich went from $12 to $16. The drink still costs $7. Update the program and check the bill.')
  $('code').value=later?'rental = 18\nfee = 6\ntotal = 2 * rental + fee\nprint(total)':'sandwich = 12\ndrink = 7\ntotal = 2 * sandwich + drink\nprint(total)'
 }else{
  $('brief').textContent=t('A tabela bookings tem uma linha por inscrição ou reserva. O valor 1 em canceled indica cancelamento. Mostre id e amount apenas das que continuam válidas, da mais cara para a mais barata.',
   'The bookings table has one row per registration or booking. A 1 in canceled means it was canceled. Show id and amount for valid entries only, highest price first.')
  $('data').hidden=false
  $('data').textContent='id   amount   canceled\n'+rows.map(r=>r.join('      ')).join('\n')
 }
 $('work').hidden=false
 document.querySelector('label').textContent=py?'Python':'SQL'
 $('explain').textContent=t('Explique como conferiu o resultado. Que mudança nos dados faria você perceber um erro?','Explain how you checked the result. What change in the data would reveal an error?')
 const run=$('run'),out=$('output')
 run.textContent=t('Executar','Run')
 $('code').oninput=()=>{out.textContent=''}
 run.onclick=async()=>{
  const source=$('code').value
  if(!source.trim())return
  run.disabled=$('code').readOnly=true
  out.textContent=t('Executando…','Running…')
  try{
   if(py){
    const r=await new Promise(resolve=>PythonRunner.launch({source,files:{},args:[],checks:''},m=>{if(m.kind!=='ready')resolve(m)}))
    if(!r.result)throw Error()
    out.textContent=r.result.error?r.result.error+' · '+r.result.detail:r.result.out||t('Sem saída.','No output.')
   }else{
    const setup='CREATE TABLE bookings AS SELECT * FROM (VALUES '+rows.map(r=>'('+r.join(',')+')').join(',')+') AS b(id,amount,canceled)'
    const r=await SqlEngine.run({setup,sql:source,files:{}})
    if(!r.result&&!r.message)throw Error()
    out.textContent=r.result?[r.result.columns,...r.result.rows].map(row=>row.join('   ')).join('\n'):r.message
   }
  }catch{out.textContent=t('Não foi possível executar. Avise quem acompanha a sessão.','Could not run the code. Let the facilitator know.')}
  finally{run.disabled=$('code').readOnly=false}
 }
}
if(route)showTask()
else $('brief').textContent='Confira o link da atividade. / Check the activity link.'
window.onhashchange=()=>location.reload()
