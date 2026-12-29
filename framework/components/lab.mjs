import {button,el,status} from '../dom.mjs'
import {mount as prose} from './reading.mjs'
import {mount as editor} from './code.mjs'
import {incident,handoff} from './replay.mjs'

export function download(name,content){
  return button('↓ '+name,()=>{
    const a=el('a')
    const data=typeof content==='function'?content():content
    a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/octet-stream'}))
    a.download=name
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  })
}
export function grid(labels,rows){
  const row=(tag,values)=>el('tr','',...values.map(v=>el(tag,'',v??'—')))
  return el('div','sheet',el('table','',el('thead','',row('th',labels)),el('tbody','',...rows.map(r=>row('td',r)))))
}
function switches(labels,state,key,render){
  const group=el('div','options')
  function select(i){
    state[key]=i
    Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    render(i)
  }
  labels.forEach((name,i)=>group.append(button(name,()=>select(i))))
  select(state[key]??0)
  return group
}
function basket({state,t},money){
  const products=[[t('Livro','Book'),70],[t('Estojo','Pencil case'),50],[t('Mochila','Backpack'),80]]
  const items=el('div','goods'),ticket=el('div','ticket')
  function show(i){
    const codes=i?[2]:[0,1]
    items.replaceChildren()
    ticket.replaceChildren(el('strong','','Farol · #'+(1001+i)))
    for(const j of codes){
      const [name,price]=products[j]
      const art=new DOMParser().parseFromString(basketArt(j).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml')
      items.append(el('div','product',art.documentElement,el('b','',name)))
      ticket.append(el('div','purchase',name,el('span','',money(price))))
    }
    ticket.append(el('div','purchase paid','Total',el('b','',money(i?80:120))),el('div','barcode'))
  }
  ticket.setAttribute('aria-live','polite')
  return el('div','workshop',switches(['Ana · 1001','Pedro · 1002'],state,'order',show),el('div','desk',ticket,items))
}
function tableLab(b,{t,state},money){
  const box=el('div','workshop'),table=el('div'),result=status()
  const order=t('Pedido','Order'),line=t('Item','Item'),total=t('Total do pedido','Order total')
  if(b.preset==='tickets')return grid(t(['Reserva','Assento','Preço'],['Booking','Seat','Price']),
    [['F8','A1'],['F8','A2'],['F9','C4'],['G2','A3']].map(r=>[...r,money(30)]))
  if(b.preset==='amounts'){
    const amounts=grid([order,t('Valor do item','Line amount'),total],[[1001,70,120],[1001,50,120],[1002,80,80]])
    box.append(switches(t(['Somar os itens','Somar o total repetido'],['Add line amounts','Add repeated totals']),state,'sum',i=>{
      amounts.querySelectorAll('tr').forEach(r=>Array.from(r.children).forEach((c,j)=>c.classList.toggle('selected',j===i+1)))
      result.textContent=i?'120 + 120 + 80 = '+money(320)+t(' · O pedido 1001 entrou duas vezes.',' · Order 1001 was counted twice.'):
        '70 + 50 + 80 = '+money(200)+t(' · Cada produto entrou uma vez.',' · Each product counted once.')
    }),amounts,result)
    return box
  }
  function draw(){
    const byItem=state.grain
    const sheet=byItem?grid([order,line,'SKU','amount'],[[1001,1,'A',70],[1001,2,'B',50],[1002,1,'C',80]]):
      grid([order,t('Loja','Store'),'amount'],[[1001,'007',120],[1002,'7',80]])
    const selected=state.column?'tr > :first-child':'tbody tr:first-child > *'
    sheet.querySelectorAll(selected).forEach(cell=>cell.classList.add('selected'))
    table.replaceChildren(sheet)
    result.textContent=state.column?(byItem?t('1001 aparece duas vezes. O número do item distingue as linhas.','1001 appears twice. The line number distinguishes the rows.'):t('Cada pedido tem seu próprio código.','Each order has its own ID.')):
      (byItem?t('O livro custa R$ 70. Aqui, amount é o valor de um item.','The book costs $70. Here, amount is the line amount.'):t('A Ana pagou R$ 120. Aqui, amount é o total do pedido.','Ana paid $120. Here, amount is the order total.'))
  }
  box.append(switches(['orders.csv','items.csv'],state,'grain',draw),table,
    switches(t(['Primeira linha','Primeira coluna'],['First row','First column']),state,'column',draw),result)
  return box
}
function studio(b,ctx){
  const {t,state,records,lang}=ctx
  const box=el('div','workshop')
  const paragraph=body=>prose({type:'text',body})
  const python=b.kind==='python',key=b.preset
  if(!ctx.solo&&key.endsWith('warm-1'))box.append(el('p','note',t('Se você já conhece o básico, escolha outra etapa no menu acima. A primeira execução carrega cerca de ','If you know the basics, pick another step above. The first run loads about ')+(python?'17 MB.':'13 MB.')))
  if(!ctx.solo)box.append(el('h3','',b.title))
  box.append(paragraph(b.body))
  if(key==='python-1')box.append(basket(ctx,n=>t('R$ ','$')+n))
  if(key==='sql-1')box.append(grid(['order_id','store_id','amount'],[[1001,'007',120],[1002,'7',80]]))
  if(key==='python-2')box.append(el('pre','tree','/farol/\n  └─ '+t('entrada','input')+'/\n      ├─ orders.csv\n      └─ items.csv'))
  if(key.startsWith('sql-warm'))box.append(grid(['id','amount','canceled'],[[1,15,0],[2,25,1],[3,40,0]]))
  if(key==='sql-2')box.append(el('p','note',t('Depois, tente inserir um preço negativo e leia o erro. Volte a usar VARCHAR e preços positivos para concluir.','Then try a negative price and read the error. Return to VARCHAR and positive prices to finish.')))
  if(key==='audit'){
    const output=records.get('replay:'+lang)?.artifact
    box.append(el('p','note',ctx.solo?t('Esta consulta usa o relatório de referência. No projeto, você pode gerar seu próprio relatório com Python.','This query uses the reference report. In the project you can generate your own report with Python.'):output?t('Você está consultando o relatório gerado pelo seu programa.','You’re querying your program’s report.'):t('Você está usando o relatório de referência. Para consultar a sua versão, conclua a etapa de Python.','You’re using the reference report. Complete the Python step to query your own.')))
    if(output)b={...b,files:{...b.files,'current.json':JSON.stringify(output.state),'history.json':JSON.stringify(output.history),'quarantine.json':JSON.stringify(output.quarantine)}}
  }
  if(b.choices){
    const picker=el('select')
    b.choices.forEach(([dir,arg],i)=>picker.add(new Option(dir+'  ·  '+arg,String(i))))
    picker.value=String(state.choice??0)
    picker.onchange=()=>{state.choice=Number(picker.value);state.invalidate()}
    box.append(el('label','argPicker',t('Pasta atual e argumento','Working directory and argument'),picker))
  }
  if(b.setup)box.append(el('details','reveal',el('summary','',t('Ver esquema','Show schema')),el('pre','tree',b.setup)))
  const content=editor({...b,title:'',type:b.kind},ctx)
  box.append(content)
  if(!key.includes('-warm-'))box.append(el('details','reveal',el('summary','',t('Entender o resultado','How to read the result')),paragraph(b.feedback)))
  if(b.solution)box.append(el('details','reveal',el('summary','',t('Uma solução possível','One possible solution')),el('pre','tree',b.solution)))
  const file=python?(key==='replay'?'ingest.py':t('programa.py','program.py')):t('consulta.sql','query.sql')
  box.append(el('div','options',download(file,()=>state.source??b.starter),...Object.entries(b.files??{}).map(pair=>download(...pair))))
  if(key==='python-4')box.append(el('details','reveal',el('summary','',t('Rodar no computador','Run on your computer')),
    el('p','',t('Salve programa.py na pasta do projeto e orders.csv em entrada. Abra o terminal na pasta do projeto. No Windows, use .venv/Scripts/python.exe na segunda linha.','Save program.py in your project folder and orders.csv in input. Open a terminal in the project folder. On Windows, use .venv/Scripts/python.exe on the second line.')),
    el('pre','tree','python -m venv .venv\n.venv/bin/python '+file+' '+t('entrada','input')+'/orders.csv')))
  return box
}
export function mount(b,ctx){
  const {t}=ctx
  const money=n=>t('R$ ','$')+n
  if(b.kind)return studio(b,ctx)
  if(b.preset==='basket')return basket(ctx,money)
  if(b.preset==='incident')return incident(b,ctx)
  if(b.preset==='handoff')return handoff(b,ctx)
  if(b.preset==='downloads')return el('div','workshop',el('p','note',t('Os arquivos completos incluem outros pedidos. Comece por 1001 e 1002. Importe store_id como texto para manter 007 e 7 separados.','The full files include other orders. Start with 1001 and 1002. Import store_id as text to keep 007 and 7 separate.')),el('div','options',...Object.entries(b.files).map(pair=>download(...pair))))
  return tableLab(b,ctx,money)
}
