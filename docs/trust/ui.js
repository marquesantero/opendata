const QualityUI=(()=>{
 const units=syllabus.trust.units,states=new Map()
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const group=x=>`<div class="igControls">${x}</div>`
 const b=(key,text,off=false,selected=null)=>`<button type="button" data-dq="${key}" ${off?'disabled':''} ${selected===null?'':`aria-pressed="${selected}"`}>${text}</button>`
 const pick=(s,key,names)=>group(names.map((name,i)=>b(key+'-'+i,name,false,i===s[key])).join(''))
 const note=text=>`<div class="dqNotice" role="status">${text}</div>`
 const Q=Quality
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=QualityLessons.make(lang)[n],i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{live:{rows:[]},show:0,risk:-1,who:0,source:0,problem:0,choice:-1,eligible:0,mode:i===2?2:0,strict:0,scenario:1,
   csv:Q.csv('offset'),notice:'',bad:10,size:500,ge:0,special:0,loss:80,alarms:i===0?0:10,review:20,
   unchecked:0,goal:99,late:[47,128],phase:0,alert:-1,feedback:null})
  if(item.panel==='qaReport'){
   try{
    const [loss,alarms,review,plan]=JSON.parse(get('dq-config'))
    if([20,50,80,100,150].includes(loss)&&[0,5,9,10,20].includes(alarms)&&[10,20,40].includes(review)&&[null,0,1].includes(plan))
     Object.assign(states.get(id),{loss,alarms,review,plan})
   }catch{}
  }
  return {key,n,i,list,item,id,workshop:QualityUI,state:states.get(id),source:get('draft-'+id,item.code)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,list,item}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P07')}">← ${n?t('Anterior','Previous'):'P07'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('09.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.security.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse dqCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${observatoryArt}<div class="sideTitle">${t('Qualidade na Farol','Quality at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-trust">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'08.03':'P08')}">${n===6?t('Rever a conciliação','Review reconciliation'):t('Ir ao projeto','Go to project')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1><div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${skillGuide(key,item.kind)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   <div class="travel">${prev+next}</div>
   <details class="deeper"><summary>${t('Como repetir o laboratório fora do portal?','How do I run this outside the portal?')}</summary>
    <p>${t('O extrato de','The statement from')} ${relatedUnit('P04')} ${t('e os eventos de','and the events from')} ${relatedUnit('P05')} ${t('são fontes independentes. Use apenas exemplos sintéticos. Baixe o extrato e a suíte na mesma pasta. Execute python3 suite.py com Python 3.10 ou posterior. Para verificar uma cópia, rode python3 suite.py candidate.csv.','are independent sources. Use synthetic examples only. Save the statement and test suite together. Run python3 suite.py with Python 3.10 or later. To check a copy, run python3 suite.py candidate.csv.')}</p>
    <div class="downloads"><a download href="trust/${lang?'en/':''}P08.zip">${t("Kit com solução","Kit with solution")} · P08.zip ↓</a> <a download href="caso/payments.csv">payments.csv ↓</a> <a download href="trust/suite.py">suite.py ↓</a></div>
    <p>${t('Para aprofundar','Further reading')} · <a href="https://sre.google/workbook/implementing-slos/">Implementing SLOs</a> · <a href="https://sre.google/workbook/error-budget-policy/">Error Budget Policy</a></p>
   </details><div class="saved">${saved?t('Rascunhos e decisões salvos neste navegador.','Drafts and decisions saved in the browser.'):t('Dados temporários nesta aba.','Temporary data in this tab.')}</div></article></div>`
 }
 const num=x=>x.toLocaleString(lang?'en-US':'pt-BR',{maximumFractionDigits:2})
 const money=x=>CaseFormat.money(x,lang,Number.isInteger(x)?0:2)
 const stats=rows=>`<div class="igNumbers">${rows.map(([label,v])=>`<div>${label}<b>${v}</b></div>`).join('')}</div>`
 const outcome=code=>({release:t('Publicar','Release'),isolate:t('Isolar','Isolate'),block:t('Bloquear','Block'),hold:t('Aguardar confirmação','Await confirmation'),empty:t('Registrar movimento zero','Record zero activity')})[code]
 function balance(s){
  const rows=Q.copy('offset'),sum=a=>a.reduce((n,r)=>n+Number(r[3]),0)
  const receipt=(name,list)=>`<div><strong>${name}</strong><b>${money(sum(list))}</b><small>${list.length} ${t('lançamentos','entries')}</small></div>`
  return `<div class="dqPair">${receipt(t('Banco','Bank'),Q.lines)}<span>=</span>${receipt(t('Loja','Store'),rows)}</div>`+
   pick(s,'show',[t('Resumo','Summary'),t('Por pagamento','By payment'),t('Só diferenças','Mismatches only')])+
   (s.show?`<div class="dqAmounts"><div><b>ID</b><b>${t('Banco','Bank')}</b><b>${t('Loja','Store')}</b><b>Δ (${CaseFormat.currency(lang)})</b></div>${rows.map(([id,,,amount],j)=>{
    const original=Q.lines[j][3],delta=amount-original
    return delta||s.show===1?`<div class="${delta?'mismatch':''}"><b>${id}</b><span>${original}</span><span>${amount}</span><b>${delta>0?'+':''}${delta}</b></div>`:''
   }).join('')}</div>`:note(t('As duas somas incluem uma devolução de R$ 20. Você liberaria essa cópia?','Both totals include a $20 refund. Would you release this copy?')))
 }
 function risk(s){
  return pick(s,'who',[t('Financeiro','Finance'),t('Analista autorizada','Authorized analyst')])+pick(s,'risk',[t('Usar a nova edição','Use new release'),t('Investigar em separado','Investigate separately'),t('Manter a anterior','Keep prior release')])+
   (s.risk<0?'':note(s.risk===(s.who?1:2)?t('Boa decisão. Registre o corte e avise quem consome a edição.','Good choice. Record the cutoff and notify consumers.'):s.risk===0?t('Os dois valores seguem incorretos. Não use essa cópia como oficial.','Two amounts are still wrong. Do not treat this copy as official.'):t('O financeiro precisa de um corte confiável. A analista precisa acessar as linhas sob investigação.','Finance needs a reliable cutoff. The analyst needs the rows under investigation.')))
 }
 function source(s){
  const id=s.source?'E02':'E01'
  return pick(s,'source',['E01','E02'])+table([t('Fonte','Source'),'ID',t('Operação','Action'),CaseFormat.currency(lang)],[['payments.csv',id,t('Recebimento','Receipt'),Q.lines[s.source][3]],...Delivery.source.filter(x=>x.id===id).map(x=>['events.jsonl',id,x.op+' v'+x.version,x.amount??'—'])])+
   note(t('Compare as versões dentro de cada arquivo. O nome do ID não liga as duas fontes.','Compare versions inside each file. The shared label does not link the sources.'))
 }
 const choices=(s,k)=>pick(s,k,['release','isolate','block'].map(outcome))
 function contract(s){
  const msg=[t('Financeiro confere os dois IDs com o banco antes de liberar.','Finance reconciles both IDs with the bank before release.'),t('Operações separa a etiqueta e mantém a cobrança correta.','Operations isolates the label while preserving the correct charge.'),t('Ingestão confirma a origem e a integridade do arquivo antes de reabrir o fechamento.','Ingestion verifies the source and file integrity before reopening the close.')]
  return pick(s,'problem',[t('Valor divergente','Amount mismatch'),t('Etiqueta ausente','Missing label'),t('Sem extrato','No statement')])+choices(s,'choice')+
   (s.choice<0?'':note(([2,1,2][s.problem]===s.choice?'✓ ':t('Reveja a decisão. ','Reconsider. '))+msg[s.problem]))
 }
 function profile(s){
  const rows=farolData.orders.filter(x=>!s.eligible||x.canceled==='0'),bad=rows.filter(x=>!x.delivered_on)
  return pick(s,'eligible',[t('Todos','All'),t('Sem cancelados','Exclude canceled')])+stats([[t('Pedidos','Orders'),rows.length],[t('Sem data','No date'),bad.length],[t('Percentual','Rate'),num(bad.length*100/rows.length)+'%']])+
   table([t('Pedido','Order'),t('Prazo','Due'),t('Condição','Status')],bad.map(x=>[x.order_id,x.due_on,x.canceled==='1'?t('Cancelado','Canceled'):t('Em aberto','Open')]))
 }
 function drift(s,i){
  const r=Q.profile(s.mode)
  return pick(s,'mode',[t('Original','Original'),'007 → 7','+ channel',t('Sem 2 linhas','Drop 2 rows')])+
   stats([[t('Linhas','Rows'),r.n],[t('Colunas','Columns'),r.width],[t('Sem data','No date'),r.absent]])+
   ['007','7'].map((key,j)=>`<div class="dqFreq"><b>${key}</b><div><i style="width:${100*r.counts[j]/r.n}%"></i></div><span>${r.counts[j]} / ${r.n}</span></div>`).join('')+
   (i===2?pick(s,'strict',[t('Ler por nome','Read by name'),t('Exigir 7 colunas','Require 7 columns')]):'')+
   note(s.mode===1?t('Identidade perdida. Os dois códigos viraram 7.','Identity lost. Both codes became 7.'):s.mode===3?t('Faltam 1007 e 1008. Investigue o corte.','1007 and 1008 are missing. Check the cutoff.'):s.strict&&r.width!==7?t('Leitor incompatível. Esperava 7 posições.','Incompatible reader. Expected 7 positions.'):t('Compatível com este leitor.','Compatible with this reader.'))+
   `<details><summary>${t('Conferir a cópia','Inspect copy')}</summary>${table(Object.keys(r.rows[0]),r.rows.map(Object.values))}</details>`
 }
 const names=()=>[t('Íntegra','Clean'),t('Valores','Amounts'),t('Troca de ID','ID swap'),t('ID repetido','Duplicate ID'),t('Pedido','Order'),t('Data','Date')]
 function coverage(s){
  const key=Q.cases[s.scenario],rows=Q.copy(key),diff=Q.issues(key)
  return pick(s,'scenario',names())+stats([[t('Linhas','Rows'),rows.length],[t('IDs distintos','Distinct IDs'),new Set(rows.map(x=>x[0])).size],['Total',money(rows.reduce((n,r)=>n+ +r[3],0))]])+
   (diff.length?table(['ID',t('Motivo','Reason'),t('Banco','Bank'),t('Cópia','Copy')],diff.map(([id,why,a,c])=>{
    const col=why==='order'?1:why==='date'?2:3
    const show=source=>{const value=source.find(x=>x[0]===id)[col];return col===2?CaseFormat.date(value,lang):value}
    return [id,why,col===3?a:show(Q.lines),col===3?c:show(rows)]
   })):note(t('✓ Oito eventos conferidos.','✓ Eight events checked.')))+`<details><summary>${t('Conferir as linhas','Inspect rows')}</summary>${table(['ID',t('Pedido','Order'),t('Data','Date'),CaseFormat.currency(lang)],rows.map(([id,order,date,amount])=>[id,order,CaseFormat.date(date,lang),amount]))}</details>`
 }
 function workbench(s){
  return pick(s,'scenario',names())+`<label class="dqUpload">${t('CSV sintético · UTF-8 · até 128 KiB','Synthetic CSV · UTF-8 · up to 128 KiB')}<input type="file" accept=".csv,text/csv" id="dqUpload"></label>
   <textarea aria-label="candidate.csv" spellcheck="false" rows="10" id="dqCSV">${esc(s.csv)}</textarea>`+
   group(b('check',t('Conferir com Python','Check with Python'),s.busy)+b('original',t('Baixar referência','Download reference')+' ↓'))+
   `<div class="dqResult" role="status">${s.notice}</div>`
 }
 const options=(s,key,label,values,format=num)=>group(`<strong>${label}</strong>`+values.map(n=>b(key+'-'+n,format(n),false,s[key]===n)).join(''))
 function boundary(s,i){
  const bad=s.bad,total=s.size,base=i===1&&s.ge?total-bad:total
  const inclusive=i===0&&s.ge
  const out=Q.decide(bad,base,inclusive,false,false)
  return options(s,'bad',t('Inválidas','Invalid'),[0,9,10,11,15])+
   (i===1?options(s,'size',t('Recebidas','Received'),[250,500,1000])+pick(s,'ge',[t('Todas as linhas','All rows'),t('Só as boas','Good rows only')]):pick(s,'ge',['> 2%','≥ 2%']))+
   `<div class="dqRule"><span>${bad} ÷ ${base} = <b>${num(100*bad/base)}%</b></span><strong>${outcome(out)}</strong></div>`+
   table([t('Inválidas','Invalid'),'%',t('Decisão','Decision')],[9,10,11].map(x=>{
    const n=i===1&&s.ge?total-x:total
    return [x,num(100*x/n),outcome(Q.decide(x,n,inclusive,false,false))]
   }))+(i===1&&s.ge?note(t('Simulação do denominador incorreto. A regra oficial usa todas as linhas recebidas.','This simulates the wrong denominator. The official rule uses all received rows.')):'')
 }
 function special(s){
  return pick(s,'special',[t('Sem confirmação','Unconfirmed'),t('Zero confirmado','Confirmed zero'),t('Falha crítica','Critical error')])+
   stats([[t('Recebidas','Received'),s.special===2?500:0],[t('Críticas','Critical'),s.special===2?1:0],[t('Taxa geral','Overall rate'),s.special===2?num(.2)+'%':'—']])+
   note(outcome(Q.decide(0,s.special===2?500:0,false,s.special===2,s.special===1)))
 }
 function tax(s,report=false){
  const {loss,alarms,review}=s,x=Q.tax(loss,alarms,review),max=Math.max(x.a,x.b,s.unchecked?12*loss:0)
  const bar=(name,parts)=>`<div class="dqCost"><b>${name}</b><div>${parts.map(n=>`<i style="width:${100*n/max}%"></i>`).join('')}</div><b>${money(parts.reduce((a,b)=>a+b))}</b></div>`
  return options(s,'loss',t('Perda por defeito','Loss per miss'),[20,50,80,100,150],money)+
   options(s,'alarms',t('Alarmes falsos de B','False alarms for B'),[0,5,9,10,20])+
   options(s,'review',t('Por revisão','Per review'),[10,20,40],money)+
   (report?'':pick(s,'unchecked',[t('Comparar A e B','Compare A and B'),t('Incluir cenário sem controle','Include no checks')]))+
   (s.unchecked?`<p>${t('Sem conferência, a loja estima 12 defeitos por mês. A barra extra mostra o custo dessa hipótese.','Without checks the store estimates 12 misses a month. The additional bar shows the cost under this assumption.')}</p>`:'')+
   `<div class="dqLegend"><span>${t('Controle','Control')}</span><span>${t('Perdas','Losses')}</span><span>${t('Revisão','Review')}</span></div>
   <div class="dqViz">${s.unchecked?bar('∅',[0,12*loss,0]):''}${bar('A',[100,loss*8,0])}${bar('B',[400,loss*2,alarms*review])}</div>`+
   table([t('Plano','Plan'),t('Fixo','Fixed'),t('Perdas','Losses'),t('Revisão','Review')],[['A',100,8*loss,0],['B',400,2*loss,alarms*review]])+
   note((x.a===x.b?t('Empate','Tie'):t('Menor custo entre A e B','Lower cost of A and B')+' · '+(x.a<x.b?'A':'B'))+' · '+t('Equilíbrio por defeito em','Break-even per miss at')+' '+money(x.equal))+
   (report?pick(s,'plan',[t('Escolher A','Choose A'),t('Escolher B','Choose B')]):'')
 }
 function slo(s){
  const count=s.late.length,r=Q.service(200,s.goal,count)
  return options(s,'goal','SLO',[98,99,100],n=>n+'%')+options({preset:count},'preset',t('Atrasos','Delays'),[0,1,2,3,5])+
   `<div class="dqGrid" aria-label="${t('200 janelas em ordem. Cada ponto representa uma entrega.','200 windows in order. Each dot represents a delivery.')}">${Array.from({length:200},(_,i)=>`<span class="${s.late.includes(i+1)?'late':''}" title="#${i+1}"></span>`).join('')}</div>`+
   stats([['SLI',num(r.rate)+'%'],['SLO',s.goal+'%'],[t('Atrasos / limite','Late / limit'),count+' / '+r.budget]])+
   note((r.breach?t('Meta descumprida','Target missed'):t('Dentro da meta','Target met'))+' · '+t('Janelas atrasadas','Late windows')+' '+(s.late.join(', ')||'—'))+
   `<p>${t('Cada ponto representa uma entrega prevista. Os círculos vazados indicam atraso.','Each dot is one expected release. Hollow circles indicate late delivery.')}</p>`
 }
 const steps=()=>[t('Registrar chegada','Record arrival'),t('Validar arquivo','Validate file'),t('Recomeçar','Restart')]
 function recovery(s){
  return group(steps().map((name,i)=>b('phase-'+((i+1)%3),name,s.phase!==i)).join(''))+
   table([t('Janela','Window'),t('Prazo','Due'),t('Situação','Status')],[[47,'07:00','07:12 ✓'],[128,'07:00','07:12 ✓'],[200,'07:00',[t('Ausente às 7h15','Missing at 07:15'),t('Recebido às 7h18','Received at 07:18'),t('Validado às 7h21','Validated at 07:21')][s.phase]]])+
   stats([[t('Pendências','Pending'),s.phase===2?0:1],[t('Atrasos','Delays'),3],['SLI',num(98.5)+'%']])
 }
 function alert(s){
  return group([t('Falha no job. Verificar.','Job failed. Check it.'),t('Extrato das 7h ausente. Fechamento suspenso. Usar a edição anterior identificada. Ingestão investiga e atualiza às 7h30. Liberar após conciliação.','7 am statement missing. Closing suspended. Use labeled prior edition. Ingestion will update at 7:30. Resume after reconciliation.'),t('Três atrasos. A equipe está vendo.','Three delays. The team is looking into it.')].map((name,i)=>b('alert-'+i,name,false,s.alert===i)).join(''))+
   (s.alert<0?'':note(s.alert===1?t('✓ O próximo turno conhece a ação e o prazo.','✓ The next shift knows the action and timing.'):t('Quem assume? Qual edição está segura? Quando alguém dará notícias?','Who owns this? Which release is safe? When is the next update?')))
 }
 function triage(s,get){
  const log=Q.progress(get),idx=log.length,entry=Q.decisions[idx]
  const prompts=[t('Oito IDs únicos e todos os campos conferem.','Eight unique IDs. All fields match.'),t('E01 tem +10 e E02 tem −10. O total bate.','E01 is +10 and E02 is −10. The total matches.'),t('O extrato traz E02. A cópia tem E99 no lugar.','The statement has E02. The copy has E99 instead.'),t('E01 apareceu duas vezes na cópia.','E01 appears twice in the copy.'),t('A origem não enviou o arquivo nem confirmou movimento zero.','No file arrived and zero activity was not confirmed.'),t('10 de 500 etiquetas opcionais falharam. O financeiro está íntegro.','10 of 500 optional labels failed. Financial data is intact.'),t('O arquivo chegou 18 minutos tarde. Todos os testes de conteúdo passaram.','Arrival was 18 minutes late. All content checks pass.'),t('A origem corrigiu a cópia. Oito linhas, chaves únicas e todos os campos conferem.','The source corrected its copy. Eight rows, unique keys and all fields match.')]
  const good=Q.checked(get,0)&&Q.checked(get,1),active=Q.released(get)
  return `<div class="dqRule"><strong>${t('Edição ativa','Live release')} · ${active?'v2':'v1'}</strong><b>${idx} / 8</b></div>`+
   (entry?`<p>${prompts[idx]}</p>`+group(['release','isolate','block'].map(code=>b('answer-'+code,outcome(code))).join(''))+
    (s.feedback?note([t('Os valores conferem.','Amounts match.'),t('Uma falha crítica barra todo o fechamento.','A critical failure blocks closing.'),t('Há um ID sem cobertura.','A key is missing.'),t('Uma chave repetida impede a conciliação.','Duplicate keys prevent reconciliation.'),t('Sem extrato não há referência.','There is no reference without the file.'),t('O contrato aceita 2% em quarentena.','The contract allows 2% in quarantine.'),t('Registre o atraso e use a entrega validada.','Log the delay and use the verified delivery.'),t('Confira os resultados da correção.','Check the corrected results.')][idx]):''):
    note(active?t('✓ v2 publicada. v1 preservada. O atraso continua registrado.','✓ v2 released. v1 preserved. The late arrival remains recorded.'):good?t('Conferências concluídas. Falta publicar v2.','Checks complete. Publish v2 next.'):t('Execute e confira a auditoria SQL e a suíte Python para liberar v2.','Run and verify the SQL audit and Python suite to unlock v2.'))+
    group(b('publish',t('Publicar v2','Release v2'),!good||active)))+
   (idx?table([t('Caso','Case'),t('Decisão','Decision')],log.map(x=>[x.scenario,outcome(x.action)]))+`<details><summary>${t('Refazer as decisões','Redo decisions')}</summary>${group(b('restart',t('Limpar decisões e voltar a v1','Clear decisions and restore v1')))}</details>`:'')
 }
 function report(s,get){
  const released=Q.released(get)
  const done=released&&s.plan!=null&&get('dq-notice'+lang).trim()
  return tax(s,true)+note(!released?t('Conclua a auditoria, a suíte e a publicação de v2.','Complete the audit, suite and v2 release.'):done?t('Evidências prontas para revisão.','Evidence ready for review.'):t('Escolha um controle e escreva o comunicado.','Select a control and write the notice.'))+
   group(['payments.csv','cases.csv','audit.sql','suite.py','review.json'].map(name=>b('file-'+name,name+' ↓',!done)).join(''))
 }
 function panel(d,get){
  const s=d.state
  switch(d.item.panel){
   case 'balance':return balance(s)
   case 'risk':return risk(s)
   case 'source':return source(s)
   case 'contract':return contract(s)
   case 'profile':return profile(s)
   case 'drift':return drift(s,d.i)
   case 'coverage':return coverage(s)
   case 'workbench':return workbench(s)
   case 'boundary':return boundary(s,d.i)
   case 'special':return special(s)
   case 'tax':return tax(s)
   case 'slo':return slo(s)
   case 'recovery':return recovery(s)
   case 'alert':return alert(s)
   case 'qaSQL':case 'qaPy':return note(Q.checked(get,d.i)?t('✓ Resultado conferido para o projeto.','✓ Project check passed.'):t('Execute com a conferência ligada para registrar o resultado.','Run with checking enabled to record the result.'))
   case 'triage':return triage(s,get)
   case 'qaReport':return report(s,get)
  }
 }
 function verify(d,source,pass,set,refresh){
  set('draft-'+d.id,source);set('dq-pass-'+d.i,pass?source:'')
  if(!pass)set('dq-release','')
  refresh()
 }
 function download(name,s,get){
  const {loss,alarms,review}=s
  const content={...Q.files(),'audit.sql':QualityLessons.auditSetup+'\n'+get('dq-pass-0'),
   'review.json':JSON.stringify({active:'v2',preserved:'v1',decisions:Q.progress(get),late_minutes:18,disputes:Q.issues('offset'),
    currency:CaseFormat.currency(lang),monthly_cost:{loss,alarms,review,...Q.tax(loss,alarms,review),choice:['A','B'][s.plan]},notice:get('dq-notice'+lang),python:get('dq-pass-1')},null,2)}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content[name]],{type:'text/plain;charset=utf-8'}))
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 function check(d,refresh){
  const s=d.state,text=s.csv
  if(new Blob([text]).size>131072){s.notice=note(t('Use um CSV de até 128 KiB.','Use a CSV up to 128 KiB.'));refresh();return}
  s.busy=true;s.notice=note(t('Conferindo com Python…','Checking with Python…'));refresh()
  d.cancel=PythonRunner.launch({source:`from suite import audit
from pathlib import Path
import json
result = audit(Path("payments.csv").read_text(), Path("candidate.csv").read_text())
print(json.dumps([result["action"],len(result["issues"]),result["issues"][:30]]))`,
   args:[],checks:'',files:{'suite.py':qualitySuite,'payments.csv':Q.raw,'candidate.csv':text}},r=>{
   if(r.kind==='ready')return
   d.cancel=null;s.busy=false
   if(s.csv!==text||r.kind==='stopped'){s.notice='';refresh();return}
   try{
    const [action,n,rows]=JSON.parse(r.result.out)
    s.notice=note(outcome(action)+' · '+n+' '+(n===1?t('ocorrência','issue'):t('ocorrências','issues')))+(n?table([t('ID ou linha','ID or line'),t('Motivo','Reason')],rows):'')+(n>30?note(t('Exibindo as primeiras 30.','Showing the first 30.')):'')
   }catch{s.notice=note(t('Não foi possível concluir. Confira o CSV e tente novamente.','Could not finish. Check your CSV and try again.'))}
   refresh()
  })
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.dqCourse .igPanel'),s=d.state
  if(!host)return
  host.oninput=e=>{
   if(e.target.id!=='dqCSV')return
   s.csv=e.target.value;s.scenario=-1;s.notice=''
   host.querySelector('.dqResult').innerHTML=''
   host.querySelectorAll('[aria-pressed]').forEach(el=>el.setAttribute('aria-pressed','false'))
  }
  host.onchange=async e=>{
   if(e.target.id!=='dqUpload')return
   const file=e.target.files[0]
   if(!file)return
   try{
    if(file.size>131072)throw Error()
    const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    if(!host.contains(e.target))return
    s.csv=text;s.scenario=-1;s.notice=''
   }catch{s.notice=note(t('Arquivo não carregado. Use UTF-8 e até 128 KiB.','File not loaded. Use UTF-8 and up to 128 KiB.'))}
   refresh()
  }
  host.onclick=e=>{
   const act=e.target.closest('[data-dq]')?.dataset.dq
   if(!act)return
   const [k,v]=act.split('-')
   if(k==='original'||k==='file')return download(k==='original'?'payments.csv':v,s,get)
   if(k==='check')return check(d,refresh)
   if(k==='answer'){
    const log=Q.progress(get),[scenario,action]=Q.decisions[log.length]
    s.feedback=v!==action
    if(!s.feedback){log.push({scenario,action});set('dq-log',JSON.stringify(log))}
   }else if(k==='publish'&&Q.progress(get).length===8&&Q.checked(get,0)&&Q.checked(get,1))set('dq-release','v2')
   else if(k==='restart'){set('dq-log','[]');set('dq-release','');s.feedback=null}
   else if(k==='preset')s.late=[47,128,200,82,139].slice(0,+v)
   else{
    s[k]=+v
    if(k==='scenario'){s.csv=Q.csv(Q.cases[s.scenario]);s.notice=''}
    if(k==='problem')s.choice=-1
    if(k==='who')s.risk=-1
    if(['alarms','loss','review'].includes(k))s.plan=null
    if(d.item.panel==='qaReport')set('dq-config',JSON.stringify([s.loss,s.alarms,s.review,s.plan]))
   }
   refresh()
   host.querySelector(`[data-dq="${act}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('O fechamento contestado','The disputed close')}</h2><p>${t('O caixa bate. Dois pagamentos estão errados. Descubra quais e decida o que liberar.','Cash balances. Two payments are wrong. Find them and decide what to release.')}</p><div class="sqLabs">${['08.01','08.03','08.04','08.05','P08'].map((k,i)=>`<a href="${courseLink(k)}">${[t('Conferir o caixa','Check cash'),t('Comparar pagamentos','Compare payments'),'Thresholds','Data Quality Tax',t('Revisar a edição','Review the release')][i]} →</a>`).join('')}</div></section>`
 }
 return {data,page,panel,mount,hub,verify,files:Q.files}
})()
