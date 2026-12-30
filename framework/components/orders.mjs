import {el,button,status,feedback} from '../dom.mjs'
import {grid,stage,readout} from './learning-ui.mjs'
import {meter,percent} from './statistics.mjs'
import {statusOf,changed,pool,rates,project} from './orders-model.mjs'

const groups=t=>t(['Cancelado','Em aberto','No prazo','Com atraso'],['Canceled','Open','On time','Late'])
const order=t=>t('Pedido','Order')
const canceled=(o,t)=>o.canceled?t('Sim','Yes'):t('Não','No')
function day(value,lang){
  if(!value)return '—'
  return new Date(value+'T00:00:00Z').toLocaleDateString(lang==='pt'?'pt-BR':'en-US',{
    timeZone:'UTC',month:lang==='pt'?'2-digit':'short',day:lang==='pt'?'2-digit':'numeric'})
}

function explore(b,{state,t,lang}){
  const {mode,rows}=b
  const {node,view,controls,summary}=stage(b,t,()=>{state.picks=[];draw(0)})
  state.picks??=[]
  function draw(i,focus){
    state.selected=i
    Array.from(controls.children).forEach((item,j)=>item.setAttribute('aria-pressed',i===j))
    if(mode==='reveal'){
      const headers=[order(t),t('Entrega','Delivery')]
      if(i)headers.push(t('Cancelou?','Canceled?'))
      view.replaceChildren(grid(b.labels[i],headers,rows.filter(o=>['1003','1007'].includes(o.id))
        .map(o=>[o.id,day(o.delivered,lang),...(i?[canceled(o,t)]:[])]),t))
      summary.textContent=b.comments[i]
      return
    }
    const pick=mode==='sample'&&i===3
    const {items,n,d}=pool(rows,mode,i,state.picks)
    const tiles=el('div','orderTiles')
    for(const {id,status,included,counts} of items){
      const tile=pick?button(id,()=>{
        state.picks=state.picks.includes(id)?state.picks.filter(x=>x!==id):[...state.picks,id]
        draw(i,id)
      }):el('div','',id)
      tile.dataset.order=id
      if(pick)tile.setAttribute('aria-pressed',state.picks.includes(id))
      tile.className=counts?'counted':included?'eligible':'outside'
      tile.append(el('strong','',groups(t)[status]),el('small','',counts?t('Conta ✓','Counts ✓'):included?t('Só na base','Base only'):t('Fora','Excluded')))
      tiles.append(tile)
    }
    view.replaceChildren(...(pick?[el('p','benchGuide',b.intro)]:[]),tiles,meter(n,d,lang))
    if(focus)tiles.querySelector('[data-order="'+focus+'"]').focus({preventScroll:true})
    const label=mode==='rates'&&i?t('No prazo','On time'):t('Com entrega registrada','Delivered')
    summary.textContent=d?(b.comments?.[i]??label+' · '+n+t(' de ',' of ')+d+' ('+percent(n,d,lang)+').'):
      t('Sem pedidos na base, não há taxa para calcular. Isso é diferente de 0%, quando havia pedidos e nenhum atendeu à condição.',
        'With no orders in the base the rate is undefined. At 0% there were orders but none met the condition.')
  }
  b.labels.forEach((s,i)=>controls.append(button(s,()=>draw(i))))
  draw(state.selected??0)
  return node
}

// A restored draft contains only the learner's field values. Recompute every result.
function restore(source){
  if(!source)return []
  try{
    const a=JSON.parse(source)
    if(Array.isArray(a)&&a.length<=8&&a.every(v=>typeof v==='string'&&v.length<=1800))return a
  }catch{ /* An empty or invalid draft starts blank. */ }
  return []
}
export function mount(b,ctx){
  if(!b.draft)return explore(b,ctx)
  const {lang,t,state,report}=ctx
  const values=restore(state.source)
  const box=el('section','bench ordersBench',el('h3','',b.title))
  function save(pass=false){
    state.source=JSON.stringify(values)
    report(pass)
  }
  const write=(i,v)=>{
    while(values.length<=i)values.push('')
    values[i]=v
    save()
  }
  const ui={...ctx,values,box,write,save}
  if(['classify','audit'].includes(b.mode))classify(b,ui)
  else if(b.mode==='report')worksheet(b,ui)
  else compare(b,ui)
  return box
}

function classify(b,{t,lang,box,values,write,save}){
  const audit=b.mode==='audit'
  const options=audit?groups(t):t(['Cancelado','Em aberto','Entregue'],['Canceled','Open','Delivered'])
  const list=el('div','orderList')
  const out=status()
  const checks=b.rows.map((o,i)=>{
    const select=el('select')
    const name=order(t)+' '+o.id
    select.setAttribute('aria-label',name+' · '+t('Sua escolha','Your choice'))
    select.add(new Option('—',''))
    options.forEach((s,j)=>select.add(new Option(s,String(j))))
    select.value=values[i]??''
    const hint=el('small')
    const expected=Math.min(statusOf(o),options.length-1)
    select.onchange=()=>{write(i,select.value);hint.replaceChildren();out.replaceChildren()}
    const details=[t('Cancelou? ','Canceled? ')+canceled(o,t)]
    if(audit)details.push(t('Prazo ','Due ')+day(o.due,lang))
    details.push(t('Entrega ','Delivered ')+day(o.delivered,lang))
    list.append(el('div','orderRow',el('b','',name),el('span','orderDates',...details.map(v=>el('span','',v))),select,hint))
    return ()=>{
      const ok=select.value===String(expected)
      hint.textContent=ok?'✓':!select.value?t('Escolha uma opção','Choose a group'):!audit&&expected===2?
        t('Há uma data de entrega.','There is a delivery date.'):
        t(['Veja o cancelamento.','Sem entrega e sem cancelamento.','Compare com o prazo. Vale o próprio dia.','A entrega veio depois do prazo.'],
          ['Check cancellation.','Neither delivered nor canceled.','The due date itself counts.','Delivery was after the due date.'])[expected]
      return ok
    }
  })
  box.append(list,button(t('Conferir pedidos','Check orders'),()=>{
    const n=checks.filter(check=>check()).length,ok=n===checks.length
    const summary=audit?t('Um cancelado, dois em aberto, quatro no prazo e um com atraso.','One canceled, two open, four on time and one late.'):
      t('Um cancelado, cinco entregues e dois em aberto. Cada pedido entrou em um só grupo.','One canceled, five delivered and two open. Each order fits one group.')
    feedback(out,ok,ok?summary:n+t(' de 8. Revise as linhas com uma pista.',' of 8. Review the rows with a hint.'),t)
    save(!audit&&ok)
  },'btn'),out)
}

function fraction(label,offset,{t,values,write},reset,denominator=t('Total','Total')){
  const field=(i,title)=>{
    const input=el('input')
    Object.assign(input,{inputMode:'numeric',maxLength:2,value:values[offset+i]??''})
    input.setAttribute('aria-label',title+' · '+label)
    input.oninput=()=>{
      input.value=input.value.replace(/\D/g,'').slice(0,2)
      reset()
      write(offset+i,input.value)
    }
    return input
  }
  return el('div','orderFraction',el('b','',label),el('span','',field(0,t('No prazo','On time')),' / ',field(1,denominator)))
}
function compare(b,ui){
  const {box,values,lang,t,state,save}=ui
  const after=b.mode==='after'
  const target=rates(after?changed(b.rows):b.rows)
  const form=el('div','orderForm',el('p','benchGuide',t('Digite a quantidade que chegou no prazo à esquerda e o total de cada grupo à direita.',
    'Enter the on-time count on the left and each group’s total on the right.')))
  const labels=t(['Entre os entregues','Entre todos os válidos'],['Among deliveries','Among all eligible orders'])
  const outputs=labels.map((label,j)=>{
    const out=status()
    form.append(fraction(label,j*2,ui,()=>out.replaceChildren()),out)
    return out
  })
  form.append(button(t('Verificar cálculos','Check calculations'),()=>{
    outputs.forEach((out,j)=>{
      const i=j*2,a=values[i],d=values[i+1],ok=a===target[i]&&d===target[i+1]
      const hint=a!==target[i]?t('Conte só quem chegou até o dia prometido.','Count only orders delivered by the due date.'):
        j?t('Retire apenas o cancelado dos oito pedidos.','Exclude only the cancellation from the eight orders.'):
          t('Conte todas as entregas, mesmo as atrasadas.','Count all deliveries, including late ones.')
      feedback(out,ok,ok?a+' ÷ '+d+' ≈ '+percent(+a,+d,lang):hint,t)
    })
    save()
  },'btn'))
  if(!after){
    const title=t('Rever os oito pedidos','Review the eight orders')
    box.append(el('details','reveal',el('summary','',title),grid(title,[order(t),t('Situação no corte','Status at cutoff')],
      b.rows.map(o=>[o.id,groups(t)[statusOf(o)]]),t)),form)
    return
  }
  const controls=el('div','benchControls'),view=el('div'),notice=readout()
  function select(i){
    state.changed=i
    Array.from(controls.children).forEach((item,j)=>item.setAttribute('aria-pressed',i===j))
    const o=(i?changed(b.rows):b.rows).find(o=>o.id==='1007')
    view.replaceChildren(grid(controls.children[i].textContent,[order(t),t('Prazo','Due'),t('Entrega','Delivered'),t('Situação','Status')],
      [[o.id,day(o.due,lang),day(o.delivered,lang),groups(t)[statusOf(o)]]],t))
    notice.textContent=i?'':b.intro
    form.hidden=!i
  }
  ;['Original',t('Registrar entrega em 08/02','Record delivery on Feb 8')].forEach((s,i)=>controls.append(button(s,()=>select(i))))
  box.append(controls,view,notice,form)
  select(state.changed??Number(values.length>0))
}

function worksheet(b,ui){
  const {box,values,write,t,lang,save,draftFor,openStep}=ui
  const answers={audit:restore(draftFor('sort')),before:restore(draftFor('before')),after:restore(draftFor('after')),report:values}
  const reply=status(),completion=readout()
  function message(i,label,length,placeholder=''){
    const input=el('textarea')
    Object.assign(input,{rows:i===2?5:3,maxLength:length,value:values[i]??'',placeholder})
    input.oninput=()=>{
      write(i,input.value)
      completion.replaceChildren()
      if(reply.classList.contains('right')&&reply.textContent&&project(b.rows,answers).complete)save(true)
    }
    return el('label','benchField',label,input)
  }
  box.append(message(2,b.title,1800,t('Os 80% consideram…','The 80% covers…')),
    el('details','reveal',el('summary','',t('Ver exemplo de resposta','View sample answer')),el('p','',b.example),el('p','',b.review)),
    el('strong','',t('Desafio sem roteiro','Independent challenge')),
    el('h3','',t('Posso mandar esse número para a diretoria?','Can I send this number to management?')),
    el('blockquote','',b.brief),
    fraction(t('No prazo / entregues','On time / delivered'),0,ui,()=>{reply.replaceChildren();completion.replaceChildren()},t('Entregues','Delivered')),
    message(3,t('Sua resposta à gerente','Your reply to the manager'),800),
    button(t('Verificar valores','Check values'),()=>{
      const {transfer,complete,checks}=project(b.rows,answers)
      feedback(reply,transfer,transfer?b.feedback:t('Cada entrega tem o mesmo peso. Conte as entregas das duas lojas antes de calcular a porcentagem.',
        'Each delivery has equal weight. Count the deliveries from both stores before calculating the percentage.'),t)
      completion.textContent=complete?t('Os números conferem. Releia as duas respostas antes de entregar.','The numbers check out. Review both replies before submitting.'):
        !checks.every(Boolean)?t('Confira as etapas marcadas para revisão abaixo.','Check the steps marked for review below.'):
          transfer?t('Escreva as duas respostas e confira os valores de novo.','Write both replies and check the values again.'):''
      save(complete)
    },'btn'),reply,completion,
    el('details','reveal',el('summary','',t('Ver explicação','View explanation')),el('p','',b.feedback)),el('p','benchGuide',b.reminder))
  const audit=el('div','benchControls')
  const steps=t(['Pedidos','Taxas','Simulação'],['Orders','Rates','Scenario'])
  project(b.rows,answers).checks.forEach((ok,i)=>audit.append(button(steps[i]+' · '+(ok?t('Confere ✓','Correct ✓'):t('Revisar →','Review →')),()=>openStep(i))))
  box.append(audit,button(t('Baixar ficha','Download worksheet')+' ↓',()=>{
    const missing=t('[revisar]','[review]')
    const lines=[t('Qual é a taxa de entregas no prazo?','What is the on-time delivery rate?'),t('Fim de 08/02/2026','End of February 8, 2026'),
      t('Fonte: orders.csv · Campos: order_id, canceled, due_on, delivered_on','Source: orders.csv · Fields: order_id, canceled, due_on, delivered_on'),
      t('Exclua cancelados. Vale entregar no último dia do prazo.','Exclude cancellations. Delivery on the due date counts.'),'',
      ...b.rows.map((o,i)=>o.id+' · '+(groups(t)[answers.audit[i]]||missing))]
    for(const [label,fields] of [['Original',answers.before],[t('Simulação · 1007 entregue em 08/02','Simulation · 1007 delivered on February 8'),answers.after]]){
      lines.push('',label)
      for(const i of [0,2]){
        const a=fields[i],d=fields[i+1]
        lines.push((i?t('Todos os válidos','All eligible'):t('Entre entregues','Among deliveries'))+' · '+(a||missing)+' / '+(d||missing)+' · '+(a&&d?percent(+a,+d,lang):missing))
      }
    }
    lines.push('',t('Mensagem','Message'),values[2]?.trim()||missing,'',b.brief,(values[0]||missing)+' / '+(values[1]||missing),values[3]?.trim()||missing)
    const a=el('a')
    a.download=t('farol-minha-ficha.txt','farol-worksheet.txt')
    a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  },'btn'))
}
