import {el,button,status,feedback} from '../dom.mjs'

const differs=r=>r.paid!==r.recorded
const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0)
function chart(b,{state,t,money}){
  const section=el('section','ledger')
  const bars=el('div','histogram'),body=el('tbody'),summary=status()
  const all=button(t('Todas as lojas','All stores'),()=>select(null))
  const labels={paid:t('Caixa','Till'),recorded:t('Relatório','Report')}
  const legend=el('div','legend')
  for(const [key,name] of Object.entries(labels))legend.append(el('span',key,name))
  section.append(el('div','chartHead',el('h2','',b.title),legend))
  const groups=Object.entries(b.groups).map(([key,name])=>{
    const items=b.rows.filter(r=>r.group===key)
    return {key,name,paid:sum(items,'paid'),recorded:sum(items,'recorded')}
  })
  const peak=Math.max(1,...groups.flatMap(v=>[v.paid,v.recorded]))
  for(const group of groups){
    const bar=button('',()=>select(state.group===group.key?null:group.key),'pair')
    const stack=el('span','sticks')
    for(const [key,label] of Object.entries(labels)){
      const stick=el('span',key,el('span','value',money(group[key])))
      stick.style.setProperty('--height',100*group[key]/peak+'%')
      stick.title=label
      stack.append(stick)
    }
    bar.append(stack,el('strong','',group.name))
    bar.setAttribute('aria-label',group.name+' · '+labels.paid+' '+money(group.paid)+' · '+labels.recorded+' '+money(group.recorded))
    bars.append(bar)
    group.bar=bar
  }
  const table=el('table','',el('thead','',el('tr','',...[t('Pedido','Order'),t('Loja','Store'),labels.paid,labels.recorded].map(x=>el('th','',x)))),body)
  table.setAttribute('aria-label',b.title)
  const selector=el('div','filterLine',all,summary)
  function select(key){
    state.group=key
    const rows=b.rows.filter(r=>!key||r.group===key)
    all.setAttribute('aria-pressed',String(!key))
    for(const g of groups)g.bar.setAttribute('aria-pressed',String(g.key===key))
    const diff=sum(rows,'recorded')-sum(rows,'paid')
    summary.textContent=(key?b.groups[key]+' · ':'')+rows.length+(rows.length===1?t(' pedido',' order'):t(' pedidos',' orders'))+t(' · Diferença ',' · Difference ')+(diff>0?'+':'')+money(diff)
    body.replaceChildren(...rows.map(r=>{
      const focus=button('#'+r.id,()=>{
        select(r.group)
        groups.find(g=>g.key===r.group).bar.focus({preventScroll:true})
      })
      focus.setAttribute('aria-label',t('Filtrar pela loja do pedido ','Filter by store for order ')+r.id)
      return el('tr','',el('td','',focus),el('td','',b.groups[r.group]),el('td','',money(r.paid)),el('td','',money(r.recorded)))
    }))
  }
  select(state.group??null)
  section.append(bars,selector,el('div','scrollTable',table))
  return section
}

function compare(b,{state,report,t,money}){
  const picks=state.picks??=new Set()
  const group=el('fieldset','problem reconcile',el('legend','',b.title))
  const out=status(),all=el('div','records'),count=el('span')
  const show=button(t('Ver só os marcados','Show selection'),()=>{
    state.only=!state.only
    refresh()
  })
  const lines=[]
  function refresh(){
    show.setAttribute('aria-pressed',String(!!state.only))
    show.textContent=state.only?t('Ver todos','Show all'):t('Ver só os marcados','Show selection')
    count.textContent=t('Seleção · ','Selected · ')+picks.size+' / '+b.rows.length
    for(const [i,row] of lines.entries()){
      const picked=picks.has(b.rows[i].id)
      row.hidden=state.only&&!picked
      row.setAttribute('aria-pressed',String(picked))
      row.firstChild.textContent=picked?'✓':''
    }
  }
  for(const r of b.rows){
    const row=button('',()=>{
      if(picks.has(r.id))picks.delete(r.id)
      else picks.add(r.id)
      if(state.only){state.only=false}
      report(false)
      out.replaceChildren()
      refresh()
    },'checkLine')
    row.append(el('span','tick'),el('span','','#'+r.id),el('span','',money(r.paid)),el('span','',money(r.recorded)))
    row.setAttribute('aria-label','#'+r.id+' · '+t('Caixa ','Till ')+money(r.paid)+' · '+t('Relatório ','Report ')+money(r.recorded))
    lines.push(row)
    all.append(row)
  }
  function check(){
    const extra=b.rows.find(r=>picks.has(r.id)&&!differs(r))
    const missed=b.rows.filter(r=>!picks.has(r.id)&&differs(r))
    const ok=!extra&&!missed.length
    const message=extra?'#'+extra.id+t(' tem o mesmo valor nas duas colunas.',' has the same amount in both columns.'):
      missed.length&&picks.size?t('Ainda há divergências fora da seleção. Compare os valores de cada pedido.','Some discrepancies are still unselected. Compare the amounts for each order.'):b.hint
    feedback(out,ok,ok?b.feedback:message,t)
    report(ok)
  }
  const headings=el('div','checkLine',el('span'),el('b','',t('Pedido','Order')),el('b','',t('Caixa','Till')),el('b','',t('Relatório','Report')))
  group.append(el('div','filterLine',count,show),headings,all,button(t('Conferir seleção','Check selection'),check,'btn'),out)
  refresh()
  if(state.passed)check()
  return group
}

function threshold(b,{state,t,lang}){
  const range=el('input'),readout=el('strong'),result=status(),bars=el('div','signalStrip')
  const corrected=state.corrected??=new Set()
  const count=b.rows.length
  const corrections=el('div','options corrections')
  const rateLabel=el('p')
  rateLabel.setAttribute('aria-live','polite')
  const presets=el('div','options')
  const format=n=>new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(n)+'%'
  range.type='range'
  range.min=0
  range.max=100
  range.value=state.limit??b.initial
  range.setAttribute('aria-label','Threshold')
  const scale=el('div','dial',el('span','',t('Threshold de bloqueio','Hold threshold')),readout)
  const dot=el('div','rateMark')
  const visual=el('div','meter',dot)
  visual.setAttribute('aria-hidden','true')
  bars.setAttribute('aria-hidden','true')
  for(const r of b.rows.filter(differs)){
    const control=button('',()=>{
      if(corrected.has(r.id))corrected.delete(r.id)
      else corrected.add(r.id)
      control.setAttribute('aria-pressed',String(corrected.has(r.id)))
      control.textContent=action()
      update()
    })
    const action=()=> (corrected.has(r.id)?t('Desfazer ajuste ','Undo fix '):t('Corrigir ','Fix '))+'#'+r.id
    control.setAttribute('aria-pressed',String(corrected.has(r.id)))
    control.textContent=action()
    corrections.append(control)
  }
  function update(){
    const wrong=r=>differs(r)&&!corrected.has(r.id)
    const errors=b.rows.filter(wrong).length
    const rate=errors*100/count
    if(bars.dataset.errors!==String(errors)){
      bars.dataset.errors=String(errors)
      dot.style.left=rate+'%'
      bars.replaceChildren(...b.rows.map(r=>el('span',wrong(r)?'flagged':'',wrong(r)?'!':'✓')))
      rateLabel.textContent=t('Pedidos divergentes','Mismatched orders')+' · '+errors+' / '+count+' = '+format(rate)
      presets.replaceChildren()
      for(const n of new Set([Math.max(0,Math.ceil(rate)-1),Math.ceil(rate),Math.min(100,Math.ceil(rate)+1)])){
        presets.append(button(format(n),()=>{range.value=n;update()}))
      }
    }
    state.limit=range.valueAsNumber
    const blocked=100*errors>state.limit*count
    readout.textContent=format(state.limit)
    range.setAttribute('aria-valuetext',format(state.limit))
    result.className='response '+(blocked?'retry':'right')
    const note=100*errors===state.limit*count?t('O valor atingiu o threshold, mas não passou dele.','The rate reached the threshold without exceeding it.'):
      blocked?t('A taxa está acima do threshold.','The rate is above the threshold.'):t('A taxa ficou abaixo do threshold.','The rate is below the threshold.')
    result.replaceChildren(el('strong','',blocked?t('Lote bloqueado. ','Batch on hold. '):t('A regra liberou o lote. ','The rule let this batch through. ')),note)
  }
  range.oninput=update
  update()
  const trial=el('details','reveal',el('summary','',t('E se eu corrigir os pedidos?','What if I fix the orders?')),
    el('p','',t('Teste uma correção por vez. Só esta simulação muda. Os dados do lote original ficam intactos.','Try one fix at a time. Only this simulation changes. The original batch stays unchanged.')),corrections)
  if(!corrections.children.length)trial.hidden=true
  trial.open=corrected.size>0
  return el('section','threshold',el('h2','',b.title),bars,rateLabel,scale,el('div','sliderTrack',range,visual),presets,result,trial)
}

export function mount(b,ctx){
  const currency=new Intl.NumberFormat(ctx.lang==='pt'?'pt-BR':'en-US',{style:'currency',currency:ctx.lang==='pt'?'BRL':'USD',maximumFractionDigits:0})
  return {chart,compare,threshold}[b.type](b,{...ctx,money:n=>currency.format(n)})
}
