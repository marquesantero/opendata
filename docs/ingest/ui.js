const IngestCourse=(()=>{
 const units=syllabus.ingestion.units,mem=new Map(),states=new Map()
 const $=q=>document.querySelector('.ingestCourse '+q)
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const btn=(k,title,off=false,attr='')=>`<button type="button" data-ing="${k}" ${off?'disabled':''} ${attr}>${title}</button>`
 const dl=(key,label=key)=>btn('file-'+key,label+' ↓')
 const pill=(key,label,on)=>btn(key,label,false,`aria-pressed="${on}"`)
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const group=x=>`<div class="igControls">${x}</div>`
 const stats=rows=>`<div class="igNumbers">${rows.map(([label,v])=>`<div>${label}<b>${esc(v)}</b></div>`).join('')}</div>`
 const prefix='open-data.ingestion.1.'
 let active,editor,saved=true
 // The two currency contracts have different starter code and acceptance tests.
 const storageKey=k=>{
  if(!lang)return k
  if(/^draft-(05\.06|11\.04)-/.test(k))return k+'-USD'
  return /^(draft-(06\.03-|P05-)|verified-source$|proof-v2$|ok-(py|sql)$)/.test(k)?k+'-en':k
 }
 function get(k,def=''){
  k=storageKey(k)
  if(mem.has(k))return mem.get(k)
  try{return sessionStorage.getItem(prefix+k)??def}catch{return def}
 }
 function set(k,v){k=storageKey(k);mem.set(k,v);try{sessionStorage.setItem(prefix+k,v)}catch{saved=false}}
 const read=(k,def)=>{try{return JSON.parse(get(k))??def}catch{return def}}
 const proof=()=>get('ok-py')==='1'&&get('draft-P05-1')===get('verified-source')?read('proof-v2',null):null
 const emptyLive=()=>({rows:[],next:1})
 function data(key){
  if(syllabus.product.units.some(u=>u.id===key))return ProductUI.data(key,get)
  if(syllabus.arch.units.some(u=>u.id===key))return ArchUI.data(key,get)
  if(syllabus.infra.units.some(u=>u.id===key))return CloudUI.data(key,get)
  if(syllabus.security.units.some(u=>u.id===key))return SecurityUI.data(key,get)
  if(syllabus.trust.units.some(u=>u.id===key))return QualityUI.data(key,get)
  if(syllabus.delivery.units.some(u=>u.id===key))return OpsUI.data(key,get)
  if(syllabus.processing.units.some(u=>u.id===key))return ProcessUI.data(key,get)
  const bench=location.hash.split('/')[4]==='files'
  const n=units.findIndex(u=>u.id===key),list=IngestLessons.make(lang)[n],i=key==='05.03'&&location.hash.split('/')[4]==='api'?3:Math.min(3,Math.max(0,+get(key)||0)),item=bench?IngestBench.lesson():list[i],id=bench?'files-'+lang:key+'-'+i
  if(!states.has(id)){
   const initial={currency:CaseFormat.currency(lang),line:0,scenario:'copy',passes:[item.start||0],api:Delivery.api('init'),live:emptyLive()}
   if(item.panel==='incident'&&get('incident')==='ok')initial.passes=[5,8,8]
   states.set(id,initial)
  }
  return {key,n,i,list,item,bench,id,state:states.get(id),source:get('draft-'+id,item.code)}
 }
 function raw(s){
  const e=Delivery.source[s.line]
  return `<div class="igStrip">${Delivery.source.map((x,i)=>pill('line-'+i,`<small>${x.batch} · ${i+1}</small>${x.id}`,s.line===i)).join('')}</div>
   <div class="igReceipt"><div><strong>${e.op}</strong> · ${e.id} v${e.version}</div><b>${e.amount==null?'—':CaseFormat.money(e.amount,lang)}</b></div>
   <div class="igClock">${t('Evento','Event')} <b>${e.event_time}</b> → ${t('Chegada','Arrival')} <b>${e.arrival}</b> ${s.line===2?t(' · Reenvio da linha 1',' · Retry of line 1'):''}</div>
   <details><summary>${t('Linha original','Raw line')} ${s.line+1}</summary><pre>${esc(ingestFiles['events.jsonl'].split('\n')[s.line])}</pre></details>`
 }
 const scenarios=()=>({copy:t('Idêntico','Identical'),change:t('Valor trocado','Amount changed'),cut:t('Parcial','Partial'),empty:t('Vazio','Empty'),none:t('Ausente','Missing')})
 function receive(s){
  const a=ingestFiles['A.jsonl']
  const v={copy:a,change:a.replace('120','125'),cut:a.split('\n')[0]+'\n',empty:'',none:null}[s.scenario]
  const actual=v==null?null:Delivery.manifest(v)
  return `<div class="sqTabs">${Object.entries(scenarios()).map(([k,name])=>pill('scenario-'+k,name,s.scenario===k)).join('')}</div>
   ${table(['A.jsonl',t('Linhas','Rows'),'Bytes'],[[t('Manifesto','Manifest'),3,308],[t('Recebido','Received'),actual?.rows??null,actual?.bytes??null]])}
   ${group(btn('compare',t('Comparar conteúdo','Compare contents'))+(actual?dl('incoming','A.jsonl'):''))}
   ${s.checked?`<p>${v===a?t('Cópia idêntica. Preserve a edição já publicada.','Identical copy. Keep the published edition.'):v==null?t('Nada chegou. Solicite o envio.','No delivery. Request the file.'):t('Bloqueie a substituição. ','Block replacement. ')+(s.scenario==='change'?t('A linha 1 passou de 120 para 125.','Line 1 changed from 120 to 125.'):t('A contagem diverge.','The count differs.'))}</p>`:''}`
 }
 function publication(s){
  return stats([['A.jsonl',s.a?'3 / 3':'—'],['B.jsonl',s.b?s.b+' / 5':'—'],[t('Edições','Releases'),s.edition||0]])+group(btn('stage-a',t('Receber arquivo A','Load file A'))+btn('stage-cut',t('Receber B incompleto','Load partial file B'))+btn('stage-b',t('Receber B completo','Load complete file B'))+btn('publish',t('Publicar','Publish'))+btn('reset',t('Reiniciar','Reset')))+`<p role="status">${({missing:t('Entrega incompleta. A versão visível foi preservada.','Incomplete delivery. The visible release was preserved.'),ready:t('Versão 1 publicada com oito registros.','Version 1 published with eight records.'),same:t('Edição 1 já publicada. Nenhuma nova edição criada.','Release 1 already exists. No new release created.')})[s.message]||''}</p>`
 }
 function cursor(d){
  const a=d.state.api,end=a.cursor===3||a.tries===3,lock=end||a.wait>0
  const names={commit:t('Confirmada','Committed'),crash:t('Não gravada','Not saved'),lost:t('Sem confirmação','No acknowledgment'),stop:t('Interrompida','Stopped'),retry:t('Aguardar','Wait')}
  return stats([['Cursor',['start','p7k','x2q',t('Fim','End')][a.cursor]],['IDs',a.rows.length+' / 8'],[t('Relógio','Clock'),a.clock+' s']])+
   group(btn('api-commit',t('Gravar página ','Commit page ')+Math.min(3,a.cursor+1),lock)+
   (d.item.panel==='cursor'?btn('api-crash',t('Simular falha antes de gravar','Simulate a failed write'),lock)+btn('api-lost',t('Simular perda da confirmação','Simulate a lost acknowledgment'),lock):'')+
   btn('api-limit','HTTP 429',lock)+btn('api-wait',t('Avançar ','Advance ')+a.wait+' s',!a.wait)+btn('api-reset',t('Reiniciar','Reset')))+
   `<p role="status">${end?(a.cursor===3?t('Fim da coleta. Os oito pedidos estão no destino.','Done. Eight orders reached the destination.'):t('Três falhas. Coleta interrompida com o cursor preservado.','Three failures. Collection stopped with the cursor preserved.')):a.wait?t('Retry-After de 3 s. Avance o relógio para repetir a mesma página.','Retry-After is 3 s. Advance the clock to retry the same page.'):t('API simulada · tempo virtual','Simulated API · virtual time')}</p>`+
   (a.log.length?table([t('Página','Page'),'HTTP','s','IDs',t('Resultado','Outcome')],a.log.slice(-12).map(r=>[...r.slice(0,4),names[r[4]]])):'')
 }
 function live(d){
  const s=d.state,dir=s.live
  return `<a href="${Delivery.endpoint}1" target="_blank" rel="noopener">World Bank · Country API ↗</a>`+
   stats([[t('Páginas','Pages'),(dir.next-1)+' / '+(dir.pages||'—')],[t('Registros','Records'),dir.rows.length+' / '+(dir.total||'—')],['Checkpoint',dir.done?'✓':dir.next]])+
   group(btn('sample',s.sample?t('Usar API','Use live API'):t('Usar cópia de 27/12/2026','Use Dec 27, 2026 snapshot'),s.fetching||dir.rows.length>0)+btn('fetch',t('Buscar página','Fetch page'),s.fetching||dir.done)+btn('all',t('Buscar páginas restantes','Fetch remaining pages'),s.fetching||dir.done)+(s.fetching?btn('abort',t('Parar','Stop')):'')+btn('live-reset',t('Reiniciar','Reset'),s.fetching)+(dir.rows.length?dl('directory.json'):''))+
   `<p role="status">${esc(s.notice||(s.sample?t('Usando a cópia de 27/12/2026. O checkpoint fica nesta aba.','Using the Dec 27, 2026 snapshot. The checkpoint stays in this tab.'):t('A consulta usa a API do Banco Mundial. O checkpoint fica nesta aba.','This query uses the World Bank API. The checkpoint stays in this tab.')))}</p>`+
   (dir.rows.length?table(['ID',t('Nome','Name'),t('Página','Page')],dir.rows.slice(-3).map(x=>[x.id,x.name,x.page])):'')
 }
 const explain=()=>({applied:t('Versão aceita','Version applied'),retry:t('Reenvio idêntico','Exact retry'),deleted:t('Exclusão','Deletion'),stale:t('Versão antiga','Stale version'),conflict:t('Conflito isolado','Conflict quarantined')})
 function queue(d){
  const s=d.state,item=d.item,isProject=item.panel==='incident'
  const last=s.passes.at(-1),limit=item.limit||8
  const r=Delivery.ledger(s.passes,s.fixed,s.forget),e=r.history.at(-1)
  const choice=isProject?group(btn('drop',t('1 · Simular falha após o DELETE','1 · Simulate a crash after DELETE'),last!==0)+btn('resume',t('2 · Recomeçar na linha 1','2 · Restart at row 1'),last!==5)+btn('replay',t('3 · Reprocessar o lote','3 · Replay the batch'),last!==8||s.passes.length>=3)+btn('reset',t('Reiniciar teste','Restart test'))):
   group(btn('tick',t('Ler linha ','Read row ')+Math.min(limit,last+1),last>=limit)+btn('finish',t('Ler até a linha ','Read through row ')+limit,last>=limit)+(item.forget?pill('forget',t('Apagar sem marcador','Remove without marker'),!!s.forget):'')+(item.correction?btn('fix',t('Aplicar versão 3','Apply version 3'),last!==8||s.fixed):'')+btn('reset',t('Reiniciar','Reset')))
  return `<div class="igTrack">${Delivery.source.map((x,i)=>`<span class="${i<last?'filled':''}" ${last===i+1?'aria-current="step"':''}>${i+1}</span>`).join('')}</div>`+
   stats([[t('Tentativas de processamento','Processing attempts'),r.history.length],[t('Saldo ativo','Active balance'),CaseFormat.money(r.balance,lang)],[t('Em quarentena','Quarantined'),r.quarantine.length]])+choice+
   `<p role="status">${e?`<b>${e.id} · ${explain()[e.decision]}</b> · ${t('linha','row')} ${e.line_no}`:t('Nenhuma linha processada.','No rows processed yet.')}${s.forget?t(' · Sem proteção contra reenvio antigo.',' · Old retries are unprotected.'):''}</p>`+
   (r.state.length?table(['ID','v',t('Operação','Operation'),CaseFormat.currency(lang)],r.state.map(x=>[x.id,x.version,x.op,x.amount])):'')+
   (isProject&&last===5?`<p>${t('Os dados foram gravados, mas o cursor foi perdido.','The write succeeded, but the cursor was lost.')}</p>`:'')+
   (r.history.length?`<details><summary>${t('Histórico das decisões','Decision log')} · ${r.history.length}</summary>${table([t('Tentativa','Attempt'),t('Linha','Row'),'ID',t('Decisão','Decision')],r.history.map(x=>[x.attempt,x.line_no,x.id,explain()[x.decision]]))}</details>`:'')+
   (isProject&&s.passes.length===3?group(dl('incident.json')):'')
 }

 function bench(d){
  const s=d.state,r=s.record
  const info=`<p role="status">${esc(s.info||'')}</p>`
  if(s.pending)return `<p>${t('Carregando dados locais…','Loading local data…')}</p>`
  if(!r)return `${group(btn('db-sample',t('Abrir A e B','Open A and B'))+btn('db-faults',t('Incluir falhas de formato','Include malformed data')))}
  <label>${t('Ou escolha um arquivo JSONL de teste','Or choose a test JSONL file')}<input id="igUpload" type="file" accept=".jsonl,.ndjson,.txt"></label>
  <p>${t('Até 1.000 linhas e 256 KiB em UTF-8. Para visitantes, o arquivo fica só nesta aba. Com uma conta, fica nesta bancada local até você remover a base. Use só dados de teste.','Up to 1,000 UTF-8 lines and 256 KiB. Guest files stay in this tab. When signed in, files stay in this local workbench until you clear it. Use test data only.')}</p>
  <details><summary>${t('Formato e arquivos de exemplo','Format and sample files')}</summary><pre>${esc(ingestFiles['events.jsonl'].split('\n')[0])}</pre><p>${t('Use o contrato da aula 05.01. Use inteiros em amount. Os exemplos usam reais. Cada idioma tem seu próprio checkpoint. A opção com falhas acrescenta um valor em objeto, um zero válido e um JSON cortado.','Use the contract from 05.01. Use whole numbers in amount. The examples use US dollars. Each language has its own checkpoint. The faulty sample adds an amount object, a valid zero and a truncated JSON object.')}</p>${group(dl('events.jsonl')+dl('faults.jsonl'))}</details>${info}`
  const balance=r.state.reduce((v,x)=>v+(x.amount||0),0)
  return `<b>${esc(r.name)} · ${t('Passagem','Pass')} ${r.attempt}</b>`+
   stats([['Checkpoint',r.pos+' / '+r.total],[t('Saldo ativo','Active balance'),r.currency?CaseFormat.money(balance,lang):balance.toLocaleString(lang?'en-US':'pt-BR')],[t('Quarentena','Quarantine'),r.quarantine.length]])+
   group(btn('db-commit',t('Gravar até 3 linhas','Commit up to 3 rows'),r.pos===r.total)+btn('db-abort',t('Abortar próxima gravação','Abort next write'),r.pos===r.total)+btn('db-all',t('Concluir carga','Finish load'),r.pos===r.total)+btn('db-replay',t('Reprocessar arquivo','Replay file'),r.pos!==r.total||r.attempt>=10))+
   info+`<details><summary>${t('Estado atual e linhas rejeitadas','Current state and rejected rows')}</summary>
   ${table(['ID','v','op',r.currency||'amount'],r.state.slice(0,100).map(x=>[x.id,x.version,x.op,x.amount]))}
   ${table([t('Linha','Row'),t('Motivo','Reason')],r.quarantine.slice(0,100).map(x=>[x.line_no,x.decision]))}
   <p>${t('Amostras de até 100 linhas. A exportação inclui tudo. Máximo de dez passagens por arquivo.','Previews show up to 100 rows. The export includes all rows. Each file allows up to ten passes.')}</p></details>`+
   group(dl('checkpoint.json')+(r.history.length?dl('decisions.json'):'')+btn(s.confirm?'db-delete':'db-confirm',s.confirm?t('Confirmar exclusão','Confirm deletion'):t('Excluir banco de teste','Delete test database'))+(s.confirm?btn('db-keep',t('Cancelar','Cancel')):''))
 }
 async function changeBench(d,action,file){
  const s=d.state,owner=Learning.book
  if(s.pending)return
  if(action==='confirm'||action==='keep'){s.confirm=action==='confirm';refresh(d);return}
  s.pending=true;s.confirm=false;refresh(d)
  try{
   let input
   if(['sample','faults','upload'].includes(action)){
    if(file&&file.size>262144)throw Error('file')
    input={currency:file?null:CaseFormat.currency(lang),name:file?.name||(action==='sample'?'events.jsonl':'faults.jsonl'),
     text:file?new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer()):action==='sample'?ingestFiles['events.jsonl']:IngestBench.example(lang)}
    action='new'
   }
   if(owner!==Learning.book)return
   s.record=await IngestBench.operate(action,input,s.record?.revision,s.currency)
   s.info=action==='read'?(s.record?t('Checkpoint recuperado.','Checkpoint restored.'):''):action==='new'?t('Arquivo salvo. Nenhuma linha processada.','File saved. No rows processed yet.'):action==='delete'?t('Base removida.','Database cleared.'):t('Gravação confirmada. Consulte as decisões abaixo.','Changes saved. See the decisions below.')
  }catch(err){
   const messages={aborted:t('Transação abortada. A posição, o saldo e o histórico anteriores foram preservados.','Write aborted. Previous position, balance and history preserved.'),file:t('Use um arquivo de teste não vazio de até 256 KiB e 1.000 linhas.','Use a nonempty file with up to 256 KiB and 1,000 rows.'),stale:t('Outra aba alterou a base. Recarregue para ver a nova posição.','Another tab changed this database. Reload to see the new position.')}
   s.info=messages[err.message]||t('Não foi possível concluir a operação. Verifique se o arquivo está em UTF-8 e se há espaço no navegador.','Couldn’t complete the operation. Check that the file uses UTF-8 and your browser has storage space available.')
   if(err.message==='aborted'&&owner===Learning.book)s.record=await IngestBench.operate('read',null,null,s.currency).catch(()=>s.record)
  }finally{
   s.pending=false
   if(active===d&&s===d.state){refresh(d);clearResult(d)}
  }
 }
 document.addEventListener('change',e=>{
  if(e.target.id==='igUpload'&&active?.bench&&e.target.files[0])changeBench(active,'upload',e.target.files[0])
 })

 function handoff(){
  const report=proof()
  const rows=[[get('incident')==='ok',t('Queda e dois reenvios','Crash and two replays')],[!!report,t('Código aprovado nos testes','Code passed the checks')],[!!report&&get('ok-sql')==='1',t('Consulta conferida no seu resultado','Query checked against your result')],[!!get('handoff'+lang).trim(),t('Instruções registradas','Handoff instructions saved')]]
  return `<div class="igList" data-accepted="${rows.every(([ok])=>ok)}">${rows.map(([ok,label],i)=>`<button data-ig-step="${i}">${ok?'✓':'○'} ${label} ${i<3?'↗':''}</button>`).join('')}</div>
   <p>${t('Cada link volta à etapa correspondente. A revisão das instruções cabe a outra pessoa.','Each link returns to its step. A person should review the handoff text.')}</p>
   ${group(dl('events.jsonl')+dl(t('programa.py','program.py'))+dl('audit.sql')+dl('runbook.md')+(report?dl(t('aceitos.json','accepted.json'))+dl('quarantine.json')+dl('history.json')+dl('current.json'):''))}
   <details><summary>${t('O que entregar e como repetir','What to hand over and how to replay')}</summary><p>${t('Guarde events.jsonl e programa.py juntos. Execute python programa.py. O arquivo aceitos.json inclui estado, histórico e quarentena. Para repetir a auditoria em um banco DuckDB novo, baixe também os três JSONs separados e rode audit.sql na mesma pasta.','Save events.jsonl and program.py together. Run python program.py. The accepted.json report contains state, history and quarantine. To repeat the audit in a new DuckDB database, also download the three separate JSON files and run audit.sql in that folder.')}</p><p>${fieldCases[4][2+lang]}</p></details>`
 }
 function panel(d){
  if(d.workshop)return d.workshop.panel(d,get)
  const s=d.state
  switch(d.item.panel){
   case 'bench':return bench(d)
   case 'raw':return raw(s)
   case 'manifest':return stats(['A','B'].map(k=>{const m=Delivery.manifest(ingestFiles[k+'.jsonl']);return [k+'.jsonl',m.rows+t(' linhas · ',' rows · ')+m.bytes+' bytes']}))
   case 'receive':return receive(s)
   case 'publish':return publication(s)
   case 'cursor':case 'limit':return cursor(d)
   case 'live':return live(d)
   case 'queue':case 'incident':return queue(d)
   case 'handoff':return handoff()
   case 'audit':return `<b>${proof()?t('Origem · sua execução Python','Source · your Python run'):t('Origem · exemplo de referência','Source · reference example')}</b><p>${proof()?t('O relatório salvo passou nos controles de replay.','Your saved report passed the replay checks.'):t('Para auditar seu próprio resultado, passe nos testes da etapa Código.','Pass the Code checks to audit your own result.')}</p><details><summary>${t('Ver rejeição e registro aceito','Compare rejected and accepted records')}</summary><pre>${esc((proof()||Delivery.report).quarantine[0].raw)}\n${esc(ingestFiles['events.jsonl'].split('\n')[3])}</pre></details>`
   case 'log':return stats([['Snapshot','≤ 40'],['CDC','41 → 43'],[t('Exclusão','Delete'),'1002 · 41']])
   default:return ''
  }
 }
 function desk(d){
  const it=d.item
  const preview=d.workshop?(it.files??[]):d.bench||d.n===3?[]:it.panel==='live'?['directory.json']:d.n===2?['orders.csv']:d.n===1?['A.jsonl','B.jsonl']:['events.jsonl',...(it.kind==='py'&&!it.project?['ingest.py']:[])]
  const files=preview.filter(name=>name!=='directory.json').map(name=>`<details class="fileRead"><summary>${name}</summary><pre>${esc(d.workshop?d.workshop.files(get)[name]:Delivery.filesFor(lang)[name])}</pre>${dl(name)}</details>`).join('')
  const src=it.kind==='sql'?`<details class="fileRead"><summary>${t('Ver SQL de preparação','View setup SQL')}</summary><pre>${esc(it.extra)}</pre></details>`:''
  const note=it.memo?`<label class="msg">${it.memo==='handoff'?t('Instruções para o plantão','Handoff instructions'):t('Suas anotações','Your notes')}<textarea rows="5" id="igMemo" maxlength="5000">${esc(get(it.memo+lang))}</textarea></label>`:''
  const editorTitle=it.kind==='py'?'Python':'DuckDB SQL'
  const code=it.kind?`<div class="workbench">
   <div class="codeHead"><b><span>❯</span>${editorTitle}</b><div>${btn('reset-code',t('Restaurar código','Reset code'))}${dl('source',it.kind==='py'?'.py':'.sql')}</div></div>
   ${CaseFormat.draftNotice(d.source,lang)}<div class="codeMount"><textarea spellcheck="false" aria-label="${editorTitle}">${esc(d.source)}</textarea></div>
   <div class="runline">${btn('run','▶  '+t('Executar','Run'),false,'class="action"')}<span class="shortcut">Ctrl / ⌘ + Enter</span>${btn('hint',t('Dica','Hint'))}</div>
   <div class="terminal"><div class="resultHead"><b>${t('Resultado','Result')}</b><label><input type="checkbox" checked id="igCheck"> ${t('Verificar resposta','Check answer')}</label></div><div class="pyResult" role="status">${t('Execute o código para ver o resultado.','Run the code to see the result.')}</div></div>
  </div><div class="hintBox take" hidden>${it.tip}</div>
  ${group(btn('undo',t('Recuperar rascunho','Restore draft'),false,'hidden'))}
  ${it.solution?`<details class="deeper"><summary>${t('Ver solução','View solution')}</summary><pre>${esc(it.solution)}</pre>${btn('use',t('Abrir no editor','Open in editor'))}</details>`:''}`:`<details class="deeper"><summary>${t('Dica','Hint')}</summary>${it.tip}</details>`
  return `${['handoff','delivery','runbook','qaReport','handover','proposal','defense','adr'].includes(it.panel)?note:''}${it.panel?`<div class="igPanel">${panel(d)}</div>`:''}
   ${it.kind?files+src:''}${code}<p class="explain">${it.why}</p>${!['handoff','delivery','runbook','qaReport','handover','proposal','defense','adr'].includes(it.panel)?note:''}`
 }
 function page(key,crumbs){
  const d=data(key),{n,i,item,list}=d
  if(d.workshop)return d.workshop.page(d,crumbs,desk,saved)
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n&&!d.bench?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const previous=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P03')}">← ${n?t('Anterior','Previous'):'P03'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('06.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.processing.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse" data-ingest="${key}" style="--tone:var(--tone1)">
  <aside>${portArt}<div class="sideTitle">${t('Ingestão na Farol','Ingestion at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-ingestion">${t('Ver no mapa','Show on map')} ↗</a></aside>
  <article><div class="kicker"><span>${d.bench?t('Bancada de ingestão','Ingestion workbench'):((n===6?t('Projeto','Project'):t('Aula','Lesson'))+' '+key)}</span>${d.bench?`<a href="${courseLink(key)}">← ${key}</a>`:`<a class="igBenchLink" href="${courseLink(key)}/files">${t('Testar arquivo','Test a file')} ↗</a>`}<button data-ing="live-lab">${t('API real','Live API')} ↗</button></div>
  <h1 tabindex="-1">${d.bench?t('Carga com checkpoint','Checkpointed ingestion'):unitText(units[n])[0]}</h1>
  <div class="pathway" ${d.bench?'hidden':''} role="group"  aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
  ${!d.bench?skillGuide(key,item.kind):''}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
  <div class="travel">${d.bench?`<a href="${courseLink(key)}">← ${t('Voltar à aula','Back to lesson')} ${key}</a>`:previous+next}</div>
  <details class="deeper"><summary>${t('Como funciona o laboratório?','How does the lab work?')}</summary>
  <p>${t('Se precisar, revise','If needed, review')} ${relatedUnit('P02')} · ${relatedUnit('P03')}.</p>
  <p>${t('Python e DuckDB executam no navegador com cópias novas a cada tentativa. As falhas e o relógio da Farol são simulações. Só a etapa API real consulta um serviço externo. Os arquivos do laboratório ficam no navegador. Evite dados confidenciais.','Python and DuckDB run in your browser with fresh copies per attempt. Farol’s failures and clock are simulations. Only the Live API step contacts an external service. Lab files stay in your browser. Avoid sensitive data.')}</p>
  <p>${t('A primeira execução pode demorar um pouco. Depois de carregar, o editor permite até 7 segundos por execução em Python e 9 em SQL. As consultas exibem até 100 linhas. Em “Testar arquivo”, o navegador guarda o arquivo, as decisões e o checkpoint. Para sair do editor, pressione Esc e depois Tab.','The first run may take a little longer. Once the editor loads, each Python run has a 7-second limit and each SQL query has a 9-second limit. Queries display up to 100 rows. In “Test a file,” your browser keeps the file, decisions and checkpoint together. Press Esc, then Tab to leave the editor.')}</p>
  <div class="downloads">${Object.keys(Delivery.filesFor(lang)).map(k=>dl(k)).join('')}</div></details>
  <div class="saved">${Learning.labNotice(saved)}</div></article></div>`
 }
 function switchProfile(){
  states.delete('files-0')
  states.delete('files-1')
  if(active?.bench&&$('.igPanel')){
   active.cancel?.()
   active.cancel=null
   active.state={currency:CaseFormat.currency(lang)}
   states.set(active.id,active.state)
   clearResult(active)
   changeBench(active,'read')
  }
 }
 function criteria(key){
  if(!active||active.key!==key||active.bench)return []
  return active.list.flatMap((s,i)=>s.kind?[i]:[])
 }
 // The project panel uses the same acceptance criteria as the deliverables.
 function reviewDelivery(d){
  if(d!==active||d.i!==3||!d.key.startsWith('P'))return
  const gate=$('.igPanel [data-accepted]')
  if(gate)Learning.assess(d.key,'delivery')(gate.dataset.accepted==='true')
 }
 function refresh(d){
  if(active!==d)return
  const host=$('.igPanel')
  if(host)host.innerHTML=panel(d)
  reviewDelivery(d)
 }
 function clearResult(d){
  if(!d.item.kind)return
  $('.pyResult').textContent=t('Execute novamente para conferir.','Run again to check.')
 }
 function change(d,source){
  if(source===d.source)return
  d.source=source
  set('draft-'+d.id,source)
  if(d.key==='P08'){set('dq-pass-'+d.i,'');set('dq-release','');refresh(d)}
  if(d.item.panel==='replay')set('ops-pass','')
  if(d.item.panel==='audit')set('proc-audit','')
  if(d.item.project){
   set('ok-sql','0')
   if(d.item.kind==='py')set('ok-py','0')
  }
  clearResult(d)
 }
 function replace(d,source){
  d.last=d.source
  if(editor)editor.replace(source)
  else{$('.codeMount textarea').value=source;change(d,source)}
  $('[data-ing="undo"]').hidden=false
 }
 function mount(){
  const root=document.querySelector('.ingestCourse')
  const old=active
  active=null
  if(old){old.cancel?.();old.request?.abort();old.state.fetching=false}
  editor?.destroy();editor=null
  if(!root)return
  const d=active=data(root.dataset.ingest)
  if(d.item.panel==='live'&&!d.state.fetching&&!d.state.live.done&&d.state.notice?.includes('…')){d.state.notice='';refresh(d)}
  if(d.bench)changeBench(d,'read')
  if(d.item.memo)$('#igMemo').oninput=e=>{set(d.item.memo+lang,e.target.value);if(['handoff','delivery','runbook','qaReport','handover','proposal','defense','adr'].includes(d.item.panel))refresh(d)}
  if(d.workshop)d.workshop.mount(d,get,set,()=>refresh(d))
  if(d.i===3&&d.key.startsWith('P')){
   const owner=Learning.book
   root.addEventListener('input',()=>{if(owner===Learning.book)reviewDelivery(d)})
  }
  if(!d.item.kind)return
  const parent=$('.codeMount'),plain=parent.querySelector('textarea')
  plain.oninput=()=>change(d,plain.value)
  plain.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute(d)}}
  const py=d.item.kind==='py'
  ;(py?PythonRunner:SqlEngine).load('editor').then(()=>{
   if(active!==d)return
   editor=(py?window.createPythonEditor:window.createSqlEditor)(parent,d.source,py?'Python':'SQL',sql=>change(d,sql),()=>execute(d))
   plain.remove()
  }).catch(()=>{})
 }
 function finish(d,html){
  if(d!==active)return
  d.cancel=null
  $('[data-ing="run"]').textContent='▶  '+t('Executar','Run')
  $('.pyResult').innerHTML=html
 }
 const status=(d,passed,checked)=>checked?`<div class="igFeedback">${passed?t('✓ Resultado correto.','✓ Correct result.'):t('Revise sua resposta. ','Check your answer. ')+d.item.tip}</div>`:''
 function execute(d){
  if(d.cancel){d.cancel();return}
  const source=d.source,checked=$('#igCheck').checked,it=d.item,dir=d.state.live
  const record=d.state.record
  Learning.mark(d.key,2)
  const assess=Learning.assess(d.key,d.i)
  if(d.bench&&(d.state.pending||!record?.history.length))return finish(d,t('Grave pelo menos uma linha antes de auditar.','Commit at least one row before auditing.'))
  if(it.panel==='live'&&!dir.done)return finish(d,t('Conclua a coleta das páginas antes de consultar.','Finish fetching pages before querying.'))
  if(!source.trim())return finish(d,t('Escreva o código no editor.','Enter code in the editor.'))
  $('[data-ing="run"]').textContent='■ '+t('Parar','Stop')
  $('.pyResult').textContent=t('Preparando a execução…','Preparing to run…')
  if(it.kind==='py'){
   d.cancel=PythonRunner.launch({source,checks:checked?it.checks:'',files:d.workshop?d.workshop.files(get):Delivery.filesFor(lang),args:[]},res=>{
    if(active!==d)return
    if(res.kind==='ready'){$('.pyResult').textContent=t('Executando…','Running…');return}
    if(res.kind!=='done')return finish(d,res.kind==='timeout'?t('Tempo esgotado. Revise o laço.','Timed out. Check your loop.'):res.kind==='stopped'?t('Execução interrompida.','Stopped.'):t('Falha ao iniciar o Python. Tente novamente.','Python could not start. Try again.'))
    const r=res.result
    if(source!==d.source)return finish(d,t('O código mudou. Execute de novo.','Code changed. Run again.'))
    if(it.panel==='qaPy'&&checked)QualityUI.verify(d,source,r.pass,set,()=>refresh(d))
    if(it.panel==='replay'&&checked){
     set('draft-'+d.id,source);set('ops-pass',r.pass&&Ops.completed(get)?source:'');refresh(d)
    }
    if(it.project&&checked&&r.pass){
     try{
      const doc=JSON.parse(r.files[t('aceitos.json','accepted.json')])
      if(!equalReport(doc,Delivery.report))throw Error()
      set('verified-source',source);set('draft-'+d.id,source);set('proof-v2',JSON.stringify(doc));set('ok-py','1')
     }catch{r.pass=false}
    }
    if(checked&&it.checks&&source===d.source)assess(r.pass===true&&!r.error)
    finish(d,`<pre>${esc(r.out)}</pre>`+(r.error?`<b>${esc(r.error)} · ${t('linha','line')} ${Number(r.line)||'—'}</b><pre>${esc(r.detail)}</pre>${it.tip}`:status(d,r.pass,checked)))
   })
  }else{
   const snapshot=proof()||Delivery.report
   const expected=d.bench?IngestBench.counts(record.history):it.panel==='live'?[[dir.total,dir.total,dir.rows.filter(x=>x.region==='Aggregates').length]]:it.expected
   d.cancel=()=>SqlEngine.stop()
   SqlEngine.run({files:d.workshop?d.workshop.files(get):{...Delivery.sqlFilesFor(snapshot),'decisions.json':JSON.stringify(record?.history||[]),'directory.json':JSON.stringify(dir.rows)},setup:it.extra,sql:source}).then(res=>{
    if(active!==d)return
    if(res.kind!=='result')return finish(d,`<b>${t('A consulta não terminou.','Query did not complete.')}</b><pre>${esc(res.message||res.kind)}</pre>${it.tip}`)
    if(d.source!==source||dir!==d.state.live||record!==d.state.record)return finish(d,t('A entrada mudou. Execute novamente.','Input changed. Run again.'))
    const r=res.result,ok=SqlCourse.matches(expected,r,source,it)
    if(checked&&!d.bench)assess(ok)
    if(it.panel==='qaSQL'&&checked)QualityUI.verify(d,source,ok,set,()=>refresh(d))
    if(it.panel==='audit'&&checked){set('draft-'+d.id,source);set('proc-audit',ok&&ProcessUI.ready(get)?source:'');refresh(d)}
    if(it.project&&checked&&proof()){set('ok-sql',ok?'1':'0');set('draft-'+d.id,source)}
    finish(d,`${r.count} ${r.count===1?t('linha','row'):t('linhas','rows')}${r.count>100?t(' · primeiras 100',' · first 100'):''}${table(r.columns,r.rows.slice(0,100))}${status(d,ok,checked)}`)
   })
  }
 }
 function equalReport(a,b){
  if(a===b)return true
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
  return Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>Object.hasOwn(a,k)&&equalReport(a[k],b[k]))
 }

 async function collect(d,all){
  const s=d.state
  s.fetching=true
  try{
   do{
    s.notice=t('Buscando página ','Fetching page ')+s.live.next+'…'
    refresh(d)
    d.request=new AbortController()
    const timer=setTimeout(()=>d.request.abort(),20000)
    let next
    try{next=await Delivery.page(s.live,d.request.signal,s.sample)}finally{clearTimeout(timer)}
    if(active!==d)return
    s.live=next
    s.notice=next.done?t('Contagem e códigos conferidos. Execute o SQL.','Total and keys checked. Run the SQL.'):t('Página salva. Você pode continuar de onde parou.','Page saved. You can resume from here.')
   }while(all&&!s.live.done)
  }catch(err){
   if(active!==d)return
   s.notice=(err.name==='AbortError'?t('Leitura interrompida.','Fetch stopped.'):t('Não foi possível carregar a página. ','Couldn’t load the page. ')+err.message)+t(' O checkpoint foi preservado. Tente de novo ou reinicie se a origem mudou.',' Checkpoint kept. Retry or restart if the directory changed.')
  }finally{
   if(active===d){s.fetching=false;d.request=null;refresh(d)}
  }
 }
 function download(d,name){
  const s=d.state,report=proof(),p=IngestLessons.make(lang)[6]
  let content=d.workshop?d.workshop.files(get)[name]:Delivery.filesFor(lang)[name]
  if(name==='source'){name=d.item.kind==='py'?t('programa.py','program.py'):t('consulta.sql','query.sql');content=d.source}
  else if(name===t('programa.py','program.py'))content=get('draft-P05-1',p[1].code)
  if(name==='audit.sql')content=Delivery.sqlSetup+'\n'+get('draft-P05-2',p[2].code)
  if(name==='runbook.md')content=['# '+unitText(units[6])[0],get('handoff'+lang),t('## Conflito e versão posterior','## Conflict and later revision'),get('conflict'+lang)].join('\n\n')
  if(name==='faults.jsonl')content=IngestBench.example(lang)
  if(name==='checkpoint.json')content=JSON.stringify(s.record,null,2)
  if(name==='decisions.json')content=JSON.stringify(s.record.history)
  if(name==='directory.json')content=JSON.stringify(s.live.rows,null,2)
  if(name==='incident.json')content=JSON.stringify(Delivery.ledger(s.passes),null,2)
  if(name===t('aceitos.json','accepted.json')&&report)content=JSON.stringify(report,null,2)
  if(report&&['current.json','history.json','quarantine.json'].includes(name))content=Delivery.sqlFilesFor(report)[name]
  if(name==='incoming'){
   const a=ingestFiles['A.jsonl']
   content={copy:a,change:a.replace('120','125'),cut:a.split('\n')[0]+'\n',empty:''}[s.scenario]
   name='A.jsonl'
  }
  if(typeof content!=='string')return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:'application/octet-stream'}))
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.ingestCourse button'),d=active
  if(!b||!d)return
  const {ing:k,igStep:i}=b.dataset,s=d.state
  if(k==='sample'){s.sample=!s.sample;s.notice=s.sample?t('Usando a cópia de 27/12/2026. Clique em “Buscar página” para começar.','Using the Dec 27, 2026 snapshot. Select “Fetch page” to start.'):'';refresh(d);return}
  if(k==='live-lab'){
   set('05.03','3')
   if(!location.hash.endsWith('/api')){location.hash=courseLink('05.03')+'/api';return}
  }
  if(i!=null||k==='live-lab'){
   if(i!=null){
    if(location.hash.endsWith('/api'))history.replaceState(null,'',courseLink(d.key))
    set(d.key,i)
   }
   render();$('.kicker').scrollIntoView();$('h1').focus({preventScroll:true});return
  }
  if(!k)return
  if(k.startsWith('db-'))return changeBench(d,k.slice(3))
  if(k.startsWith('file-'))return download(d,k.slice(5))
  if(k==='run')return execute(d)
  if(k==='reset-code')return replace(d,d.item.code)
  if(k==='use')return replace(d,d.item.solution)
  if(k==='undo')return replace(d,d.last)
  if(k==='hint'){$('.hintBox').hidden=!$('.hintBox').hidden;return}
  if(k.startsWith('line-'))s.line=Number(k.slice(5))
  if(k.startsWith('scenario-')){s.scenario=k.slice(9);s.checked=false}
  if(k==='compare')s.checked=true
  if(k==='stage-a'){s.a=true;s.message=''}
  if(k==='stage-cut'||k==='stage-b'){s.b=k==='stage-cut'?2:5;s.message=''}
  if(k==='publish'){
   s.message=!s.a||s.b!==5?'missing':s.edition?'same':'ready'
   if(s.message==='ready')s.edition=1
  }
  if(k.startsWith('api-'))s.api=Delivery.api(k.slice(4),s.api)
  if(k==='fetch'||k==='all')return collect(d,k==='all')
  if(k==='abort')return d.request?.abort()
  if(k==='live-reset'){s.live=emptyLive();s.notice='';clearResult(d)}
  if(k==='tick')s.passes[0]++
  if(k==='finish')s.passes[0]=d.item.limit
  if(k==='forget')s.forget=!s.forget
  if(k==='fix')s.fixed=true
  if(k==='drop')s.passes=[5]
  if(k==='resume'||k==='replay')s.passes.push(8)
  if(k==='replay'&&s.passes.join()==='5,8,8')set('incident','ok')
  if(k==='reset'){
   s.passes=[d.item.start||0];s.fixed=s.forget=s.a=false;s.b=s.edition=0;s.message=''
   if(d.item.panel==='incident')set('incident','')
  }
  refresh(d)
  $('[data-ing="'+k+'"]')?.focus({preventScroll:true})
 })
 function hub(){
  return `<section class="sqFurther"><h2>${t('Plantão de ingestão','Ingestion on call')}</h2><p>${t('Receba duas remessas da loja, provoque uma falha e retome a carga sem duplicar valores.','Receive two batches, trigger a crash and recover without double counting.')}</p><div class="sqLabs"><a href="${courseLink('05.01')}">${t('Receber arquivos','Receive files')} →</a><a href="${courseLink('05.03')}/api">${t('API do Banco Mundial','World Bank API')}</a><a href="${courseLink('05.02')}/files">${t('Testar um arquivo','Test a file')}</a><a href="${courseLink('P05')}">${t('Simular incidente','Simulate an incident')}</a></div></section>`
 }
 return {switchProfile,page,mount,hub,criteria}
})()
