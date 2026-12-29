import {el,button,status} from '../dom.mjs'

function receipt(b,{lang,t,state}){
  const money=new Intl.NumberFormat(lang==='en'?'en-US':'pt-BR',{
    style:'currency',currency:lang==='en'?'USD':'BRL',maximumFractionDigits:0
  })
  const format=n=>money.format(n)
  const total=b.orders.reduce((v,o)=>v+o.amount,0)
  const shop=el('div','ticket',el('strong','',b.store))
  for(const o of b.orders)shop.append(el('div','purchase',el('span','','#'+o.code),el('b','',format(o.amount))),el('div','items',o.items.join(' + ')))
  shop.append(el('div','purchase paid',t('Pago','Paid'),el('b','',format(total))),el('div','barcode'))
  const body=el('tbody'),foot=el('tfoot'),message=status()
  const table=el('table','bill',el('thead','',el('tr','',el('th','',t('Pedido','Order')),el('th','',t('Item','Item')),el('th','',t('Valor','Amount')))),body,foot)
  table.setAttribute('aria-label',t('Linhas do relatório','Report rows'))
  const controls=el('div','switch')
  function change(items){
    state.items=items
    Array.from(controls.children).forEach((x,i)=>x.setAttribute('aria-pressed',String(i===Number(items))))
    body.replaceChildren()
    let sum=0
    for(const order of b.orders){
      const rows=items?order.items:['—']
      rows.forEach((name,i)=>{
        body.append(el('tr',i?'repeated':'',el('td','','#'+order.code),el('td','',name),el('td','',format(order.amount))))
        sum+=order.amount
      })
    }
    const label=el('th','',t('Soma','Sum'))
    label.colSpan=2
    foot.replaceChildren(el('tr','',label,el('td','',format(sum))))
    message.textContent=sum===total?t('A soma confere com o caixa.','The total matches the till.'):
      t('O relatório mostra '+format(sum-total)+' a mais.','The report is '+format(sum-total)+' too high.')
  }
  controls.append(button(t('Por pedido','By order'),()=>change(false)),button(t('Por item','By item'),()=>change(true)))
  change(state.items??true)
  return el('section','desk',shop,el('div','report',controls,table,message))
}

function dataset(b,{lang,t,state}){
  const search=el('input'),body=el('tbody'),row=el('tr'),count=status()
  search.type='search'
  search.placeholder=t('Filtrar linhas','Filter rows')
  search.setAttribute('aria-label',search.placeholder)
  search.value=state.filter??''
  search.oninput=()=>{state.filter=search.value;draw()}
  const collator=new Intl.Collator(lang,{numeric:true})
  function draw(){
    const rows=b.rows.filter(values=>values.some(v=>String(v).toLowerCase().includes(search.value.trim().toLowerCase())))
    if(state.sort!==undefined)rows.sort((a,c)=>{
      const x=a[state.sort],y=c[state.sort]
      return (typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x),String(y)))*state.direction
    })
    Array.from(row.children).forEach((th,i)=>{
      const on=state.sort===i
      th.setAttribute('aria-sort',on?(state.direction>0?'ascending':'descending'):'none')
      th.firstChild.textContent=b.columns[i]+(on?(state.direction>0?' ↑':' ↓'):' ↕')
    })
    body.replaceChildren(...rows.map(r=>el('tr','',...r.map(v=>el('td','',String(v))))))
    count.textContent=rows.length+t(' de ',' of ')+b.rows.length+t(' linhas',' rows')
  }
  b.columns.forEach((name,i)=>row.append(el('th','',button(name,()=>{
    state.direction=state.sort===i?-state.direction:1
    state.sort=i
    draw()
  }))))
  draw()
  const table=el('table','',el('caption','',b.title),el('thead','',row),body)
  return el('section','dataset',el('div','options',search,count),el('div','scrollTable',table))
}
export function mount(b,ctx){
  return b.type==='receipt'?receipt(b,ctx):dataset(b,ctx)
}
