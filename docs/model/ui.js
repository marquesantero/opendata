const ModelUI=(()=>{
 const art=`<svg class="coast deskView" viewBox="0 0 320 140" aria-hidden="true">
 <path fill="var(--sky)" d="M0 0h320v140H0z"/>
 <circle class="daylight" cx="75" cy="36" r="20" fill="#ffcb56"/>
 <path class="moonlight" fill="#ffe3a0" d="M71 11a22 22 0 1 0 24 26 22 22 0 0 1-24-26M27 17l3 5 4 2-5 2-2 5-2-5-5-2 5-2Zm82 23h4v4h-4z"/>
 <path fill="var(--bank)" d="M0 42q50 27 100 14t92 5q70 15 128-24v49H0z"/>
 <path fill="var(--sea)" d="M0 63h320v24H0z"/>
 <path fill="var(--deep)" d="M0 86h320v54H0Z"/>
 <path stroke="var(--reflection)" stroke-width="2" d="M58 67h35m-41 5h22m-10 6h24"/>
 <path fill="var(--rock)" d="m180 72 12-8 29-5 33 13Z"/>
 <path fill="var(--limewash)" d="m202 64 4-37h12l5 37Z"/>
 <path fill="#cf5535" d="M205 37h14l1 9h-16Zm-3-14 10-9 10 9Z"/>
 <path fill="#193544" d="M202 24h20v5h-20zm8 30h5v10h-5z"/>
 <path class="deskGull" d="M107 25q9-1 12 5 3-7 11-8m20-7q6 0 8 4 2-6 9-6" fill="none" stroke="var(--deep)" stroke-linecap="round" stroke-width="2"/>
 <path d="M0 86h320v5H0z" fill="#ca935f"/>
 <g stroke="#1f414b" stroke-width="2" stroke-linejoin="round"><path fill="#ef9354" d="m43 78 91-5 93 3 23 54-110 7-120-5Z"/>
 <path fill="#fff8da" d="M51 72q48-10 82 2 22-11 87-5l20 52q-74-5-101 9-47-13-110-6Z"/>
 <path fill="none" d="m133 74 6 56"/><path stroke="#81b9ba" d="M58 83h59m-63 10h66m-70 10h54m-58 10h62"/>
 <path stroke="none" fill="#439689" d="M158 91h13v23h-13zm21-11h13v34h-13z"/><path stroke="none" fill="#f5a046" d="M201 89h13v25h-13z"/>
 <path fill="none" stroke="#f7dea3" stroke-width="7" d="M290 92q24-8 19 9-1 11-19 10"/>
 <path fill="#ffc871" d="M247 82h49l-4 36q-20 11-40 0z"/><ellipse cx="271.5" cy="82" rx="24.5" ry="7" fill="#fff3cd"/><ellipse cx="272" cy="84" rx="19" ry="4" fill="#703d2f"/></g>
 <path class="deskSteam" d="M266 70q5-8 0-15t1-14m11 25q-4-6 0-12" fill="none" stroke="#fff8da" stroke-width="3" stroke-linecap="round"/></svg>`
 const dim=(a,b,c)=>`<div class="modelBand"><div>${a}</div><span>→</span><div>${b}</div><strong>${c}</strong></div>`
 const cases=(d)=>d.item.variants?`<div class="sqTabs modelVariants">${d.item.variants.map((x,i)=>`<button data-variant="${i}" aria-pressed="${i===d.variant}">${x.name}</button>`).join('')}</div>`:''
 function star(i=0){
  const [fact,key,date,measure,desc]=[
   ['f_order','order_id','ordered_on','sales',t('Uma compra válida','One eligible order')],
   ['f_item','order_id + line_id','ordered_on','line_amount',t('Uma posição da compra','One order line')],
   ['f_cash','event_id','posted_on','cash',t('Um lançamento','One posting')]
  ][i]
  return `<div class="sqTabs">${['f_order','f_item','f_cash'].map((k,n)=>`<button data-fact="${n}" aria-pressed="${n===i}">${k}</button>`).join('')}</div>
  <div class="starMap"><div><b>d_store</b>store_id</div><span>1 → N</span><div><b>${fact}</b>${date}<br>store_id</div><span>N ← 1</span><div><b>d_day</b>day_id</div></div>
  <div class="modelKey">${desc} · ${t('Chave','Key')} <code>${key}</code> · ${t('Valor','Amount')} <code>${measure}</code></div>`
 }
 function contract(get){
  const select=(name,opts)=>`<select data-contract="${name}" aria-label="${name}"><option value="">—</option>${opts.map(x=>`<option ${get('model-'+name)===x?'selected':''}>${x}</option>`).join('')}</select>`
  return `<div class="contractForm">${['sales','cash'].map((m,i)=>`<div><b>${i?t('Caixa','Cash'):t('Vendas','Sales')}</b><label>${t('Uma linha por','One row per')}${select(m+'-key',['event_id','order_id','store_id'])}</label><label>${t('Data','Date')}${select(m+'-date',['available_on','ordered_on','posted_on'])}</label></div>`).join('')}<output id="modelReview"></output></div>`
 }
 const bridge=()=>`<div class="bridgeModel"><div><b>${t('Vendas de fevereiro','February sales')} · ${CaseFormat.money(450,lang)}</b>
 <label><input type="checkbox" value="80"> E02 · + ${CaseFormat.money(80,lang)}</label>
 <label><input type="checkbox" value="-20"> E09 · − ${CaseFormat.money(20,lang)}</label>
 <label><input type="checkbox" value="150"> E04 · + ${CaseFormat.money(150,lang)}</label></div><output id="modelSum"></output></div>`
 function panel(d,get){
  const v=d.variant
  let content=''
  switch(d.item.panel){
   case 'compare':content=`<div class="metricPair">${[t('Janeiro','January'),t('Fevereiro','February')].map((month,i)=>`<div><b>${month}</b><strong>${CaseFormat.money([[200,450],[120,510]][v][i],lang)}</strong><i style="width:${[[200,450],[120,510]][v][i]/5.1}%"></i></div>`).join('')}</div>`;break
   case 'dates':content=dim(t('31 jan · Compra','Jan 31 · Order'),t('1 fev · Caixa','Feb 1 · Cash'),'E02 · '+CaseFormat.money(80,lang));break
   case 'delay':content=dim(t('6 fev · Estorno','Feb 6 · Refund'),t('9 fev · Chegada','Feb 9 · Arrival'),'E09 · − '+CaseFormat.money(20,lang));break
   case 'cut':content=dim(t('6 fev · E09','Feb 6 · E09'),v?t('9 fev · Incluído','Feb 9 · Included'):t('8 fev · Ainda ausente','Feb 8 · Missing'),v?'− '+CaseFormat.money(20,lang):'—');break
   case 'star':content=`<div class="modelStar">${star()}</div>`;break
   case 'contract':content=contract(get);break
   case 'span':content=`<div class="modelSpan"><span></span>${(lang?['Jan 30','Jan 31','Feb 1','Feb 2']:['30 jan','31 jan','1 fev','2 fev']).map(x=>`<b>${x}</b>`).join('')}<span>${t('Norte','North')}</span><i style="grid-column:2/${v===1?5:4}"></i><span>${t('Sul','South')}</span><i style="grid-column:${v===2?5:4}/6"></i></div>`;break
   case 'weight':content=`<label class="modelRange">${t('Quantas vezes repetir as três compras da loja 7?','How many times should we repeat store 7’s three orders?')}<input type="range" min="1" max="8" value="1" id="batchCopies"></label><output id="weights"></output>`;break
   case 'bridge':content=bridge();break
  }
  return content?`<div class="modelBox">${cases(d)}${content}</div>`:''
 }
 function mount(d,get,set){
  const button=document.querySelector('#checkProject')
  if(button)button.onclick=()=>{if(!d.busy)review(d,get,button)}
  const box=document.querySelector('.modelBox')
  if(!box)return
  const $=q=>box.querySelector(q)
  box.onclick=e=>{
   if(e.target.dataset.fact!=null){
    $('.modelStar').innerHTML=star(+e.target.dataset.fact)
    $('[data-fact][aria-pressed=true]').focus({preventScroll:true})
   }
  }
  function update(){
   if($('#batchCopies')){
    const n=Number($('#batchCopies').value)
    const br=x=>CaseFormat.money(x,lang,2)
    $('#weights').innerHTML=dim(n+'× · '+(4+3*n)+t(' compras',' orders'),CaseFormat.money((420+230*n),lang),t('Por pedido','Per order')+' · '+br((420+230*n)/(4+3*n)))+t('Média simples das lojas','Simple store average')+' · '+br((105+230/3)/2)
   }
   if($('#modelReview')){
    const fields=[...box.querySelectorAll('select')]
    const answers=['order_id','ordered_on','event_id','posted_on']
    const error=fields.findIndex((f,i)=>f.value&&f.value!==answers[i])
    $('#modelReview').textContent=error>=0?[t('Uma loja pode ter vários pedidos. Qual chave identifica uma compra?','Which key identifies a single purchase?'),t('Use a data em que o pedido foi feito.','Use the purchase date.'),t('Um pedido pode ter vários lançamentos.','One order can have several postings.'),t('O dia da chegada determina o corte. Qual é a data do lançamento?','Arrival determines visibility. Which date is the posting date?')][error]:fields.every(f=>f.value)?t('✓ Chaves e datas conferem. Registre as demais regras nas notas.','✓ Keys and dates match. Record remaining rules in your notes.'):t('Escolha a chave e a data de cada medida.','Choose each measure’s key and date.')
   }
   if($('#modelSum')){
    const selected=[...box.querySelectorAll('input:checked')].map(x=>+x.value)
    const total=450+selected.reduce((a,b)=>a+b,0)
    $('#modelSum').innerHTML=`<b>${CaseFormat.money(total,lang)}</b>${selected.includes(150)?t('E04 já faz parte das vendas de fevereiro.','E04 is already in February sales.'):total===510?t('✓ Caixa reconciliado.','✓ Cash reconciled.'):t('Falta ajustar ','Remaining adjustment · ')+CaseFormat.money(510-total,lang)}`
   }
  }
  box.oninput=e=>{if(e.target.dataset.contract)set('model-'+e.target.dataset.contract,e.target.value);update()}
  update()
 }
 async function review(d,get,button){
  const report=document.querySelector('#modelChecks')
  const record=Learning.assess('P04','delivery')
  const lines=[]
  let passed=true
  const add=(ok,title,step)=>{
   passed=passed&&ok
   const b=document.createElement('button')
   b.dataset.sqlStep=step
   b.textContent=(ok?'✓ ':'△ ')+title+' ↗'
   lines.push(b)
   report.replaceChildren(...lines)
  }
  const fields=['sales-key','sales-date','cash-key','cash-date']
  const expected=['order_id','ordered_on','event_id','posted_on']
  add(fields.every((x,i)=>get('model-'+x)===expected[i]),t('Chaves e datas das duas métricas','Keys and dates for both metrics'),0)
  add(!!get('model-contract'+lang).trim(),t('Notas dos contratos','Contract notes'),0)
  add(!!get('model-handoff'+lang).trim(),t('Mensagem à diretoria','Message to management'),3)
  button.disabled=d.busy=true
  const control=document.querySelector('.sqlCourse [data-sql="run"]')
  control.disabled=true
  button.textContent=t('Conferindo consultas…','Checking queries…')
  try{
   for(const [i,item] of d.list.entries()){
    const sql=get('P04-'+i,item.sql)
    const res=await SqlEngine.run({sql,files:sqlFiles,setup:SqlLessons.setup+'\n'+item.extra})
    if(!report.isConnected)return
    add(res.kind==='result'&&SqlCourse.matches(item.expected,res.result,sql,item),'SQL · '+item.label,i)
   }
   record(passed)
  }finally{
   button.disabled=d.busy=false
   control.disabled=false
   button.textContent=t('Verificar projeto','Check project')
  }
 }

 function delivery(file,csvFiles){
  return `<section class="handoff"><h3>${t('Entrega do projeto','Project submission')}</h3><p>${t('Revise seus quatro rascunhos antes de entregar. Guarde o SQL e os três CSVs juntos. O relatório inclui suas escolhas e notas.','Review all four drafts before handing them in. Keep the SQL file and the three CSVs together. Your report contains your choices and notes.')}</p><button id="checkProject" class="action">${t('Verificar projeto','Check project')}</button><div id="modelChecks" role="status"></div><p>${t('A conferência executa seus quatro rascunhos e verifica se as notas foram preenchidas. Use os links para rever cada etapa.','The check runs all four drafts and checks that you entered notes. Use the links to revisit each step.')}</p><div class="downloads">${file('model-sql' ,'P04.sql')+file('model-report','P04.md')+csvFiles()}</div><details><summary>${t('Revisar a resposta','Review your response')}</summary><p>${fieldCases[3][2+lang]}</p></details></section>`
 }
 function exportFile(key,d,get){
  if(key==='model-sql')return ['P04.sql',[SqlLessons.setup,d.item.extra,...d.list.map((x,i)=>{
   const sql=get('P04-'+i,x.sql).trim()
   return '-- '+x.title+'\n'+sql+(sql.endsWith(';')?'':'\n;')
  })].join('\n\n')]
  const empty=t('Pendente','Incomplete')
  return ['P04.md',['# '+unitText(d.units[d.n])[0],...['sales','cash'].map(m=>'## '+m+'\n\n'+(get('model-'+m+'-key')||empty)+' · '+(get('model-'+m+'-date')||empty)),get('model-contract'+lang,empty),'## '+t('Modelo de dados','Data model'),'```mermaid\nerDiagram\n    d_store ||--o{ f_order : store_id\n    d_store ||--o{ f_cash : store_id\n    d_store ||--o{ f_item : store_id\n    d_day ||--o{ f_order : ordered_on\n    d_day ||--o{ f_cash : posted_on\n    d_day ||--o{ f_item : ordered_on\n```','## '+d.item.title,get('model-handoff'+lang,empty)].join('\n\n')]
 }
 return {art,panel,mount,delivery,exportFile}
})()
