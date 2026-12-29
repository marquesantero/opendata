const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog'), input=$('input')
let lang=0,id='home',joined=true,answer={}
const t=(a,b)=>lang?b:a
const arrow='<svg class="arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const logo='<svg width="37" height="38" viewBox="0 0 40 40" aria-hidden="true"><path fill="#202d58" d="M1 13 20 3l19 10-19 10zM1 20l6-3 13 7 13-7 6 3-19 10z"/><path fill="#3655ee" d="M1 27l6-3 13 7 13-7 6 3-19 10z"/><path fill="#53e7c6" d="M12 13l8-4 8 4-8 4z"/></svg>'
const tones=['var(--tone1)','var(--tone2)','var(--tone3)','var(--tone4)']
const topKeys=['base','lab','library','platforms']
const paths=Object.fromEntries(Object.entries(modulesByCourse).map(([key,d])=>[key,d.source.map(path=>path.split('/')[0])]))
const portalRepo='https://github.com/marquesantero/opendata'
const git=()=>'https://github.com/marquesantero/'+t('Cursos','DataCourses')
const url=k=>'#/'+t('pt','en')+'/'+k
function icon(i){
 const cube=(x,y,a,b,c)=>'<g transform="translate('+x+' '+y+')"><path fill="'+a+'" d="m0 0 19-10L38 0 19 10Z"/><path fill="'+b+'" d="M0 0v21l19 10V10Z"/><path fill="'+c+'" d="M19 10v21l19-10V0Z"/></g>'
 const drawings=[
 cube(8,40,'var(--icon-top,#fff)','var(--icon-left,#849fff)','var(--icon-right,#3a62e5)')+cube(48,40,'var(--icon-top,#cde1ff)','var(--icon-left,#6589f8)','var(--icon-right,#234ad2)')+cube(28,9,'var(--icon-top,#f4fbff)','var(--icon-left,#a8c4ff)','var(--icon-right,#3c63ef)'),
 '<path fill="var(--icon-lab,#ae88ff)" d="m10 49 34-18 45 22v8L55 79 10 57Z"/><path fill="var(--icon-top,#e7dbff)" d="m10 49 34-18 45 22-34 18Z"/><path fill="var(--icon-top,#fff)" d="M40 11h22v5h-4v16l15 21c3 10-49 10-45 0l16-21V16h-4Z"/><path fill="var(--icon-lab,#9766ee)" d="M38 42q8-5 13 0t13 0l9 11c3 10-49 10-45 0Z"/><circle cx="48" cy="48" r="2" fill="var(--icon-top,#fff)"/><circle cx="55" cy="37" r="2" fill="var(--icon-lab,#b498fd)"/>',
 '<path fill="var(--icon-books,#ff9f52)" d="m10 24 31-16 46 22v33L55 79 10 56Z"/><path fill="#fff3cc" d="m10 24 31-16 46 22-32 17Z"/><path fill="var(--icon-top,#fff)" d="m55 47 32-17v33L55 79Z"/><path d="m10 35 45 23 32-17M10 45l45 23 32-17M55 47v32M27 23l26 13m-15-18 21 10" fill="none"/>',
 '<path fill="var(--icon-db,#96e5c4)" d="m7 52 40-20 44 21-40 22Z"/><path fill="var(--icon-db,#3eba94)" d="m7 52 44 23 40-22v6L51 82 7 58Z"/><path fill="var(--icon-db,#69d4ad)" d="M24 17v35c1 15 51 15 51 0V17Z"/><ellipse cx="49.5" cy="17" rx="25.5" ry="11" fill="var(--icon-top,#effff8)"/><path d="M24 29c0 15 51 15 51 0M24 41c0 15 51 15 51 0" fill="none"/><path d="M34 34v4m0 8v4m0-27v3" stroke="var(--icon-top,#fff)" stroke-width="3"/>']
 return '<svg class="ico" viewBox="0 0 100 85" stroke="#16254b" stroke-width="2.3" stroke-linejoin="round" aria-hidden="true">'+drawings[i]+'</svg>'
}
function diagram(){
 const out=joined?320:200, a='var(--order-a)',b='var(--order-b)',c='var(--order-c)'
 const node=(x,y,name,value,color)=>`<g transform="translate(${x} ${y})"><rect x="0" y="7" width="135" height="66" rx="8" fill="var(--chart-edge)" stroke="${color}" stroke-width="2"/><rect width="135" height="65" rx="8" stroke="var(--chart-edge)" stroke-width="1.5" fill="${color}"/><text x="14" y="23" font-size="15" font-weight="600">${name}</text><text x="13" y="50" font-size="24" font-weight="700">${CaseFormat.money(value,lang)}</text></g>`
 const flow=(d,color,time)=>`<path d="${d}" fill="none" stroke="var(--chart-line)" stroke-width="2.5"/>`+(matchMedia('(prefers-reduced-motion: reduce)').matches?'':`<circle r="4.5" fill="${color}"><animateMotion dur="${time}s" path="${d}" repeatCount="indefinite"/></circle>`)
 const rows=joined?[[40,'A',120,a],[150,'B',120,c],[260,'C',80,b]]:[[95,'1001',120,a],[206,'1002',80,b]]
 return `<svg viewBox="0 0 610 378" role="img" aria-label="${t('Dois pedidos, ','Two orders, ')+(joined?t('três linhas','three rows'):t('duas linhas','two rows'))+' · '+CaseFormat.money(out,lang)}" font-family="Space,Arial" fill="var(--chart-ink)">
 <g fill="var(--chart-copy)" font-size="17" font-weight="500" text-anchor="middle"><text x="93" y="23">${t('Pedidos','Orders')}</text><text x="316" y="23">${joined?t('Por item','By item'):t('Por pedido','By order')}</text><text x="536" y="23">${t('Soma','Total')}</text></g>
 ${rows.map(([y,n,v,col],j)=>flow('M160 '+(v===120?128:239)+' C210 '+(v===120?128:239)+' 196 '+(y+33)+' 248 '+(y+33),col,1.7+j*.25)+flow('M383 '+(y+33)+' C440 '+(y+33)+' 408 184 470 184',col,2+j*.2)).join('')}
 ${node(25,95,'#1001',120,a)+node(25,206,'#1002',80,b)}
 ${rows.map(([y,n,v,col])=>node(248,y,joined?'#'+(v===120?1001:1002)+'  /  '+n:'#'+n,v,col)).join('')}
 <g transform="translate(465 133)"><rect y="9" width="137" height="102" rx="10" fill="var(--chart-edge)" stroke="var(--chart-edge)" stroke-width="2"/><rect width="137" height="102" rx="10" stroke="var(--chart-edge)" stroke-width="1.5" fill="var(--total)"/><text x="68" y="37" fill="var(--chart-ink)" text-anchor="middle" font-size="17">SUM</text><text x="68" y="76" text-anchor="middle" font-size="32" font-weight="700">${CaseFormat.money(out,lang)}</text></g>
 <text x="308" y="363" font-size="18" fill="var(--chart-copy)" text-anchor="middle">${joined?t('3 linhas · O pedido 1001 se repete','3 rows · Order 1001 appears twice'):t('2 linhas · Uma por pedido','2 rows · One per order')}</text></svg>`
}
function catalog(){
 const p={}
 const add=(k,parent,title,summary,keys='',related=[],ex='')=>p[k]={parent,title,summary,keys,related,ex}
 add('lab',null,t('Laboratório','Lab'),t('Descubra por que uma venda foi contada duas vezes ou faça consultas com dados públicos.','Find out why a sale was counted twice or query public datasets.'),'',['join','money','replay'])
 add('courses',null,t('Cursos','Courses'),t('Abra os notebooks no Databricks para executar exemplos, resolver exercícios e conferir as soluções.','Open the notebooks in Databricks to run examples, try exercises and check your answers.'),'',['model','quality','ingest','sql'])
 add('grain','base',t('O que uma linha representa?','What does one row represent?'),t('Uma linha pode ser um pedido inteiro ou só um item dele. Essa diferença define a granularidade.','A row can stand for an entire order or one of its items. This is the grain of the data.'),'grain granularidade chave cardinalidade',['join','model'],t('Imagine um pedido de R$ 120 com dois itens. Na tabela de pedidos, o código 1001 aparece uma vez. Na tabela de itens, aparece duas. Para somar a receita, você precisa contar o total de cada pedido uma única vez.','Imagine a $120 order with two items. Order 1001 appears once in the orders table and twice in the items table. For revenue, count each order total exactly once.'))
 add('check','base',t('Conciliação por chave','Reconciliation by key'),t('Como verificar se o dinheiro foi registrado no pedido certo?','How can you tell whether each payment was credited to the right order?'),'qualidade reconciliation conciliacao',['money','quality'],t('Compare primeiro quais pedidos aparecem em cada fonte. Depois, confira o valor por pedido. Se um recebeu R$ 10 a mais e outro R$ 10 a menos, a soma geral esconde as duas divergências.','First compare the set of order IDs in each source. Then compare amounts per order. An extra $10 on one and a missing $10 on another cancel out in the total.'))
 add('repeat','base',t('Idempotência','Idempotency'),t('O que deve acontecer quando o mesmo lote chega duas vezes?','What should happen if the same batch arrives twice?'),'reprocessar reprocessamento duplicado replay backfill',['replay','ingest'],t('Uma operação idempotente produz o mesmo estado de negócio quando repetida com a mesma entrada. Um pagamento reenviado deve contar só uma vez. Para isso, precisamos distinguir uma repetição de um novo pagamento legítimo.','Repeating an idempotent operation with the same input leaves the business state unchanged. A retried payment should count once. You need to distinguish a retry from a new payment.'))
 add('join','lab',t('Como R$ 200 viraram R$ 320?','How did $200 become $320?'),t('Dois pedidos, três itens. Depois do JOIN, a soma das vendas aumentou. De onde vieram os R$ 120 a mais?','Two orders, three items. The sales total went up after the JOIN. Where did the extra $120 come from?'),'fanout join receita duplicada duplicou dobrou double counting revenue doubled granularidade cardinalidade',['money','grain','sql'])
 add('money','lab',t('O total bateu. Você libera o lote?','The totals match. Would you release the batch?'),t('O extrato é a referência. Para publicar, cada pedido precisa ter o mesmo valor nas duas fontes.','The bank statement is the reference. Each order must match across both sources before release.'),'pagamentos conciliação simulado reconciliation',['check','quality'])
 add('replay','lab',t('O mesmo evento chegou de novo','The same event arrived twice'),t('O pagamento E07 de R$ 50 já entrou no saldo. A origem reenviou E07 com a mesma versão e o mesmo conteúdo.','Payment E07 for $50 has already been credited. The source resent E07 with the same version and payload.'),'idempotência replay reprocessar backfill',['repeat','ingest'])
 add('db','platforms','Databricks',t('Você pode começar pelo navegador. Para executar os notebooks, use um workspace do Databricks.','Start in your browser. You’ll need a Databricks workspace to run the notebooks.'),'spark sql pyspark delta lake',['ingest','sql','quality','model'])
 add('sql','courses',t('Databricks SQL na prática','Advanced Databricks SQL in Practice'),t('Entenda um JOIN que multiplica a receita e aprenda a trabalhar com Delta Lake, CDC e planos de execução.','Trace a JOIN that inflates revenue and work with Delta Lake, CDC and query plans.'),'fanout advanced sql join',['join','grain'],t('Requer familiaridade com SQL, CTEs e funções de janela. Prepare os dados no módulo 0 e abra a seção 2.07 para reproduzir a diferença entre R$ 200 e R$ 320.','You should know SQL, CTEs and window functions. Run module 0, then open section 2.07 to reproduce the difference between $200 and $320.'))
 add('model','courses',t('Modelagem de dados e métricas no Databricks','Data Modeling and Metrics with Databricks'),t('Investigue por que Vendas e Financeiro publicam números diferentes para o mesmo mês.','Find out why Sales and Finance report different figures for the same month.'),'métricas fact dimension modelagem caixa vendas',['grain','check'],t('É preciso saber agrupar e juntar tabelas em SQL. No módulo 0, escolha um schema de laboratório. Compare a data do pedido no módulo 1 com a movimentação financeira no módulo 3.','You should know how to join tables and group rows in SQL. Choose a practice schema in module 0. Compare order dates in module 1 with cash flow in module 3.'))
 add('quality','courses',t('Qualidade de dados na prática','Data Quality in Practice'),t('Concilie pagamentos, calibre thresholds e calcule quanto custa validar de menos ou em excesso.','Reconcile payments, calibrate thresholds and measure the costs of too few or too many checks.'),'data quality tax contratos qualidade',['money','check'],t('Use o notebook principal de SQL. Depois da preparação, estude conciliação no módulo 5, Data Quality Tax no 7 e thresholds no 10. Os laboratórios de PySpark são opcionais.','Start with the main SQL notebook. After setup, see module 5 for reconciliation, 7 for Data Quality Tax and 10 for thresholds. The PySpark labs are optional.'))
 add('ingest','courses',t('Ingestão de dados no Databricks com SQL e PySpark','Data Ingestion with Databricks SQL and PySpark'),t('Receba arquivos, reprocesse lotes e publique uma tabela de pedidos com histórico de mudanças.','Ingest files, replay batches and publish an orders table with change history.'),'reprocessar reprocessamento idempotencia CDC pipeline jobs bundles',['repeat','replay'],t('Escolha a trilha SQL ou PySpark no guia do curso. Preserve a estrutura das pastas. Para reprocessamento, veja os módulos 5, 7 e 8. Os módulos 11 a 13 tratam de jobs e deploy.','Choose SQL or PySpark in the course guide. Keep the folder structure intact. For replay, see modules 5, 7 and 8. Modules 11 to 13 cover jobs and deployment.'))
 extendCatalog(p,add,t,lang)
 add('map','base',t('Mapa da formação','Curriculum map'),t('Veja o que você vai aprender em cada área e quais aulas fazer primeiro.','See what each area covers and which lessons to take first.'),'roadmap currículo curriculum')
 add('grade','base',t('Grade curricular','Curriculum'),t('Você começa com os pedidos da loja Farol e aprende a trabalhar com os dados em Python e SQL. No projeto final, investiga uma diferença no caixa e orienta a equipe do próximo turno.','Start with orders from Farol and work with the data in Python and SQL. In the final project, you’ll investigate a cash discrepancy and brief the next shift.'),'formação currículo syllabus projetos')
 const learningSummary=typeof Learning!=='undefined'&&Learning.book
  ?t('Veja seu progresso e retome as aulas.','Check your progress and resume your lessons.')
  :globalThis.customElements?.get('academy-enrollment')
   ?t('Entre para salvar seu progresso.','Sign in to save your progress.')
   :t('Acesse as aulas sem cadastro.','Take lessons without signing up.')
 add('learning','base',t('Meu aprendizado','My learning'),learningSummary,'progresso progress')
 p.base.related.unshift('grade','learning','map')
 return p
}
function rows(keys,step=false){
 const p=catalog()
 return keys.map((k,i)=>`<a class="row" href="${url(k)}${step?"/"+id:""}">${step?'<span class="routebadge" aria-hidden="true">'+(i+1)+'</span>':''}<div>${step?'<small>'+t('Passo ','Step ')+(i+1)+'</small>':''}<h3>${p[k].title}</h3><p>${p[k].summary}</p></div>${arrow}</a>`).join('')
}
const cta=(k,title)=>`<a class="btn" href="${url(k)}">${title}${arrow}</a>`
const title=s=>'<div class="titles"><h2>'+s+'</h2></div>'
function hero(){
 const d=catalog().join
 return `<section class="hero"><div class="copy"><span class="live">${id==='home'?t('Experimento em destaque','Featured experiment'):t('Simulação de um JOIN','JOIN simulation')}</span><h1>${d.title}</h1><p>${d.summary}</p>${id==='home'?cta('join',t('Investigar o caso','Investigate the case')):cta('grain',t('O que é granularidade?','What is data grain?'))}</div>
 <div class="scene" aria-live="polite">${diagram()}<div class="switch" aria-label="JOIN"><button data-join="0" aria-pressed="${!joined}">${t('Antes do JOIN','Before the JOIN')}</button><button data-join="1" aria-pressed="${joined}">${t('Depois do JOIN','After the JOIN')}</button></div></div></section>`
}
function themeControl(){
 const label=t('Escolher tema','Choose theme')
 const choices=[
  ['light',t('Claro','Light'),'#ade0e6','#479fa9','#17505b',
   '<circle cx="15" cy="13" r="8" fill="#fff6da"/><circle cx="15" cy="13" r="6" fill="#ffb02b"/><path d="M29 12q3-2 5 1 0-3 4-4m1-3q2-1 3 1 0-2 2-2" fill="none" stroke="#204452" stroke-width="1.5"/>'],
  ['dark',t('Escuro','Dark'),'#35313b','#665651','#231e20',
   '<path fill="#ffebbc" d="M40 5a9 9 0 1 0 6 12q-11 1-6-12ZM12 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1Zm10 5 1 2 2 1-2 .5-1 2-1-2-2-.5 2-1Z"/>'],
  ['pink',t('Rosa','Pink'),'#ffc3d5','#de7797','#90335e',
   '<circle cx="27" cy="17" r="10" fill="#fff0c6"/><path d="M7 13h14m13 2h14M16 9h8" stroke="#fff7ee" stroke-width="1.6" stroke-linecap="round"/>']
 ]
 const options=choices.map(([key,name,sky,sea,coast,detail])=>`<button type="button" data-choice-theme="${key}">
  <svg viewBox="0 0 54 30" aria-hidden="true">
   <rect x="1" y="1" width="52" height="28" rx="14" fill="${sky}" stroke="var(--control)" stroke-width="1.2"/>
   ${detail}
   <path fill="${sea}" d="M3 19q10-6 18-1t15 0q7-5 15 0Q48 28 39 28H15Q6 28 3 19Z"/>
   <path fill="${coast}" d="M6 22q8-4 15 0t15 0q8-4 13-1Q45 28 39 28H15Q9 28 6 22Z"/>
  </svg>${name}</button>`).join('')
 return `<details class="themeSwitch"><summary data-label="${label}"><svg aria-hidden="true"></svg></summary>
  <div class="themeChoices" role="group" aria-label="${label}">${options}</div></details>`
}
function closeThemes(restoreFocus=false){
 const menu=document.querySelector('.themeSwitch[open]')
 if(!menu)return
 menu.open=false
 if(restoreFocus)menu.querySelector('summary').focus({preventScroll:true})
}
function home(p){
 const subtitles=[t('Escolha uma trilha ou siga a grade completa.','Choose a learning path or follow the full curriculum.'),t('Execute código e teste soluções no navegador.','Run code and test your ideas in the browser.'),t('Consulte conceitos e encontre cursos e notebooks.','Look up concepts, courses and notebooks.'),t('Veja exemplos em Python, PostgreSQL, Spark e Databricks.','See examples in Python, PostgreSQL, Spark and Databricks.')]
 return hero()+ '<div class="entryLesson"><div class="coastPanel">'+coast()+'</div><span>'+t('É sua primeira aula?','First lesson?')+'</span><a href="'+courseLink('01.01')+'">'+t('Comece com duas compras na loja Farol','Start with two purchases at Farol')+' →</a></div>' +'<div class="shelf">'+topKeys.map((k,i)=>`<a class="tile" href="${url(k)}">${icon(i)}${arrow}<h3>${p[k].title}</h3><p>${subtitles[i]}</p></a>`).join('')+'</div>'+title(t('Por onde começar?','Where should I start?'))+rows(['start','grade','map'])
}
function quiz(k){
 const qs={
 join:[t('Como somar os pedidos com itens sem contar o mesmo pedido duas vezes?','How can you total orders that have items without counting any order twice?'),[t('Somar só valores diferentes','Sum only distinct amounts'),t('Contar cada pedido uma vez','Count each order once')],1,[t('Imagine dois pedidos de R$ 120. Somar valores distintos daria R$ 120 em vez de R$ 240. O que identifica uma venda é o pedido.','Imagine two orders worth $120 each. DISTINCT on the amount only counts $120. Use the order ID to identify a sale.'),t('Na lista de itens, mantenha apenas um registro por código de pedido antes de juntar as tabelas. Assim cada venda entra uma vez. Em SQL, você também pode usar um semi join.','Join orders with the distinct order IDs from the items table. Each order counts once. A semi join also works here.')]],
 money:[t('Banco e loja somam R$ 200','Bank and store both total $200'),[t('Liberar','Release'),t('Bloquear','Block')],1,[t('Confira o pedido 101. O total certo pode esconder duas diferenças.','Check order 101. Matching totals can hide two discrepancies.'),t('O pedido 101 está R$ 10 acima do extrato e o 102 está R$ 10 abaixo. No total, os erros se anulam.','Order 101 is $10 over and order 102 is $10 under. The errors cancel out in the total.')]],
 replay:[t('Qual deve ser o efeito no saldo?','What should happen to the balance?'),[t('Manter o saldo','Leave it unchanged'),t('Somar R$ 50','Add $50')],0,[t('O evento já foi contabilizado. Você pode registrar a nova tentativa sem gerar outro crédito.','The event was already counted. Log the retry without crediting the payment again.'),t('Isso contaria duas vezes o mesmo pagamento. Examine o ID e a versão antes de atualizar o saldo.','That counts one payment twice. Check the ID and version before updating the balance.')]]
 }
 const a=tasks[k]
 const [question,choices,correct,why]=a?[a[4+lang],a[6+lang],a[8],a[9+lang]]:qs[k],x=answer[k]
 return `<section class="topic"><h2>${question}</h2>${k==='money'?'<div class="demo"><div><span>'+t('Pedido','Order')+'</span><b>#101</b><b>#102</b></div><div><span>'+t('Banco','Bank')+'</span><b>'+CaseFormat.money(110,lang)+'</b><b>'+CaseFormat.money(90,lang)+'</b></div><div><span>'+t('Loja','Store')+'</span><b>'+CaseFormat.money(120,lang)+'</b><b>'+CaseFormat.money(80,lang)+'</b></div></div>':''}<div class="quiz">${choices.map((c,j)=>`<button data-choice="${j}" aria-pressed="${x===j}">${c}</button>`).join('')}</div><div class="feedback" role="status">${x===undefined?'':'<strong>'+(x===correct?t('Acertou! ','Correct! '):t('Tente de novo. ','Try again. '))+'</strong>'+why[x]}</div></section>`
}
let activeTrack=null
function sectionOf(key,p){
 while(p[key]?.parent)key=p[key].parent
 return key
}
function crumbs(p){
 const links=['<a href="'+url('home')+'">'+t('Início','Home')+'</a>']
 let key=p[id].parent
 const levels=[]
 while(key){levels.unshift('<a href="'+url(key)+'">'+p[key].title+'</a>');key=p[key].parent}
 if(!levels.length)levels.push(p[id].title)
 return '<div class="crumb">'+[...links,...levels].join(' / ')+'</div>'
}
function trackGuide(p){
 if(tracks[id]){
  const a=tracks[id]
  return '<div class="guide"><b>'+t('Antes de começar','Before you start')+'</b><p>'+a[4+lang]+'</p><b>'+t('Para concluir','To finish')+'</b><p>'+a[7+lang]+'</p>'+Study.quick(id)+'</div>'+title(t('Passo a passo','Steps'))
 }
 if(!activeTrack)return ''
 const list=tracks[activeTrack][6],i=list.indexOf(id),k=list[i+1]
 return '<div class="guide"><a href="'+url(activeTrack)+'">'+p[activeTrack].title+' · '+t('Etapa ','Step ')+(i+1)+' / '+list.length+'</a><div class="steps">'+list.map((x,j)=>'<a href="'+url(x)+'/'+activeTrack+'" '+(i===j?'aria-current="step"':'')+'>'+p[x].title+'</a>').join('')+'</div>'+(k?'<a class="btn" href="'+url(k)+'/'+activeTrack+'">'+t('Continuar','Continue')+arrow+'</a>':'<b>'+t('Para concluir, responda com suas palavras','To finish, explain in your own words')+'</b><p>'+tracks[activeTrack][7+lang]+'</p>'+cta('base',t('Ver outras trilhas','View other paths')))+'</div>'
}
function mountIndex(k){
 const details=main.querySelector('.modules')
 const summary=document.createElement('summary'),intro=document.createElement('p')
 const {modules}=modulesByCourse[k]
 summary.textContent=t('Ver os ','Browse all ')+modules.length+t(' módulos',' modules')
 intro.textContent=t('Procure o número do módulo no notebook. Para praticar aqui, abra a aula ao lado.','Find the module by number in the notebook. To practice here, open the lesson next to it.')
 details.append(summary,intro)
 for(const m of modules){
  const row=document.createElement('div'),label=document.createElement('b'),link=document.createElement('a')
  const key=Study.companion(k,m[0])
  row.id='m'+m[0]
  label.textContent=m[0]+' · '+m[lang+1]
  link.href=courseLink(key)
  link.textContent=t('Rever ','Review ')+key+' ↗'
  row.append(label,link)
  details.append(row)
 }
}
function sample(k){
 const a=toolsByTopic[k]
 if(!a)return ''
 return '<div class="sample">'+(k==='sqlguide'?'<a class="pyStart" href="'+courseLink('03.01')+'">'+t('Executar SQL no navegador','Run SQL in your browser')+' ↗</a>':'')+(k==='python'?'<a class="pyStart" href="'+courseLink('02.01')+'">'+t('Praticar Python no navegador','Practice Python in your browser')+' ↗</a>':'')+(a[5]?'<pre><code>'+a[5]+'</code></pre><p>'+t('Resultado esperado','Expected result')+' · <code>'+a[6]+'</code></p>':'')+'<a href="'+a[7]+'" target="_blank" rel="noopener">'+t('Documentação oficial','Official documentation')+' ↗</a></div>'
}
function inside(p){
 const d=p[id],course=paths[id]
 const crumb=crumbs(p)
 const labels={sql:t('Avançado','Advanced'),quality:t('Intermediário a avançado','Intermediate to advanced'),model:t('SQL intermediário','Intermediate SQL'),ingest:'SQL · PySpark'}
 const index=topKeys.indexOf(sectionOf(id,p))
 const head=(course?'<div class="pill">Databricks · '+t('Curso complementar','Optional course')+' · '+labels[id]+'</div>':'')+'<h1>'+d.title+'</h1><p class="lead">'+d.summary+'</p>'
 const panel=d.ex?`<section class="topic"><h2>${course?t('Por onde começar','Getting started'):toolsByTopic[id]?t('No seu ambiente','In your environment'):t('Um exemplo','An example')}</h2><p>${d.ex}</p>${sample(id)}${course?`<a class="btn" href="${git()}/tree/main/${course[lang]}/" target="_blank" rel="noopener">${t('Abrir curso no GitHub','Open course on GitHub')} ↗</a>`:''}</section>`:''
 const db=id==='db'?'<div class="topic"><h2>'+t('Primeira execução','First run')+'</h2><p>'+t('Leia o guia do curso antes de importar o notebook. Use um schema separado para os exercícios que criam tabelas. Se o desafio é reprocessar arquivos, comece por Ingestão.','Read the course guide before importing the notebook. Use a separate schema for exercises that create tables. Start with Ingestion if you need to replay files.')+'</p></div>':''
 const bridge=id==='library'?'<p class="bridge">'+t('Prefere seguir as aulas em ordem? ','Prefer to take lessons in order? ')+'<a href="'+url('grade')+'">'+t('Ver a grade','View curriculum')+' →</a></p>':''
 return crumb+(id==='join'?hero():'')+'<section class="sheet" style="--tone:'+tones[index]+'">'+(id==='join'?'':'<div class="sectioncover"><div>'+head+'</div>'+icon(index)+'</div>')+bridge+panel+db+(id==='lab'?labDirectory():'')+(id==='map'?fieldMap(p):'')+(course?'<details class="modules"></details>':'')+(d.parent==='lab'?quiz(id):'')+trackGuide(p)+(d.related.length&&d.parent&&!tracks[id]&&!['concepts','courses'].includes(id)?title(t('Sobre o mesmo assunto','Related topics')):'')+rows(d.related,!!tracks[id])+'</section>'
}
let loaded=false
const scripts=new Map(),readyAreas=new Set()
const workshopDirs=['aulas','python','sql','model','ingest','processing','delivery','trust','security','infra','arch','product']
const workshopIllustrations=['','oficina','arquivo','arquivo','porto','central','estacao','observatorio','ponte','guindaste','radar','travessia']
function workshopFiles(area){
 const names=[...$('#workshops').content.querySelectorAll('script')].map(s=>s.getAttribute('src'))
 if(!area)return names
 if(area==='lab')return names.filter(src=>['assets/zip.js','grade/directory.js','field/light/lab.js'].includes(src))
 const include=new Set(['grade/cases.js','grade/field.js','grade/basics.js','assets/'+workshopIllustrations[area-1]+'.js'])
 const dirs=new Set([workshopDirs[area-1]])
 if(area>=2){include.add('runtime-cache.js');include.add('aulas/dados.js')}
 if(area<=4)include.add('assets/basket.js')
 if(area>=11)include.add('infra/data.js')
 if(area===4)dirs.add('sql')
 if(area>=5){
  // All later workshops use the ingestion desk and the shared SQL table renderer.
  for(const file of ['assets/zip','field/light/lab','field/cluster/report','field/porto/report','python/runner','sql/files','sql/runner','sql/ui','ingest/data','ingest/engine','ingest/lessons','ingest/ui'])include.add(file+'.js')
 }
 if(area===8)include.add('grade/incident.js')
 if(area===7)include.add('processing/engine.js')
 if(area===12)for(const file of ['trust/data','trust/engine','arch/engine'])include.add(file+'.js')
 return names.filter(src=>include.has(src)||dirs.has(src.split('/')[0]))
}
function loadWorkshops(area){
 const tasks=workshopFiles(area).map(src=>{
  if(!scripts.has(src))scripts.set(src,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.async=false
   script.src=src
   script.onload=resolve
   script.onerror=()=>{scripts.delete(src);script.remove();reject(Error(src))}
   document.head.append(script)
  }))
  return scripts.get(src)
 })
 return Promise.all(tasks).then(()=>{if(area)readyAreas.add(area);else loaded=true})
}
function loadError(){
 main.textContent=t('Não foi possível abrir a atividade. Confira a conexão e recarregue a página.','Could not open the activity. Check your connection and reload the page.')
}
function render(){
 const [,l,k,path]=location.hash.split('/');lang=l==='en'?1:0
 const p=catalog();id=Object.hasOwn(p,k)?k:'home'
 activeTrack=Object.hasOwn(tracks,path)&&tracks[path][6].includes(id)?path:null
 document.documentElement.lang=t('pt-BR','en-US')
 document.querySelector('meta[name="description"]').content=t('Aprenda engenharia de dados com 12 projetos, aulas em português e inglês e laboratórios de Python e SQL no navegador.','Learn data engineering with 12 projects, lessons in English and Portuguese, and hands-on Python and SQL labs in your browser.')
 document.title=(p[id]?.title||t('Engenharia de dados','Data engineering'))+' · Open Data'
 $('header').innerHTML=`<a class="logo" href="${url('home')}">${logo}Open Data</a><nav>${topKeys.map(i=>`<a href="${url(i)}" class="${sectionOf(id,p)===i?'current':''}">${p[i].title}</a>`).join('')}</nav><div class="tools"><a class="journalLink" href="${url('learning')}" aria-label="${p.learning.title}" title="${p.learning.title}" ${id==='learning'?'aria-current="page"':''}><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v18M11 3v9l3-2 3 2V3"/></svg><span>${p.learning.title}</span></a><button class="search" aria-label="${t('Buscar','Search')}"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="8.3" cy="8.3" r="6.5"/><path d="m13.2 13.2 5 5"/></svg><span>${t('Buscar','Search')}</span><kbd>/</kbd></button>${themeControl()}<div class="lang"><button data-lang="pt" aria-label="Português" aria-pressed="${!lang}">PT</button><button data-lang="en" aria-label="English" aria-pressed="${!!lang}">EN</button></div><div class="profile"></div></div>`
 Profile.mount()
 appearance.apply()
 $('.skip').textContent=t('Pular para o conteúdo','Skip to content')
 modal.setAttribute('aria-label',t('Buscar no portal','Search the portal'))
 const area=id==='grade'&&areaFor(path)?areaFor(path).index+1:0
 const workshop=id==='lab'?'lab':area
 if(!loaded&&workshop&&!readyAreas.has(workshop)){
  const route=location.hash
  main.textContent=t('Abrindo a atividade…','Opening activity…')
  return loadWorkshops(workshop).then(()=>{if(location.hash===route){render();position();announce()}},()=>{if(location.hash===route)loadError()})
 }
 main.innerHTML=id==='home'?home(p):id==='grade'?gradePage(p):id==='learning'?Learning.page():inside(p)
 if(Object.hasOwn(paths,id))mountIndex(id)
 if(id==='grade'&&area&&!location.hash.split('/')[4])Study.mountReferences(path,p)
 if(loaded||readyAreas.size){
  if(typeof PythonCourse!=='undefined')PythonCourse.mount()
  if(typeof SqlCourse!=='undefined')SqlCourse.mount()
  if(typeof IngestCourse!=='undefined')IngestCourse.mount()
  if(area)Basics.mount(path)
  if(area)Review.mount(path)
  if(id==="lab")LabAccess.mount(main.querySelector(".sheet"))
  if(area)Field.mount(path)
  if(id==="grade"&&path==="08.06")Incident.mount()
 }
 if(id==='grade'&&!findUnit(path))Study.mountPlan()
 if(area){
  const [title,description]=unitText(findUnit(path))
  document.title=title+' · Open Data'
  document.querySelector('meta[name="description"]').content=description
 }
 $('.foot').innerHTML='<div>Open Data · '+t('Engenharia de dados','Data engineering')+'</div><div class="inline"><a href="'+portalRepo+'/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener">'+t('Contribuir','Contribute')+' ↗</a><a href="'+portalRepo+'" target="_blank" rel="noopener">GitHub ↗</a></div>'
 Progress.mount($('.foot'))
 Learning.mount()
 if(id==='grade'&&path==='11.05')Outage.mount()
 input.placeholder=t('Buscar aulas, temas ou comandos','Search lessons, topics or commands');input.setAttribute('aria-label',input.placeholder);$('.bar button').setAttribute('aria-label',t('Fechar','Close'))
}
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
// Only the fixed SVG is parsed here. Result text is plain text, even for imported titles.
const searchArrow=new DOMParser().parseFromString(arrow,'text/html').body.firstElementChild
function results(){
 const query=norm(input.value.trim())
 if(!query){
  $('.results').replaceChildren()
  $('.count').textContent=t('Tente “JOIN”, “LGPD” ou o número de uma aula, como “03.01”.','Try “JOIN”, “privacy” or a lesson number like “03.01”.')
  return
 }
 const p=catalog()
 const words=query.split(/\s+/).filter(w=>!['a','o','de','do','da','the','my','minha'].includes(w))
 if(!words.length)words.push(query)
 const keys=Object.keys(p).filter(k=>words.every(w=>norm([p[k].title,p[k].summary,p[k].keys,p[k].ex,p[k].parent==='courses'?'curso course':'',p[k].parent==='base'?'trilha path':''].join(' ')).includes(w)))
 const score=k=>{const name=norm(p[k].title);return name===query?3:name.startsWith(query)?2:name.includes(query)?1:0}
 if(query)keys.sort((a,b)=>score(b)-score(a))
 const rows=document.createDocumentFragment()
 function result(href,label,name){
  const row=document.createElement('a'),body=document.createElement('div')
  const context=document.createElement('small'),heading=document.createElement('h3')
  row.className='row'
  row.href=href
  context.textContent=label
  heading.textContent=name
  body.append(context,heading)
  row.append(body,searchArrow.cloneNode(true))
  rows.append(row)
 }
 for(const key of keys)result(url(key),p[p[key].parent]?.title||'Open Data',p[key].title)
 for(const [key,d] of Object.entries(modulesByCourse))for(const m of d.modules){
  if(words.every(w=>norm(m[1]+' '+m[2]).includes(w)))result(url(key)+'/m'+m[0],p[key].title,m[0]+' · '+m[1+lang])
 }
 for(const u of searchGrade(words)){
  const kind=u.id.startsWith('P')?t('Projeto interativo','Interactive project'):t('Aula interativa','Interactive lesson')
  result(courseLink(u.id),kind+' · '+u.id,unitText(u)[0])
 }
 for(const a of fields){
  if(words.every(w=>norm(a.slice(1,7).join(' ')).includes(w)))result(url('map')+'/area-'+a[0],p.map.title,a[lang+1])
 }
 const count=rows.childElementCount
 $('.results').replaceChildren(count?rows:t('Nenhum resultado. Tente outro termo ou o número da aula.','No results. Try a different keyword or a lesson number.'))
 $('.count').textContent=t(count===1?'1 resultado':count+' resultados',count===1?'1 result':count+' results')
}
document.addEventListener('toggle',e=>{
 if(id!=='map'||!e.target.id?.startsWith('area-'))return
 const key=e.target.id
 if(!e.target.open&&location.hash.endsWith('/'+key))history.replaceState(null,'',url('map'))
 if(e.target.open)history.replaceState(null,'',url('map')+'/'+key)
},true)
function search(){input.value='';results();modal.showModal();input.focus()
}
document.addEventListener('focusin',e=>{if(!e.target.closest('.themeSwitch'))closeThemes()})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(modal.open){e.preventDefault();modal.close()}
 else closeThemes(true)
})
input.oninput=results
$('.bar').onsubmit=e=>{if(document.activeElement===input){e.preventDefault();$('.results a')?.click()}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!e.target.closest('.themeSwitch'))closeThemes()
 if(e.target.closest('dialog a')){modal.close();if(e.target.closest('a').hash===location.hash)position()}
 if(!b)return
 if(b.dataset.ready)Study.answer(b)
 if(b.hasAttribute("data-print"))Teacher.print()
 if(b.dataset.choiceTheme){appearance.choose(b.dataset.choiceTheme);closeThemes(true)}
 if(b.classList.contains('search'))search()
 if(b.dataset.lang)location.hash='/'+b.dataset.lang+'/'+id+(location.hash.split('/').slice(3).map(x=>'/'+x).join(''))
 if(b.dataset.join){joined=!!Number(b.dataset.join);$('.scene>svg').outerHTML=diagram();document.querySelectorAll('[data-join]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}
 if(b.dataset.choice){answer[id]=Number(b.dataset.choice);$('.topic').outerHTML=quiz(id);document.querySelector('[data-choice="'+answer[id]+'"]').focus({preventScroll:true})}
})
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.closest('input,select,textarea,[contenteditable]')&&!modal.open&&!e.ctrlKey&&!e.metaKey){e.preventDefault();search()}})
function position(){
 const anchor=location.hash.split('/')[3]
 if(id==='grade'&&anchor==='plan'){
  const plan=main.querySelector('.studyPlan')
  if(plan){plan.open=true;plan.scrollIntoView({block:'start'});return}
 }
 if(id==='learning'&&anchor==='account'&&Profile.focusAccount())return
 if(id==='grade'&&['labs','servers'].includes(location.hash.split('/')[4])){
  const panel=main.querySelector('.labAccess')
  if(panel){panel.scrollIntoView({block:'start'});return}
 }
 if(id==='map'&&/^area-[a-z]+$/.test(anchor)){
  const part=document.getElementById(anchor)
  if(part){part.open=true;part.scrollIntoView({block:'center'});return}
 }
 const row=paths[id]&&/^m[0-9]+$/.test(anchor)?document.getElementById(anchor):null
 if(row){row.parentElement.open=true;row.classList.add('found');row.scrollIntoView({block:'center'})}
 else window.scrollTo(0,0)
}
$('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()}
function announce(){
 main.focus({preventScroll:true})
 $('#route-status').textContent=main.querySelector('h1')?.textContent||document.title
}
window.onhashchange=e=>{if(modal.open)modal.close();const previous=e.oldURL.split('#')[1]?.split('/'),next=location.hash.split('/');if(render())return;announce();if(id==='grade'||paths[id]&&next[3]||previous?.[2]!==next[2]||previous?.[3]!==next[3])position()}
window.addEventListener('load',position)
Learning.init()
render()
