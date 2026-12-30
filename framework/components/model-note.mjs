import {el,button,status} from '../dom.mjs'
import {download} from './lab.mjs'
import {prepare} from './scripts.mjs'
import {details,matches} from './query-results.mjs'
import {sqlFiles,setup} from '../sql-data.mjs'

const fields=['sales-key','sales-date','cash-key','cash-date']
const expected=['order_id','ordered_on','event_id','posted_on']
const options=[['event_id','order_id','store_id'],['available_on','ordered_on','posted_on']]
function values(source){
  let data
  try{data=JSON.parse(source)}catch{data=[]}
  return fields.map((_,i)=>options[i%2].includes(data?.[i])?data[i]:'')
}
function contract({t,state,report}){
  const data=values(state.source)
  const form=el('div','contractForm'),out=el('output')
  const hints=[
    t('Uma loja pode ter vários pedidos. Qual chave identifica uma compra?','Which key identifies a single purchase?'),
    t('Use a data em que o pedido foi feito.','Use the purchase date.'),
    t('Um pedido pode ter vários lançamentos.','One order can have several postings.'),
    t('O dia da chegada determina o corte. Qual é a data do lançamento?','Arrival determines visibility. Which date is the posting date?')]
  function feedback(){
    const error=data.findIndex((answer,i)=>answer&&answer!==expected[i])
    out.textContent=error>=0?hints[error]:data.every(Boolean)?
      t('✓ Chaves e datas conferem. Registre as demais regras nas notas.','✓ Keys and dates match. Record the remaining rules in your notes.'):
      t('Escolha a chave e a data de cada medida.','Choose each measure’s key and date.')
  }
  for(const [n,title] of [t('Vendas','Sales'),t('Caixa','Cash')].entries()){
    const row=el('div','',el('b','',title))
    for(const [k,label] of [t('Uma linha por','One row per'),t('Data','Date')].entries()){
      const i=2*n+k
      const select=el('select')
      select.dataset.contract=fields[i]
      select.setAttribute('aria-label',title+' · '+label)
      select.add(new Option('—',''))
      for(const key of options[k])select.add(new Option(key,key))
      select.value=data[i]
      select.onchange=()=>{
        data[i]=select.value
        state.source=JSON.stringify(data)
        feedback()
        report(false)
      }
      row.append(el('label','',label,select))
    }
    form.append(row)
  }
  feedback()
  form.append(out)
  if(state.seeded)form.prepend(el('small','',t('Trouxemos suas escolhas da aula 04.01. Você pode ajustá-las aqui sem alterar a aula.',
    'These choices come from lesson 04.01. You can change them here without editing the lesson.')))
  return el('section','modelBox',form)
}

const diagram=`\x60\x60\x60mermaid
erDiagram
    d_store ||--o{ f_order : store_id
    d_store ||--o{ f_cash : store_id
    d_store ||--o{ f_item : store_id
    d_day ||--o{ f_order : ordered_on
    d_day ||--o{ f_cash : posted_on
    d_day ||--o{ f_item : ordered_on
\x60\x60\x60`

export function mount(b,ctx){
  if(b.mode==='keys')return contract(ctx)
  const {state,t,signal,execution,report,draftFor,openStep}=ctx
  const field=Object.assign(el('textarea'),{value:state.source??'',maxLength:4000,rows:4})
  const box=el('section','bench batchNote',el('label','benchField',t('Sua análise','Your analysis'),field))
  field.oninput=()=>{
    state.source=field.value
    execution?.clear?.()
    report(false)
  }
  if(!b.assessed)return box
  const checks=el('div','modelChecks'),message=status()
  const checkTitle=t('Verificar projeto','Check project')
  const verify=execution.verify=button(checkTitle,review,'btn')
  execution.clear=()=>{checks.replaceChildren();message.textContent=''}
  const keys=()=>values(draftFor(b.keys))
  const notes=()=>draftFor(b.contract)?.trim()
  const sql=q=>(draftFor(q.id)??q.starter).trim()
  const script=()=>[setup,b.extra,...b.queries.map(q=>{
    const text=sql(q)
    return '-- '+q.title+'\n'+text+(text.endsWith(';')?'':'\n;')
  })].join('\n\n')
  function markdown(){
    const empty=t('Pendente','Incomplete'),v=keys()
    return ['# '+b.title,...[t('Vendas','Sales'),t('Caixa','Cash')].map((title,i)=>
      '## '+title+'\n\n'+(v[2*i]||empty)+' · '+(v[2*i+1]||empty)),notes()||empty,
      '## '+t('Modelo de dados','Data model'),diagram,'## '+b.queries[3].title,field.value.trim()||empty].join('\n\n')
  }
  async function review(){
    if(verify.disabled||signal.aborted)return
    execution.clear()
    verify.disabled=field.disabled=execution.desk.inert=true
    verify.textContent=t('Conferindo consultas…','Checking queries…')
    let passed=true
    function add(ok,title,step){
      if(!ok)passed=false
      const control=button((ok?'✓ ':'△ ')+title+' ↗',()=>openStep(step),'portalLink')
      control.dataset.outcome=ok?'pass':'retry'
      checks.append(control)
    }
    try{
      add(keys().every((value,i)=>value===expected[i]),t('Chaves e datas das duas métricas','Keys and dates for both metrics'),0)
      add(!!notes(),t('Notas dos contratos','Contract notes'),0)
      add(!!field.value.trim(),t('Mensagem à diretoria','Message to management'),3)
      await prepare('sql/runner.js')
      for(const [step,q] of b.queries.entries()){
        if(signal.aborted)return
        const text=sql(q)
        const response=await SqlEngine.run({sql:text,files:sqlFiles,setup:setup+'\n'+b.extra})
        if(signal.aborted)return
        add(response.kind==='result'&&matches(q.expected,response.result,text,q),'SQL · '+q.label,step)
      }
      report(passed)
      message.textContent=passed?t('As consultas conferem e as duas notas estão preenchidas. Revise a justificativa antes de entregar.',
        'The queries match and both notes are filled in. Review your reasoning before submitting.'):
        t('Use os links com △ para rever as etapas pendentes.','Follow the links marked △ to revisit the unfinished steps.')
    }catch{
      if(!signal.aborted)message.textContent=t('Não foi possível concluir a verificação. Tente novamente.','The check could not finish. Please try again.')
    }finally{
      verify.disabled=field.disabled=execution.desk.inert=false
      verify.textContent=checkTitle
    }
  }
  box.append(el('h3','',t('Entrega do projeto','Project submission')),
    el('p','',t('Revise seus quatro rascunhos antes de entregar. Guarde o SQL e os três CSVs juntos. O relatório inclui suas escolhas e notas.',
      'Review all four drafts before handing them in. Keep the SQL file and the three CSVs together. Your report contains your choices and notes.')),
    verify,checks,message,el('p','',t('A conferência executa seus quatro rascunhos e verifica se as notas foram preenchidas. Use os links para rever cada etapa.',
      'The check runs all four drafts and checks that you entered notes. Use the links to revisit each step.')),
    el('div','options',download('P04.sql',script),download('P04.md',markdown),
      ...['orders.csv','items.csv','payments.csv'].map(name=>download(name,sqlFiles[name]))),
    details(t('Revisar a resposta','Review your response'),el('p','',b.answer)))
  return box
}
