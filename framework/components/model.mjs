import {el} from '../dom.mjs'
import {CaseFormat} from '../join.mjs'
import {tabs} from './sql-inputs.mjs'
import {mount as query} from './query.mjs'

function panel(kind,v,{t,lang,state}){
  const en=Number(lang==='en')
  const money=(value,places=0)=>CaseFormat.money(value,en,places)
  const band=(from,to,value)=>el('div','modelBand',el('div','',from),'→',el('div','',to),el('strong','',value))
  switch(kind){
    case 'compare':{
      const amounts=v?[120,510]:[200,450]
      return el('div','metricPair',...[t('Janeiro','January'),t('Fevereiro','February')].map((month,i)=>{
        const bar=el('i')
        bar.style.width=amounts[i]/510*100+'%'
        return el('div','',el('b','',month),el('strong','',money(amounts[i])),bar)
      }))
    }
    case 'dates':return band(t('31 jan · Compra','Jan 31 · Order'),t('1 fev · Caixa','Feb 1 · Cash'),'E02 · '+money(80))
    case 'delay':return band(t('6 fev · Estorno','Feb 6 · Refund'),t('9 fev · Chegada','Feb 9 · Arrival'),'E09 · − '+money(20))
    case 'cut':return band(t('6 fev · E09','Feb 6 · E09'),v?t('9 fev · Incluído','Feb 9 · Included'):t('8 fev · Ainda ausente','Feb 8 · Missing'),v?'− '+money(20):'—')
    case 'star':{
      const facts=[
        ['f_order','order_id','ordered_on','sales',t('Uma compra válida','One eligible order')],
        ['f_item','order_id + line_id','ordered_on','line_amount',t('Uma posição da compra','One order line')],
        ['f_cash','event_id','posted_on','cash',t('Um lançamento','One posting')]
      ]
      const map=el('div','starMap'),key=el('output','modelKey')
      function choose(i){
        state.fact=i
        const [name,id,date,measure,meaning]=facts[i]
        map.replaceChildren(el('div','',el('b','','d_store'),'store_id'),el('span','','1 → N'),
          el('div','',el('b','',name),date,el('br'),'store_id'),el('span','','N ← 1'),el('div','',el('b','','d_day'),'day_id'))
        key.replaceChildren(meaning+' · '+t('Chave','Key')+' ',el('code','',id),' · '+t('Valor','Amount')+' ',el('code','',measure))
      }
      choose(state.fact??0)
      return el('div','modelStar',tabs(facts.map(f=>f[0]),state.fact,choose),map,key)
    }
    case 'span':{
      const days=en?['Jan 30','Jan 31','Feb 1','Feb 2']:['30 jan','31 jan','1 fev','2 fev']
      const north=el('i'),south=el('i')
      north.style.gridColumn='2/'+(v===1?5:4)
      south.style.gridColumn=(v===2?5:4)+'/6'
      const map=el('div','modelSpan',el('span'),...days.map(x=>el('b','',x)),
        el('span','',t('Norte','North')),north,el('span','',t('Sul','South')),south)
      map.setAttribute('role','img')
      map.setAttribute('aria-label',t('Norte','North')+' · '+days[0]+' – '+days[v===1?2:1]+
        '. '+t('Sul','South')+' · '+days[v===2?3:2]+' – '+days[3])
      return map
    }
    case 'weight':{
      const input=Object.assign(el('input'),{type:'range',min:1,max:8,value:state.copies??1})
      const out=el('output')
      function update(){
        const n=state.copies=input.valueAsNumber,count=4+3*n,total=420+230*n
        out.replaceChildren(band(n+'× · '+count+t(' compras',' orders'),money(total),
          t('Por pedido','Per order')+' · '+money(total/count,2)),t('Média simples das lojas','Simple store average')+' · '+money((105+230/3)/2,2))
      }
      input.oninput=update
      update()
      return el('div','',el('label','modelRange',t('Quantas vezes repetir as três compras da loja 7?','How many times should we repeat store 7’s three orders?'),input),out)
    }
    case 'bridge':{
      const options=el('div','',el('b','',t('Vendas de fevereiro','February sales')+' · '+money(450)))
      const out=el('output')
      const selected=state.events??=new Set()
      function update(){
        const total=450+[...selected].reduce((a,b)=>a+b,0)
        out.replaceChildren(el('b','',money(total)),selected.has(150)?
          t('E04 já faz parte das vendas de fevereiro.','E04 is already in February sales.'):
          total===510?t('✓ Caixa reconciliado.','✓ Cash reconciled.'):t('Falta ajustar ','Remaining adjustment · ')+money(510-total))
      }
      for(const [id,value] of [['E02',80],['E09',-20],['E04',150]]){
        const input=Object.assign(el('input'),{type:'checkbox',value,checked:selected.has(value)})
        input.onchange=()=>{if(input.checked)selected.add(value);else selected.delete(value);update()}
        options.append(el('label','',input,id+' · '+(value>0?'+ ':'− ')+money(Math.abs(value))))
      }
      update()
      return el('div','bridgeModel',options,out)
    }
  }
}

export function mount(b,ctx){
  const {state,signal,execution={}}=ctx
  const node=el('div','workshop modelDesk')
  const visual=el('div','modelBox'),slot=el('div')
  if(b.panel&&b.panel!=='contract')node.append(visual)
  node.append(slot)
  let active
  signal.addEventListener('abort',()=>active?.abort(),{once:true})
  function show(i){
    active?.abort()
    active=new AbortController()
    state.variant=i
    const variant=b.variants?.[i]
    const item=variant?{...b,...variant}:b
    const view=panel(b.panel,i,ctx)
    if(view)visual.replaceChildren(...(selector?[selector,view]:[view]))
    // The first draft belongs to the account. Other scenarios stay independent in this tab.
    const draft=i?(state[i]??={}):state
    const desk=query(item,{...ctx,state:draft,signal:active.signal,
      onBusy:busy=>{if(execution.verify)execution.verify.disabled=busy},
      report:passed=>{
        execution.clear?.()
        ctx.report(passed&&b.assessed)
      }})
    execution.desk=desk
    slot.replaceChildren(desk)
  }
  const selector=b.variants&&tabs(b.variants.map(v=>v.name),state.variant??0,i=>{
    show(i)
    selector.children[i].focus({preventScroll:true})
  })
  show(state.variant??0)
  return node
}
