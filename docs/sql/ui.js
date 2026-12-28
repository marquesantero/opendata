const SqlCourse=(()=>{
 const memory=new Map()
 let active,editor,saved=true
 const $=s=>document.querySelector('.sqlCourse '+s)
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const L=s=>s.split('|')[lang]
 const get=(k,f='')=>{
  if(memory.has(k))return memory.get(k)
  try{return sessionStorage.getItem('open-data.sql.v1.'+k)??f}catch{return f}
 }
 function set(k,v){memory.set(k,v);try{sessionStorage.setItem('open-data.sql.v1.'+k,v)}catch{saved=false}}
 const btn=(key,title,attrs='')=>`<button type="button" data-sql="${key}" ${attrs}>${title}</button>`
 const file=(name,label=name)=>btn('save',label+' ↓',`data-file="${name}"`)
 const pair=(key,label,yes)=>btn(key,label,`aria-pressed="${yes}"`)
 const modes=['lab','ibge','world']
 const labels=()=>({lab:t('SQL livre','Playground'),ibge:'IBGE',world:t('Banco Mundial','World Bank')})
 function lesson(key){
  const modeling=syllabus.modeling.units.some(u=>u.id===key)
  const units=modeling?syllabus.modeling.units:syllabus.storage.units
  const mode=modes.find(x=>x===location.hash.split('/')[4])
  const n=units.findIndex(u=>u.id===key),online=mode&&mode!=='lab'
  const list=online?SqlLab.series(mode):(modeling?ModelLessons:SqlLessons).make(lang)[n]
  const i=Math.min(3,Math.max(0,parseInt(get(mode||key),10)||0))
  const base=mode==='lab'?SqlLab.lesson(mode):list[i]
  const variant=base.variants?(Number(get('variant'+key+'-'+i))||0):0
  const choice=base.variants?.[variant]
  const item=choice?{...base,...choice,extra:choice.extra||base.extra}:base
  if(modeling&&mode==='lab'){
   item.extra=[ModelLessons.coreFor(lang),ModelLessons.versions,ModelLessons.regionsFor(lang)(),ModelLessons.components].join('\n')
   item.sql='SELECT * FROM f_cash ORDER BY posted_on, event_id;'
  }
  const slot=online?mode+'-'+i:(modeling&&mode?'model-lab':mode)||(item.shared?'report':key+'-'+i+(variant?'-'+variant:''))
  return {language:lang,n,i,list,mode,units,modeling,variant,item,key,slot,source:item.sessions?item.sql:get(slot,item.sql),turn:0,history:[],session:'A',results:[]}
 }
 function table({columns,rows}){
  if(!columns.length)return ''
  const value=x=>x===null?'<i>NULL</i>':x===''?' <i>′′</i>':esc(x)
  return `<div class="sqTable" tabindex="0" role="region" aria-label="${t('Tabela de dados','Data table')}"><table><thead><tr>${columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td class="${typeof x==='number'?'numeric':''}">${value(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 }
 function preview(name='orders'){
  const [columns,...rows]=sqlFiles[name+'.csv'].trim().split('\n').map(s=>s.split(','))
  const desc={orders:t('Uma linha por pedido. canceled vale 1 quando a compra foi cancelada.','One row per order. A canceled purchase has canceled = 1.'),items:t('Uma linha por item do pedido.','One row per order item.'),payments:t('Uma linha por lançamento. Um valor negativo reduz o caixa.','One row per posting. Negative values reduce cash.')}
  return `<div class="sqTabs">${Object.keys(desc).map(x=>pair('data-'+x,x,x===name)).join('')}</div><p>${desc[name]}</p>${table({columns,rows:rows.map(r=>r.map((x,i)=>x&&columns[i].endsWith('_on')?CaseFormat.date(x,lang):x||null))})}${file(name+'.csv')}`
 }
 function join(i=0){
  return `<div class="sqTabs">${[1001,1002].map((n,j)=>pair('order-'+j,t('Pedido ','Order ')+n,i===j)).join('')}</div><div class="sqItems"><strong>${CaseFormat.money(i?80:120,lang)}</strong><span>→</span>${(i?[2]:[0,1]).map(x=>`<div>${basketArt(x)}<b>${['A','B','C'][x]} · ${CaseFormat.money([70,50,80][x],lang)}</b></div>`).join('')}</div>`
 }
 function visual(s){
  const band=x=>`<div class="sqBand">${x.map(([k,v])=>`<div><strong>${k}</strong>${v}</div>`).join('')}</div>`
  switch(s.visual){
   case 'labels':return band([['order_id',t('Pedido','Order')],['store_id',t('Loja','Store')],['amount',t('Valor em reais','Amount in USD')]])
   case 'rates':return band([['5 / 7',t('Entregues','Delivered')],['4 / 5',t('No prazo entre entregues','On time among deliveries')],['4 / 7',t('No prazo entre válidos','On time among eligible')]])
   case 'scale':return band([['100 000',t('Registros','Records')],['1',t('Busca por ID','ID lookup')],['99%',t('Filtro amplo','Broad filter')]])
   case 'join':return `<div class="sqJoin">${join()}</div>`
   case 'cash':return `<div class="sqBars">${s.expected.map(([k,v])=>`<div>${v}<span style="height:${v/10}px"></span>${k}</div>`).join('')}</div>`
   case 'files':return band(['csv','parquet'].map(ext=>[file('orders.'+ext),(ext==='csv'?new TextEncoder().encode(sqlFiles['orders.csv']).length:atob(sqlFiles['orders.parquet']).length)+' bytes']))
   default:return ''
  }
 }
 function labLinks(d){
  return `<div class="sqLabs">${d.hub?`<a href="${courseLink(d.key)}">${t('Primeira aula','First lesson')} →</a>`:''}${(lang?['lab','world','ibge']:modes).map(k=>`<a href="${courseLink(d.key)}/${k}" ${k===d.mode?'aria-current="page"':''}>${labels()[k]}</a>`).join('')}</div>`
 }
 function inputs(d){
  const s=d.item
  if(s.loader)return `<div class="sqSource"><a href="${s.link}" target="_blank" rel="noopener">${s.credit} ↗</a><label><input type="checkbox" id="sample"> ${t('Usar os dados de 27/12/2026 sem chamar a API','Use the Dec 27, 2026 snapshot without contacting the API')}</label><div id="apiState">${t('A primeira execução busca duas listas públicas. As próximas usam a mesma cópia.','The first run fetches two public lists. Later runs reuse that snapshot.')}</div></div>
   <details class="fileRead"><summary>${t('Como os dados da API viram tabelas?','How do API records become tables?')}</summary><p>${t('O navegador separa as listas de dados da resposta JSON. O DuckDB lê cada lista com este SQL.','The browser extracts the data arrays from the JSON responses. DuckDB reads each array using this SQL.')}${lang&&d.mode==='ibge'?' IBGE uses Portuguese field names. For example, sigla is the state abbreviation and regiao.nome is the region name. The query translates the five region labels and preserves official place names.':''}</p><pre>${esc(s.loadSQL)}</pre></details>`
  return `<details class="fileRead"><summary>${t('Ver tabelas de origem e SQL de carga','View source tables and setup SQL')}</summary><div class="sqPreview">${preview()}</div>
   <details><summary>${t('Como montamos a base deste exercício?','How did we prepare this exercise?')}</summary><pre>${esc(setup(d))}</pre></details></details>
   ${d.mode?`<div class="sqSource"><label>${t('Importar CSV, JSON ou Parquet na tabela','Import CSV, JSON or Parquet into')} <code>imported</code> <input type="file" id="sqlFile" accept=".csv,.json,.parquet"></label><small>${t('Limite de 16 MB. Cada importação substitui os dados da tabela imported. Os dados ficam no navegador.','Maximum file size is 16 MB. Each import replaces the data in the imported table. Your data stays in this browser.')}</small></div>`:''}`
 }
 function sessionLine(d){
  return SqlLessons.sessionActions.map(([label,c],j)=>`<li ${j===d.turn?'aria-current="step"':''}><b>${j+1} · ${L(label)}</b><span>${d.results[j]?.join(' / ')??'—'}</span></li>`).join('')
 }
 function extras(d){
  const s=d.item
  if(s.sessions)return `<small>${t('Saldo / lançamentos','Balance / entries')}</small><ol class="sqTimeline">${sessionLine(d)}</ol>`
  if(s.scenario==='audit')return `<div class="sqTabs" id="sqAudit">${auditTabs(false)}</div>`
  if(s.scenario==='report')return `<details class="fileRead"><summary>${t('O que muda em cada teste?','What changes in each test?')}</summary>${SqlLessons.scenarios.slice(1).map(([label,q])=>L(label)+'<pre>'+esc(q)+'</pre>').join('')}</details>`
  if(d.mode==='lab')return `<div class="sqOptions"><label>${t('Sessão','Session')} <select id="sqConn"><option>A</option><option>B</option></select></label>${btn('tables',t('Listar colunas','List columns'))}${btn('clear',t('Restaurar banco de dados','Reset database'))}</div>`
  return ''
 }
 const auditTabs=original=>pair('missing',t('Pedido 1006 sem itens','Order 1006 without items'),!original)+pair('original',t('Dados originais','Original data'),original)
 const runTitle=d=>d.item.sessions?(d.turn===4?t('Recomeçar','Restart'):L(SqlLessons.sessionActions[d.turn][0])):d.item.scenario==='report'?t('Testar nos três cenários','Test all three scenarios'):t('Executar','Run')
 const play=d=>'▶  '+runTitle(d)
 function workbench(d){
  const s=d.item
  return `${inputs(d)}${extras(d)}
  <div class="workbench">
   <div class="codeHead"><b><span aria-hidden="true">❯</span> DuckDB SQL</b><div>${btn('undo',s.sessions?t('Reiniciar sessões','Reset sessions'):t('Restaurar consulta','Reset query'))}${file('source','.sql')}</div></div>
   ${CaseFormat.draftNotice(d.source,lang)}<div class="codeMount"><textarea spellcheck="false" aria-label="SQL">${esc(d.source)}</textarea></div>
   <div class="runline">${btn('run',play(d),'class="action"')}<span class="shortcut">Ctrl / ⌘ + Enter</span>${s.tip?btn('hint',t('Dica','Hint')):''}</div>
   <div class="terminal"><div class="resultHead"><b>${t('Resultado','Result')}</b>${s.sessions||!s.expected&&!s.loader?'':`<label><input type="checkbox" id="sqCheck" checked> ${t('Verificar resposta','Check answer')}</label>`}</div><div class="pyResult" role="status" aria-live="polite">${t('Execute a consulta para ver o resultado aqui.','Run the query to see the result here.')}</div></div>
  </div>
  <div class="hintBox take" hidden>${s.tip||''}</div>
  <div class="sqOptions">${s.moreSQL?btn('more',s.moreLabel||t('Outro exemplo','Another example')):''}${s.switchLabel?btn('answer',s.switchLabel):''}${s.inspect?btn('inspect',t('Investigar as chaves','Inspect keys')):''}${btn('restore',t('Recuperar consulta anterior','Restore previous query'),'hidden')}</div>
  <details class="sqHistory fileRead" hidden><summary>${t('Consultas desta etapa','Queries in this step')}</summary><div></div></details>
  ${s.why?`<p class="explain">${s.why}</p>`:''}
  ${s.answer?`<details class="deeper"><summary>${t('Ver solução','View solution')}</summary><pre>${esc(s.answer)}</pre>${btn('answer',t('Abrir no editor','Open in editor'))}</details>`:''}
  ${s.memo?`<label class="msg">${t('Sua análise','Your analysis')}<textarea id="sqNotes" maxlength="4000" rows="4">${esc(get(s.memo+lang))}</textarea></label>`:''}
  ${s.deliver?`<section class="handoff"><h3>${t('Arquivos do projeto','Project files')}</h3><p>${t('O script reúne a carga e seus três rascunhos. Revise cada consulta e guarde os CSVs na mesma pasta.','The script includes setup and your three drafts. Review the queries and keep all CSVs in the same folder.')}</p><div class="downloads">${file('project','farol.sql')+file('notes',t('relato.txt','report.txt'))+csvFiles()}</div><details><summary>${t('Revisar a decisão','Review your decision')}</summary><p>${fieldCases[2][2+lang]}</p></details></section>`:''}`
 }
 const csvFiles=()=>['orders.csv','items.csv','payments.csv'].map(k=>file(k)).join('')
 function page(key,crumbs){
  const d=lesson(key),{n,i,list,item,mode,units,modeling}=d,prior=modeling?"P03":"P01"
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n&&!mode?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const trail=list.map((x,j)=>`<button data-sql-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-sql-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:prior)}">← ${n?t('Anterior','Previous'):prior}</a>`
  const next=i<3?`<button class="action" data-sql-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<units.length-1?courseLink(units[n+1].id):modeling?courseLink('05.01'):courseLink('04.01')}">${n<units.length-1?unitText(units[n+1])[0]:modeling?t('Ingestão e integração','Ingestion and integration'):t('Modelagem e métricas','Modeling and metrics')} →</a>`
  const back=`<a href="${courseLink(key)}">← ${t('Voltar à aula','Back to lesson')} ${key}</a>`
  return crumbs+`<div class="study farol sqlCourse" data-unit="${key}" style="--tone:var(--tone1)">
  <aside>${modeling?ModelUI.art:sqlArt}<div class="sideTitle">${modeling?t('Métricas da Farol','Farol metrics'):t('SQL na loja Farol','SQL at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-${modeling?'modeling':'storage'}">${t('Ver no mapa','Show on map')} ↗</a></aside>
  <article><div class="kicker">${mode?back:`<span>${n===units.length-1?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a href="${courseLink(key)}/lab">${t('Laboratório livre','SQL playground')} ↗</a>`}</div>
  <h1 tabindex="-1">${mode?labels()[mode]:unitText(units[n])[0]}</h1>
  ${mode?labLinks(d):''}${mode==='lab'?'':`<div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson sections')}">${trail}</div>`}
  <section class="activity">${mode==='lab'?'':`<h2>${item.title}</h2>`}<p>${item.task}</p>${modeling&&!mode?ModelUI.panel(d,get):visual(item)}${workbench(d)}${item.modelDelivery?ModelUI.delivery(file,csvFiles):''}</section>
  <div class="travel">${mode==='lab'?back:mode?(i?prev:back)+(i<3?next:back):prev+next}</div>
  ${mode?'':`<section class="sqFurther"><h3>${t('Quer testar outra ideia?','Have another idea to test?')}</h3><p>${t('Use seus arquivos ou consulte dados públicos de verdade.','Bring your own data or query live public datasets.')}</p>${labLinks(d)}</section>`}
  <details class="deeper"><summary>${t('Como funciona o banco?','How does the database work?')}</summary>
  <p>${t('O DuckDB roda no navegador. A primeira consulta carrega cerca de 13 MB. Nas aulas, cada execução recria a base, salvo na sequência com duas sessões. O laboratório livre mantém o banco aberto. Os comandos rodam em sequência. O painel destaca o último resultado e guarda uma prévia dos anteriores. Use BEGIN e COMMIT para agrupar escritas.','DuckDB runs in your browser. The first query loads about 13 MB. Guided exercises start fresh on each run except in the two-session sequence. The playground keeps the database open. Statements run in order. The last result is highlighted and earlier results have previews. Use BEGIN and COMMIT to group writes.')}</p>
  <p>${t('A tabela e o CSV incluem até 10 mil linhas ou dois milhões de caracteres. Confira o total antes de exportar. As aulas usam até 9 segundos de execução e 128 MB no DuckDB. No laboratório livre são 45 segundos e 256 MB. Esc e Tab saem do editor. Evite dados sensíveis.','The table and CSV include up to 10,000 rows or two million characters. Check totals before exporting. Lessons allow 9 seconds and 128 MB in DuckDB. The playground allows 45 seconds and 256 MB. Use Esc then Tab to leave the editor. Avoid sensitive data.')}</p>
  <div class="downloads">${csvFiles()}<a href="sql/NOTICE.txt" target="_blank" rel="noopener">${t('Licenças','Licenses')}</a><a href="https://duckdb.org/docs/stable/sql/introduction" target="_blank" rel="noopener">DuckDB ↗</a></div></details>
  <div class="saved">${Learning.labNotice(saved)}</div></article></div>`
 }

 const setup=d=>[SqlLessons.setup,d.item.extra,d.item.scenario==='audit'&&!d.intact?SqlLessons.scenarios[1][1]:''].filter(Boolean).join('\n')
 function matches(expected,result,sql,item){
  const {rows,columns,count}=result
  if(expected==='plan')return columns.includes('explain_value')&&!!rows[0]?.[1]
  if(expected==='json'||expected==='json2'){
   try{
    const v=JSON.parse(rows[0][0])
    return count===1&&columns.length===1&&(expected==='json'?v.order_id===1001&&v.store==='007'&&v.amount===120:v.order_id===1002&&v.store==='7'&&v.amount===80)
   }catch{return false}
  }
  if(item.tie&&!/OVER\s*\([^)]*ORDER\s+BY[^)]*\bevent_id\b/i.test(sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g,'')))return false
  return count===expected.length&&JSON.stringify(expected)===JSON.stringify(rows)
 }
 function feedback(d,r,sql){
  const s=d.item
  if(!$('#sqCheck')?.checked)return ''
  const expected=d.intact?[]:d.alt||sql===s.moreSQL?s.moreExpected:s.expected
  if(!expected||sql===s.inspect)return ''
  if(!d.modeling&&d.n===0&&d.i===1&&!d.mode&&JSON.stringify(r.rows)==='[[1,7,120],[2,7,80]]')return '<div class="reason">'+s.tip+'</div>'
  if(matches(expected,r,sql,s))return `<div class="sqOK">✓ ${expected==='plan'?t('Plano disponível. Confira o operador de leitura.','Plan ready. Check the scan operator.'):t('Resultado correto.','Correct result.')}</div>`
  const start=s.baseline&&matches(s.baseline,r,sql,s)
  const why=start?t('Esse é o ponto de partida.','That’s the starting point.'):t('O resultado difere do esperado.','The result doesn’t match the expected output.')
  const diff=Array.isArray(expected)?expected.findIndex((row,k)=>JSON.stringify(row)!==JSON.stringify(r.rows[k])):-1
  const line=!start&&diff>=0&&diff<r.rows.length?`<details><summary>${t('Comparar a linha ','Compare row ')}${diff+1}</summary><pre>${esc(JSON.stringify(r.rows[diff]))}\n↓\n${esc(JSON.stringify(expected[diff]))}</pre></details>`:''
  return `<div class="reason"><b>${why}</b> ${s.tip}${line}</div>`
 }
 function pageRows(r,page){
  const size=50,last=Math.ceil(r.rows.length/size)-1
  const controls=last>0?`<div class="sqInfo">${btn('page-'+(page-1),'← '+t('Anterior','Previous'),page?'':'disabled')}<span>${page+1} / ${last+1}</span>${btn('page-'+(page+1),t('Próxima','Next')+' →',page<last?'':'disabled')}</div>`:''
  return controls+table({columns:r.columns,rows:r.rows.slice(page*size,(page+1)*size)})
 }
 function graph(r){
  const rows=r.rows
  if(rows.length<2||rows.length>15||r.columns.length<2||!rows.every(x=>typeof x[0]==='string'&&typeof x.at(-1)==='number'&&x.at(-1)>=0))return ''
  const max=Math.max(...rows.map(x=>x.at(-1)))
  if(!max)return ''
  return `<details class="sqChart"><summary>${t('Ver gráfico','View chart')} · ${esc(r.columns.at(-1))}</summary>${rows.map(row=>`<div><span>${esc(row[0])}</span><b>${row.at(-1).toLocaleString(lang?'en-US':'pt-BR',{maximumFractionDigits:5})}</b><i style="width:${100*(row.at(-1)/max)}%"></i></div>`).join('')}</details>`
 }
 function resultHtml(r){
  const plan=r.columns.indexOf('explain_value')
  const data=plan<0?`<div class="sqPage">${pageRows(r,0)}</div>${graph(r)}`:`<pre class="sqPlan">${esc(r.rows.map(row=>row[plan]).join('\n'))}</pre>`
  const previous=r.previous?.length?`<details class="sqPrevious"><summary>${t('Resultados anteriores neste script','Earlier results in this script')} · ${r.previous.length}</summary>${r.previous.map(x=>`<small>${x.rows.length} / ${x.count}</small>`+table(x)).join('')}</details>`:''
  const label=r.count>r.rows.length?`${r.rows.length} / ${r.count}`:String(r.count)
  return `<div class="sqInfo">${label} ${r.count===1?t('linha','row'):t('linhas','rows')} ${r.rows.length?file('result',r.count>r.rows.length?t('Prévia CSV','CSV preview'):'CSV'):''}</div>${data}${previous}`
 }
 function errorText(res,d){
  const s=d.item
  let msg
  if(res.kind==='unsupported')msg=t('Não foi possível iniciar o DuckDB. Confira a conexão e use um navegador compatível com WebAssembly.','DuckDB could not start. Check your connection and use a current browser with WebAssembly.')
  else if(res.kind==='timeout')msg=t('Tempo de consulta esgotado. A base foi reiniciada. Use menos dados ou revise o JOIN.','Query timed out. The database was reset. Try fewer rows or check your JOIN.')
  else if(res.kind==='stopped')msg=t('Execução interrompida. A base foi reiniciada.','Stopped. The database was reset.')
  else if(res.kind==='api')msg=t('Não foi possível obter as duas listas completas. Tente executar de novo ou consulte o link da fonte.','Could not fetch both complete lists. Try again or check the source link.')
  else if(res.kind==='file')msg=t('Escolha um arquivo CSV, JSON ou Parquet de até 16 MB. O arquivo não pode estar vazio.','Choose a nonempty CSV, JSON or Parquet file up to 16 MB.')
  else if(s.failure&&/constraint/i.test(res.message))msg=t('A restrição bloqueou a operação. ','The constraint blocked the operation. ')+s.tip
  else if(/parser error/i.test(res.message))msg=t('Confira as vírgulas, aspas e parênteses perto da posição indicada.','Check commas, quotes and parentheses around the indicated position.')
  else if(/binder|catalog error/i.test(res.message))msg=t('Confira os nomes das tabelas, das colunas e os aliases usados na consulta.','Check the table names, columns and aliases in your query.')
  else msg=t('Não foi possível executar a consulta. Veja o erro abaixo.','The query failed. See the error below.')
  return `<div class="reason">${esc(msg)}</div>${res.message?`<pre>${esc(res.message)}</pre>`:''}`
 }
 function change(d,sql){
  d.source=sql
  if(!d.item.sessions)set(d.slot,sql)
  if(d.result&&!d.advancing){
   d.result=null
   $('.pyResult').textContent=t('Consulta alterada. Execute novamente para atualizar o resultado.','Query changed. Run it again to update the results.')
  }
 }
 function replace(d,sql,alt=false,backup=true){
  if(backup&&sql!==d.source){
   d.previous=[d.source,d.alt]
   $('[data-sql="restore"]').hidden=false
  }
  d.alt=alt
  if(editor)editor.replace(sql)
  else{$('.codeMount textarea').value=sql;change(d,sql)}
 }
 function drawSession(d){
  $('.sqTimeline').innerHTML=sessionLine(d)
  if(d.turn<4){
   d.advancing=true
   replace(d,SqlLessons.sessionActions[d.turn][2],false,false)
   d.advancing=false
  }
 }
 function reset(d){
  SqlEngine.stop()
  d.live=false
  d.turn=0
  d.results=[]
  d.result=null
  if(d.item.sessions)drawSession(d)
  $('.pyResult').textContent=t('Base reiniciada. Você pode começar de novo.','Database reset. You can start again.')
  $('[data-sql="run"]').textContent=play(d)
 }
 function historyEntry(d,sql,r){
  if(d.item.sessions)return
  d.history.unshift({sql,r:{...r,rows:r.rows.slice(0,12)},alt:d.alt})
  d.history.length=Math.min(d.history.length,8)
  $('.sqHistory').hidden=false
  $('.sqHistory div').innerHTML=d.history.map(({sql,r},j)=>`<details><summary>${esc(sql.trim().split('\n')[0].slice(0,56))} · ${r.count}</summary><pre>${esc(sql)}</pre>${btn('history-'+j,t('Abrir no editor','Open in editor'))}${r.columns.includes('explain_value')?`<pre class="sqPlan">${esc(r.rows[0]?.[1])}</pre>`:table({...r,rows:r.rows.slice(0,12)})}</details>`).join('')
 }
 function showSource(d){
    d.item.expected=[[[d.pack.states,d.pack.cities]],[[d.pack.cities,d.pack.cities]],d.pack.expected,d.pack.review][d.i]
    $('#apiState').textContent=(d.mode==='ibge'?t('UFs e registros municipais','Federal units and municipal records'):t('Cadastro e observações de 2023','Directory entries and 2023 observations'))+' · '+d.pack.states+' / '+d.pack.cities+' · '+d.pack.time
 }
 async function run(d,upload){
  if(!d||d.busy)return
  if(d.turn===4){reset(d);return}
  const s=d.item,sql=d.source,out=$('.pyResult'),button=$('[data-sql="run"]')
  if(!sql.trim()&&!upload){out.textContent=t('Escreva uma consulta antes de executar.','Enter a query first.');return}
  Learning.mark(d.key,2)
  const record=Learning.assess(d.key,d.i)
  const checked=!d.mode&&(s.sessions||$('#sqCheck')?.checked)&&sql!==s.inspect&&!d.intact&&!d.alt&&sql!==s.moreSQL
  let passed=true
  d.busy=true
  d.controller=new AbortController()
  d.result=null
  button.textContent=t('Parar','Stop')
  out.textContent=t('Preparando o banco de dados…','Setting up the database…')
  let loading=false,timer
  try{
   let pack
   if(s.loader&&!d.pack){
    out.textContent=t('Buscando as duas listas na API…','Fetching both lists from the API…')
    timer=setTimeout(()=>d.controller.abort(),25000)
    loading=true
    const local=$('#sample').checked
    d.pack=await s.loader(d.controller.signal,local)
    d.pack.local=local
    d.pack.time=local?t('Cópia de 27/12/2026','Dec 27, 2026 snapshot'):CaseFormat.timestamp(new Date(),lang)
    if(active!==d)return
    clearTimeout(timer)
    loading=false
    showSource(d)
   }
   if(upload)pack=await SqlLab.fileData(upload)
   if(active!==d||d.cancelled)return
   const session=s.sessions?SqlLessons.sessionActions[d.turn][1]:d.session
   const cases=s.scenario==='report'&&$('#sqCheck').checked?SqlLessons.scenarios:[['','',null]]
   const reviews=[]
   for(const [label,extra,expected] of cases){
    const resume=s.sessions?d.turn>0:d.mode==='lab'&&!!d.live
    const submitted=pack?pack.sql+'\nSELECT * FROM imported LIMIT 20;':sql
    const res=await SqlEngine.run({setup:[setup(d),d.pack?.sql,extra].filter(Boolean).join('\n'),
     sql:submitted,session,resume,playground:d.mode==='lab',files:resume?pack?.files:{...sqlFiles,...d.pack?.files,...pack?.files}},
      ()=>{out.textContent=t('Executando…','Running…')+(label?' '+L(label):'')})
    if(d!==active)return
    if(res.kind!=='result'){
     if(res.kind!=='error')reset(d)
     else if(d.mode==='lab')d.live=true
     out.innerHTML=(label?L(label)+' · ':'')+errorText(res,d)
     return
    }
    const r=d.result=res.result
    d.live=true
    if(pack){
     d.advancing=true
     replace(d,'SELECT * FROM imported LIMIT 20;')
     d.advancing=false
    }
    if(expected){
     const ok=matches(expected,r,sql,s)
     passed=passed&&ok
     reviews.push(`<details><summary>${ok?'✓':'△'} ${L(label)}${ok?' · '+CaseFormat.money(r.rows.reduce((v,row)=>v+row[2],0),lang):''}</summary>${table(r)}${ok?'':feedback({...d,item:{...s,expected}},r,sql)}</details>`)
     out.innerHTML=reviews.join('')
    }else if(s.sessions){
     const ok=matches(SqlLessons.sessionActions[d.turn][3],r,sql,s)
     passed=ok&&d.turn===3
     if(ok){d.results.push(r.rows[0]);d.turn++;drawSession(d)}
     out.innerHTML=`<strong>${t('Sessão','Session')} ${session}</strong>`+resultHtml(r)+(ok?(d.turn===4?t('As duas sessões já veem o depósito.','Both sessions can see the deposit now.'):t('O próximo comando já está no editor.','The next command is ready in the editor.')):s.tip)
    }else{
     out.innerHTML=resultHtml(r)+(pack?t('Arquivo importado para a tabela imported.','File loaded into the imported table.'):sql===d.source?feedback(d,r,sql):t('Resultado da consulta anterior.','Result of the previous query.'))
     if(checked)passed=!!s.expected&&matches(s.expected,r,sql,s)
     historyEntry(d,submitted,r)
    }
   }
   if(checked&&(s.sessions||sql===d.source))record(passed)
  }catch(err){
   if(active===d)out.innerHTML=errorText({kind:d.cancelled?'stopped':loading?'api':upload?'file':'error',message:err.message},d)
  }finally{
   clearTimeout(timer)
   d.busy=false;d.cancelled=false
   if(active===d)button.textContent=play(d)
  }
 }

 function download(d,key){
  let name=key,content=sqlFiles[key]
  if(key==='model-sql'||key==='model-report'){
   ;[name,content]=ModelUI.exportFile(key,d,get)
  }
  if(key==='source'){name=(d.mode||d.key)+'.sql';content=d.source}
  if(key==='result'&&d.result){
   const encode=v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"'
   name='result.csv'
   content=[d.result.columns,...d.result.rows].map(row=>row.map(encode).join(',')).join('\r\n')
  }
  if(key==='project'){
   name='farol.sql'
   const sql=i=>{
    const query=get(i===0?'report':'P03-'+i,d.list[i].sql).trim()
    return '-- '+d.list[i].title+'\n'+query+(query.endsWith(';')?'':'\n;')
   }
   content=[SqlLessons.setup,sql(0),sql(1),sql(3),'-- '+L(SqlLessons.scenarios[1][0]),'BEGIN;',SqlLessons.scenarios[1][1],sql(1),sql(0),'ROLLBACK;','-- '+L(SqlLessons.scenarios[2][0]),'BEGIN;',SqlLessons.scenarios[2][1],sql(0),'ROLLBACK;',sql(0)].join('\n\n')
  }
  if(key==='notes'){
   name=t('relato.txt','report.txt')
   content=[2,3].map(i=>d.list[i].title+'\n'+get(d.list[i].memo+lang)).join('\n\n')
  }
  if(key==='orders.parquet')content=Uint8Array.from(atob(content),c=>c.charCodeAt(0))
  if(content==null)return
  const a=document.createElement('a')
  a.download=name
  a.href=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),6000)
 }
 function mount(){
  const root=document.querySelector('.sqlCourse')
  const previous=active
  if(active){
   active.controller?.abort()
   if(!root||active.busy||active.mode==='lab')SqlEngine.stop()
   editor?.destroy();editor=null;active=null
  }
  if(!root)return
  const d=active=lesson(root.dataset.unit),parent=$('.codeMount')
  if(d.item.loader&&previous?.mode===d.mode&&previous.pack&&previous.item.loadSQL===d.item.loadSQL&&previous.language===lang){
   d.pack=previous.pack
   showSource(d)
  }
  const fallback=parent.querySelector('textarea')
  fallback.oninput=()=>change(d,fallback.value)
  fallback.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run(d)}}
  SqlEngine.load('editor').then(()=>{
   if(d!==active)return
   editor=window.createSqlEditor(parent,d.source,'SQL',sql=>change(d,sql),()=>run(d))
   fallback.remove()
  }).catch(()=>{})
  if(d.item.loader){
   const sample=$('#sample')
   sample.checked=!!d.pack?.local
   sample.onchange=()=>{
    d.controller?.abort();d.pack=null
    $('#apiState').textContent=sample.checked?t('A próxima execução usa os arquivos locais.','The next run uses local files.'):t('A próxima execução consulta a API pública.','The next run contacts the public API.')
   }
  }
  if(d.modeling&&!d.mode)ModelUI.mount(d,get,set)
  if(d.item.memo)$('#sqNotes').oninput=e=>{
   set(d.item.memo+lang,e.target.value)
   if(d.key==='P03')Learning.assess(d.key,'notes')(!!(get('strategies'+lang).trim()&&get('handoff'+lang).trim()))
  }
  if(d.mode==='lab'){
   $('#sqConn').onchange=e=>{d.session=e.target.value}
   $('#sqlFile').onchange=e=>{
    const f=e.target.files[0]
    e.target.value=''
    if(f)run(d,f)
   }
  }
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.sqlCourse button')
  const d=active
  if(!d||!b)return
  const {sql:k,sqlStep:i,file}=b.dataset
  if(b.dataset.variant!=null){
   const y=b.getBoundingClientRect().top
   set('variant'+d.key+'-'+d.i,b.dataset.variant)
   render()
   const next=$('[data-variant][aria-pressed=true]')
   next.focus({preventScroll:true})
   window.scrollBy(0,next.getBoundingClientRect().top-y)
   return
  }
  if(i!=null){set(d.mode||d.key,i);render();$('.kicker').scrollIntoView();$('h1').focus({preventScroll:true});return}
  if(!k)return
  if(k==='run'){
   if(d.busy){d.cancelled=true;d.controller.abort();SqlEngine.stop()}
   else run(d)
   return
  }
  if(k==='hint'){$('.hintBox').hidden=!$('.hintBox').hidden;return}
  if(k.startsWith('page-')&&d.result){$('.sqPage').innerHTML=pageRows(d.result,Number(k.slice(5)));return}
  if(k==='save'){download(d,file);return}
  if(k.startsWith('order-')){$('.sqJoin').innerHTML=join(+k.slice(-1));return}
  if(k.startsWith('data-')){$('.sqPreview').innerHTML=preview(k.slice(5));return}
  if(d.busy)return
  if(k==='undo'){if(d.item.sessions)reset(d);else replace(d,d.item.sql)}
  if(k==='restore'&&d.previous)replace(d,...d.previous)
  if(k==='more')replace(d,d.item.moreSQL,true)
  if(k==='inspect')replace(d,d.item.inspect)
  if(k==='answer')replace(d,d.item.answer)
  if(k==='clear')reset(d)
  if(k==='tables')replace(d,`SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'main'
ORDER BY table_name, ordinal_position;`)
  if(k==='original'||k==='missing'){
   d.intact=k==='original'
   $('#sqAudit').innerHTML=auditTabs(d.intact)
   run(d)
  }
  if(k.startsWith('history-')){
   const x=d.history[+k.slice(8)]
   replace(d,x.sql,x.alt)
  }
  if(['more','answer','inspect','tables','restore'].includes(k)||k.startsWith('history-'))$('.workbench').scrollIntoView({block:'nearest'})
 })
 function hub(){
  return `<section class="sqFurther"><h2>${t('SQL no navegador','SQL in your browser')}</h2><p>${t('Comece com os pedidos da Farol, traga um arquivo ou investigue uma base pública.','Start with Farol’s orders, bring a file or investigate a public dataset.')}</p>${labLinks({key:'03.01',hub:true})}</section>`
 }
 return {page,mount,matches,hub,table}
})()
