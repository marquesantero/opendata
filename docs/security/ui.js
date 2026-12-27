const SecurityUI=(()=>{
 const units=syllabus.security.units,states=new Map()
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const group=x=>`<div class="igControls">${x}</div>`
 const b=(key,text,off=false,selected=null)=>`<button type="button" data-sec="${key}" ${off?'disabled':''} ${selected===null?'':`aria-pressed="${selected}"`}>${text}</button>`
 const pick=(s,key,names)=>group(names.map((name,i)=>b(key+'-'+i,name,false,i===s[key])).join(''))
 const note=text=>`<div class="secNotice" role="status">${text}</div>`
 const S=Safeguards
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=SecurityLessons.make(lang)[n],i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{live:{rows:[]},fields:[...S.fields],field:0,answer:-1,purpose:0,who:0,res:0,verb:1,
   order:0,contact:0,hour:9,grant:0,enabled:true,accessLog:[],env:0,path:0,removed:[],rotation:0,info:0,
   asset:0,method:0,notified:[],mask:0,day:i===2?31:29,hold:0,restore:0,
   audit:['at_utc','principal','resource','operation','decision','contact'],selected:-1,
   temporary:true,member:true,session:true,decision:'',scope:0,action:0,author:0,until:0,prior:0,plan:-1,message:''})
  const state=states.get(id)
  if(state.lang!==lang){state.message='';state.decision='';state.lang=lang}
  if(key==='P09'){
   const p=S.project(get)
   if(p.access)Object.assign(state,{scope:1,action:1,author:1,until:1})
   if(p.choice)state.prior=Number(p.choice==='hold')
   if(p.retention)state.plan=1
  }
  return {key,n,i,list,item,id,workshop:SecurityUI,state:states.get(id),source:get('draft-'+id,item.code)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,list,item}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P08')}">← ${n?t('Anterior','Previous'):'P08'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('10.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.infra.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse secCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${bridgeArt}<div class="sideTitle">${t('Governança na Farol','Governance at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-security">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'09.06':'P09')}">${n===6?t('Rever a auditoria','Review the audit'):t('Ir ao projeto','Go to project')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1><div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${guide(d)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   <div class="travel">${prev+next}</div>
   <details class="deeper"><summary>${t('Como repetir o laboratório fora do portal?','How do I run this outside the portal?')}</summary>
    <p>${t('O laboratório usa pedidos sintéticos, identidades fictícias e permissões simuladas. Não altera contas, não envia relatórios e não exige credenciais. A regra de cinco pedidos e os prazos são escolhas deste exercício.','These labs use synthetic orders, fictional identities and simulated access. No accounts are changed, no reports sent and no credentials required. The group size and retention periods are exercise policies.')}</p>
    <a class="secKit" download href="security/${lang?'en/':''}P09.zip">${t('Baixar o kit de estudo interno','Download the internal study kit')} · P09.zip ↓</a>
    <p>${t('Para aprofundar','Further reading')} · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html">OWASP · Authorization</a> · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html">Logging</a> · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html">Secrets Management</a> · <a href="https://www.ons.gov.uk/methodology/methodologytopicsandstatisticalconcepts/disclosurecontrol/policyonprotectingconfidentialityintablesofbirthanddeathstatistics">ONS · Disclosure control</a>.</p>
   </details><div class="saved">${saved?t('Rascunhos e projeto salvos neste navegador.','Drafts and project saved in this browser.'):t('Rascunhos temporários nesta aba.','Temporary drafts in this tab.')}</div></article></div>`
 }
 function guide(d){
  if(!d.item.kind&&d.key!=='09.01'&&d.key!=='P09')return ''
  return `<details class="skillGuide"><summary>${t('Antes de começar · prática com dados fictícios','Before you start · synthetic data only')}</summary><p>${t('Você pode fazer o projeto só pelos controles visuais. Os códigos são opcionais. Para revisar a métrica, consulte','You can complete the project using the visual controls. Code is optional. To review the metric, see')} ${relatedUnit('P01')}. ${t('Use apenas os exemplos da loja. Nunca cole senhas, chaves ou informações de clientes.','Use the store examples only. Never paste passwords, keys or customer information.')}</p><p>${t('Para começar a programar','New to code? Start with')} · ${relatedUnit('02.01')} · ${relatedUnit('03.01')}.</p></details>`
 }
 const setPick=(s,k,label,vals)=>`<div class="secInput"><b>${label}</b>${pick(s,k,vals)}</div>`
 const options=(s,k,vals)=>group(vals.map(x=>b(k+'-'+x,x,false,s[k]===x)).join(''))
 const chips=(arr,current,key)=>`<div class="secChecks">${arr.map(x=>b(key+'-'+x,(current.includes(x)?'✓ ':'+ ')+x,false,current.includes(x))).join('')}</div>`
 const card=(name,value,description)=>`<div class="secCard"><span>${name}</span><strong>${value}</strong><small>${description}</small></div>`
 const decision=ok=>ok?t('Permitido','Allowed'):t('Negado','Denied')
 const storeTable=()=>table([t('Loja','Store'),t('Elegíveis','Eligible'),t('No prazo','On time')],S.stores.map(x=>[x.code+(x.code==='007'?t(' · Centro',' · Downtown'):t(' · Praia',' · Beach')),x.n,x.hits]))
 const label=key=>({
  order_id:t('Pedido','Order'),store_id:t('Loja','Store'),ordered_on:t('Data da venda','Order date'),amount:t('Valor','Amount'),canceled:t('Cancelado','Canceled'),due_on:t('Prazo','Deadline'),delivered_on:t('Entrega','Delivery'),contact:t('Contato','Contact')
 })[key]
 function fields(s){
  const kept=s.fields,missing=S.minimum.filter(f=>!kept.includes(f)),extra=kept.filter(f=>!S.minimum.includes(f))
  return `<div class="secHead"><b>${t('Uso interno','Internal use')} · ${kept.length}/8</b>${b('empty',t('Limpar seleção','Clear selection'))}</div>
   <div class="secManifest">${S.fields.map(k=>`<button data-sec="field-${k}" aria-pressed="${kept.includes(k)}"><span>${kept.includes(k)?'✓':''}</span><strong>${label(k)}</strong><small>${k}</small></button>`).join('')}</div>
   <div class="secRoute">${card(t('Cálculo interno','Internal metric'),missing.length?'—':S.total.hits+' / '+S.total.n,missing.length?t('Faltam campos','Missing fields'):t('No prazo na rede','On time across stores'))}<span aria-hidden="true">→</span>${card(t('Envio externo','External release'),t('Em revisão','In review'),t('Nenhuma linha enviada','No rows sent'))}</div>`+
   note(missing.length?t('Para comparar as lojas, recoloque ','To compare stores, bring back ')+missing.join(', '):extra.length?t('A conta fecha. Há ',extra.length===1?'The metric works. There is ':'The metric works. There are ')+extra.length+(extra.length===1?t(' campo a mais. Qual deles?',' extra field. Which one?'):t(' campos além do necessário. Retire um por vez e observe a conta.',' extra fields. Remove one at a time and watch the metric.')):t('✓ Só os quatro campos necessários. Confira os grupos internos antes de avaliar o compartilhamento.','✓ Only the four necessary fields remain. Review the internal groups before considering release.'))+
   (missing.length?'':`<details><summary>${t('Conferir a conta por loja','Check store counts')}</summary>${storeTable()}</details>`)
 }
 function classify(s){
  const key=S.fields[s.field],kind=key==='contact'?0:key==='order_id'?1:2
  const team=key==='contact'?t('Atendimento','Support'):key==='amount'?t('Financeiro','Finance'):['order_id','ordered_on','store_id','due_on'].includes(key)?t('Pedidos','Orders'):t('Logística','Logistics')
  return pick(s,'field',S.fields.map(label))+card(key,S.orders[0][key],t('Responsável','Owner')+' · '+team)+pick(s,'answer',[t('Contato direto','Direct contact'),t('Chave de ligação','Linking key'),t('Atributo da operação','Operational attribute')])+
   (s.answer<0?note(t('Escolha a categoria pelo uso principal do campo nesta tarefa.','Classify by the field’s main use in this task.')):note((s.answer===kind?'✓ ':t('Tente outra categoria. ','Try another category. '))+[t('Permite falar com a pessoa.','Reaches a person directly.'),t('Localiza a compra em outros sistemas.','Locates the purchase in other systems.'),t('Descreve a operação. Mesmo assim, pode ser sensível em combinação.','Describes the operation. It can still be sensitive in combination.')][kind]+' '+(S.minimum.includes(key)?t('Entra no cálculo por loja.','Used in the store metric.'):t('Fica fora desse cálculo.','Excluded from this metric.'))))
 }
 function purpose(s){
  return pick(s,'purpose',[t('Análise de prazo','Timeliness analysis'),t('Chamado 1001','Case 1001')])+pick(s,'answer',[t('Sem contato','No contact'),t('Só o chamado','Current case only'),t('Todos os contatos','All contacts')])+
   (s.answer<0?note(t('Escolha um escopo para a equipe.','Choose a scope for the team.')):s.answer===s.purpose?note(s.purpose?t('✓ Atendimento · apenas o chamado aberto · demo-1@example.invalid.','✓ Support · open case only · demo-1@example.invalid.'):t('✓ A métrica continua em quatro de sete.','✓ The metric remains four of seven.')):note(t('Reveja o escopo. Só o atendimento precisa do contato, limitado ao chamado.','Review the scope. Only support needs contact, limited to the case.')))
 }
 function matrix(s){
  const who=S.roles[s.who],res=S.resources[s.res],verb=S.actions[s.verb]
  const permit=(x,y)=>S.allowed(S.evaluate(who,x,y,10))
  return setPick(s,'who',t('Identidade','Identity'),S.roles)+
   `<p>${[t('Serviço de ingestão','Ingestion service'),t('Operação da loja Centro','Downtown operations'),t('Analista interna','Internal analyst'),t('Gestora dos dados','Data owner'),t('Transportadora com autorização vigente','Carrier with a current grant')][s.who]}</p>
   <div class="secMatrix"><div><b>${t('Recurso','Resource')}</b>${[t('Ler','Read'),t('Gravar','Append'),t('Aprovar','Approve')].map(x=>`<b>${x}</b>`).join('')}</div>
    ${S.resources.map((x,i)=>`<div><span>${x}</span>${S.actions.map((a,j)=>`<button data-sec="cell-${i}${j}" aria-label="${x} · ${a} · ${decision(permit(x,a))}" class="${permit(x,a)?'yes':''}" aria-pressed="${s.res===i&&s.verb===j}">${permit(x,a)?'✓':'×'}</button>`).join('')}</div>`).join('')}</div>`+
   note(`${decision(permit(res,verb))} · ${who} → ${verb} → ${res}`)+`<p>${t('Selecione uma célula para testar. A entrada é landing, a fila da loja é schedule_007 e grants é a lista de autorizações.','Select a cell to test. Landing holds the input, schedule_007 is the store queue and grants holds permissions.')}</p>`
 }
 function scope(s){
  const r=S.orders.find(x=>x.order_id===['1008','1007'][s.order])
  const ok=r.store_id==='007'&&!s.contact
  return `<details><summary>${t('Cenário de teste · fila interna da rede','Test fixture · internal network queue')}</summary>${table(['order_id','store_id','due_on'],S.eligible.filter(x=>!x.delivered_on).map(x=>[x.order_id,x.store_id,x.due_on]))}</details>`+
   setPick(s,'order',t('Solicitação de ops_007','Request by ops_007'),t(['1008 · Centro','1007 · Praia'],['1008 · Downtown','1007 · Beach']))+pick(s,'contact',[t('Fila de entregas','Delivery queue'),t('Incluir contato','Include contact')])+
   (ok?table(['order_id','store_id','due_on'],[[r.order_id,r.store_id,r.due_on]]):note(s.order?t('Negado. Esta compra pertence a outra loja.','Denied. Another store owns this order.'):t('Negado. O perfil não inclui contatos.','Denied. This role excludes contacts.')))
 }
 const reasons=()=>({pending:t('Antes do início','Too early'),expired:t('Prazo encerrado','Expired'),ticket:t('Acesso temporário','Temporary grant'),disabled:t('Identidade inativa','Identity disabled'),denied:t('Sem autorização','No grant'),revoked:t('Revogado','Revoked')})
 function grant(s){
  const reason=S.evaluate('analyst','schedule_007','read',s.hour,s.grant===2,s.enabled)
  return card('analyst → schedule_007',!s.enabled?t('Desligada','Offboarded'):[t('Sem pedido','No request'),t('Em análise','In review'),t('Aprovado','Approved')][s.grant],'09:00 ≤ UTC < 11:00')+
   group(b('ask',t('Solicitar','Request'),s.grant!==0||!s.enabled)+b('approve',t('Aprovar como gestora','Approve as owner'),s.grant!==1||!s.enabled)+b('disable',t('Desligar às 10h','Offboard at 10'),!s.enabled)+b('reset',t('Recomeçar','Reset')))+
   options(s,'hour',s.enabled?[8,9,10,11,12]:[10,11,12])+note(`${s.hour}:00 UTC · ${decision(S.allowed(reason))} · ${reasons()[reason]}`)+
   group(b('record',t('Registrar tentativa','Record attempt')))+(s.accessLog.length?table(['UTC',t('Permitido','Allowed'),t('Regra','Policy')],s.accessLog.map(x=>[x.hour+':00',decision(S.allowed(x.reason)),reasons()[x.reason]])):'')
 }
 function vault(s){
  const dev=s.env?'prod':'dev',ref=s.path?'prod':'dev'
  return setPick(s,'env',t('Identidade do job','Job identity'),['svc_dev','svc_prod'])+setPick(s,'path',t('Referência','Reference'),['ref/dev/delivery','ref/prod/delivery'])+
   `<div class="secPath"><span>svc_${dev}</span> → <span>ref/${ref}/delivery</span> → <span>${dev===ref?'✓':'×'}</span></div>`+
   note(dev===ref?t('Acesso autorizado neste ambiente. O valor não aparece no notebook.','Authorized in this environment. The value stays out of the notebook.'):t('Acesso negado. A identidade e o destino pertencem a ambientes diferentes.','Denied. The identity and destination belong to different environments.'))
 }
 function logs(s){
  const rows=[['run_id','R17'],['status','SOURCE_UNAVAILABLE'],['notebook','credential = DEMO_ONLY'],['log','contact = demo-1@example.invalid'],[t('Suporte','Support'),'raw = {order_id: 1001}']]
  const safe=rows.every((x,i)=>s.removed.includes(i)===(i>=2))
  return `<div class="secRedact">${rows.map(([name,text],i)=>b('redact-'+i,`<small>${name}</small><span>${s.removed.includes(i)?t('Retirado','Removed'):text}</span>`,false,s.removed.includes(i))).join('')}</div>`+
   note(safe?t('✓ Restaram o código de erro e a execução.','✓ Only the error code and run ID remain.'):t('Toque em uma linha para retirar ou restaurar. Preserve o que identifica o incidente.','Select a line to remove or restore it. Keep the fields needed to locate the incident.'))
 }
 function rotate(s){
  const r=s.rotation
  return `<div class="secRoute">${card('v1',r===4?t('Retirada','Retired'):r<2?t('Ativa','Active'):t('Reserva','Standby'),'ref/prod') }<span>→</span>${card('v2',r===0?t('Candidata','Candidate'):r===1?t('Testada','Tested'):t('Ativa','Active'),'ref/prod')}</div>`+
   group(b('failed',t('Simular teste com falha','Simulate failed test'),r>1)+b('advance',t('Validar v2','Check v2'),r!==0)+b('switch',t('Mudar referência','Switch reference'),r!==1)+b('probe',t('Conferir carga','Check load'),r!==2)+b('retire',t('Retirar v1','Retire v1'),r!==3)+b('undo',t('Voltar a v1','Revert to v1'),r!==2&&r!==3)+b('reset',t('Recomeçar','Restart')))+
   note(s.info?t('O teste falhou. A carga continua em v1. Corrija a candidata e valide de novo.','Test failed. The load stays on v1. Fix the candidate and retest.'):[t('A equipe do cofre cadastrou v2.','The vault team registered v2.'),t('A candidata passou no teste isolado.','Candidate passed its isolated test.'),t('O job usa v2. Confira uma execução controlada.','The job uses v2. Verify a controlled run.'),t('R18 terminou com sucesso em v2.','R18 succeeded with v2.'),t('Troca concluída. v1 retirada pela equipe do cofre.','Rotation complete. The vault team retired v1.')][r])
 }
 const assets=['due_on','delivered_on','canceled','store_id','contact']
 function catalog(s){
  const entry=[
   [t('Prazo prometido, inclusive','Promised deadline, inclusive'),'DATE',t('Pedidos','Orders'),t('Se faltar, suspenda a classificação até confirmar o prazo.','If missing, suspend classification until the promise is known.')],
   [t('Data da entrega confirmada','Confirmed delivery date'),'DATE',t('Logística','Logistics'),t('Vazio em pedido válido indica entrega em aberto no corte.','A blank on an eligible order means open at cutoff.')],
   [t('Indicador de cancelamento','Cancellation flag'),'0 / 1',t('Pedidos','Orders'),t('Só 0 entra no denominador. Investigue nulos.','Only 0 is eligible. Investigate nulls.')],
   [t('Código da unidade','Store code'),'TEXT',t('Cadastro','Master data'),t('007 e 7 são chaves distintas.','007 and 7 are distinct keys.')],
   [t('Contato simulado do chamado','Fictional case contact'),'TEXT',t('Atendimento','Support'),t('Apenas no chamado. Ausência não altera a métrica.','Case only. Absence has no effect on the metric.')]
  ][s.asset]
  return pick(s,'asset',assets)+card((s.asset===4?'cases.':'orders.')+assets[s.asset],entry[0],entry[1]+' · '+entry[2])+note(entry[3])
 }
 function lineage(s){
  const layers=S.impact(assets[s.asset])
  return pick(s,'asset',assets)+`<div class="secLineage">${layers.map((nodes,i)=>`<div><small>${i===0?t('Origem','Source'):i===1?t('Direto','Direct'):t('Indireto','Indirect')+' · '+i}</small><div>${nodes.map(x=>`<span>${x}</span>`).join('')}</div></div>`).join('')}</div>`+
   note(s.asset===4?t('Atendimento recebe o aviso. A taxa de pontualidade não usa contact.','Notify support. Timeliness does not use contact.'):t('Reveja a transformação com Logística e comunique os consumidores indicados antes da troca.','Review the transformation with Logistics and notify the listed consumers before switching.'))
 }
 function rename(s){
  const fields=['on_time','dashboard','partner_report']
  const copy=S.eligible.map(({due_on,...r})=>({...r,promised_on:due_on,...(s.method?{due_on}:{})}))
  const same=copy.every((row,i)=>row.due_on===S.eligible[i].due_on)
  return pick(s,'method',[t('Troca direta','Direct rename'),t('Manter alias','Keep alias')])+
   card('orders → on_time',same?'promised_on AS due_on':'promised_on',same?`${S.summary(copy).hits} / 7 · ${t('prazos conferidos','deadlines verified')}`:t('Falha · due_on ausente','Failed · missing due_on'))+
   `<p>${t('Simule os avisos para cada equipe.','Simulate notifying each team.')}</p>`+chips(fields,s.notified,'notify')+
   note(same&&s.notified.length===3?t('✓ Cálculo preservado. As três equipes receberam o aviso simulado.','✓ Metric preserved. All three simulated notifications recorded.'):t('Antes da troca, confira os prazos e complete os três avisos.','Check deadlines and complete all three notices before switching.'))
 }
 function mask(s){
  const r=S.orders[0],keys=s.mask===2?S.minimum:['order_id','store_id','contact']
  return pick(s,'mask',[t('Tela','Screen'),t('CSV da fonte','Source CSV'),t('CSV para análise','Analysis CSV')])+
   table(keys,[keys.map(k=>k==='contact'&&!s.mask?'d•••@•••':r[k])])+
   note([t('A tela esconde parte do valor. A origem ainda guarda o contato.','The screen masks part of the value. The source still stores it.'),t('O arquivo bruto expõe o marcador fictício. Não distribua esta exportação.','The raw file exposes the fictional placeholder. Keep this export private.'),t('O arquivo de cálculo interno não inclui contato nem ID do pedido.','The internal metric input omits contact and order ID.')][s.mask])
 }
 function retention(s,i){
  const r=S.retention(s.day,s.hold,s.restore>0),clock=new Date(Date.UTC(2026,1,9+s.day,12))
  const status=exists=>exists?t('Disponível','Present'):t('Descartado','Removed')
  return options(s,'day',[0,29,30,31,35,37])+`<p>${t('Dia','Day')} ${s.day} · ${CaseFormat.date(clock.toISOString().slice(0,10),lang)} · 12:00 UTC</p>`+
   (i===2?pick(s,'hold',[t('Sem exceção','No exception'),t('Exceção aprovada','Approved hold')]):'')+
   table([t('Local','Location'),t('Situação','Status')],[[t('Chamado','Case'),status(r.working)],['Cache',status(r.cache)],[t('Exportação','Export'),status(r.exported)],['Backup',r.backup?t('Isolado','Isolated'):t('Expirado','Expired')],[t('Arquivo restrito','Restricted archive'),r.archive?t('Só um caso','One case only'):'—']])+
   (i===2?group(b('recover',t('Restaurar em isolamento','Restore in isolation'),s.day<30||!r.backup||s.restore>0)+b('open',t('Testar reabertura','Test reopening'),!s.restore)+b('purge',t('Reaplicar descartes','Reapply removals'),s.restore!==1))+
    note(s.message||(!r.backup?t('Não resta backup desta cópia.','This backup has expired.'):s.day<30?t('Avance até o dia 31.','Advance to day 31.'):t('Restaure primeiro em uma área isolada.','Restore to an isolated area first.'))):'')
 }
 function evidence(s){
  const valid=S.auditFields.every(k=>s.audit.includes(k))&&s.audit.length===7
  return chips([...S.auditFields,'contact','amount'],s.audit,'audit')+
   table([t('Campo','Field'),t('Exemplo','Example')],s.audit.map(k=>[k,S.trace[1][S.auditFields.indexOf(k)]??t('Conteúdo do pedido','Order content')]))+
   note(valid?t('✓ A investigação pode usar os sete campos técnicos.','✓ Seven technical fields are available for the investigation.'):t('Confira os sete campos técnicos. Retire os dados da compra e do contato.','Check all seven technical fields. Remove purchase and contact information.'))
 }
 function trail(s){
  return table(['UTC',t('Perfil','Identity'),t('Decisão','Decision'),t('Resultado','Outcome')],S.trace.map(r=>[r[0].slice(0,5),r[1],r[4],r[5]]))+
   pick(s,'selected',S.trace.map(r=>r[0]))+
   (s.selected<0?'':note(S.trace[s.selected][6]+' · '+(s.selected===5?t('✓ Leitura concluída fora da janela. Investigue o grupo herdado.','✓ Read after expiry. Review inherited membership.'):t('Busque uma leitura da analista concluída às 11h ou depois.','Look for a completed analyst read at or after 11:00.'))))
 }
 function remedy(s){
  const label=v=>v?t('Sim','Yes'):t('Não','No')
  return table([t('Caminho','Path'),t('Presente','Present')],[[t('Permissão vencida','Expired permission'),label(s.temporary)],['legacy_group',label(s.member)],[t('Grupo na sessão','Cached membership'),label(s.session)]])+
   group(b('expire',t('Remover permissão vencida','Remove expired grant'),!s.temporary)+b('unlink',t('Remover do grupo','Remove membership'),!s.member)+b('renew',t('Renovar sessão','Refresh session'))+b('attempt',t('Tentar ler','Try read'))+b('reset',t('Reiniciar','Restart')))+note(s.decision||t('Teste a leitura com a configuração atual.','Test a read under the current configuration.'))
 }
 const designs=()=>[t('Entrada completa','Full input'),t('Somente relatório','Report only')]
 function design(s,p){
  return setPick(s,'scope',t('Recurso','Resource'),designs())+setPick(s,'action',t('Permissão','Permission'),[t('Leitura e escrita','Read and write'),t('Só leitura','Read only')])+
   setPick(s,'until',t('Período UTC','UTC window'),[t('Sem prazo','No expiry'),'09:00 – 11:00'])+setPick(s,'author',t('Aprovação','Approval'),[t('Próprio solicitante','Requester'),t('Gestora dos dados','Data owner')])+
   group(b('save',t('Testar e salvar pedido','Test and save request')))+note(s.message||(p.access?t('✓ Pedido aprovado para o relatório.','✓ Request approved for report.'):t('Defina os quatro limites antes de solicitar a revisão.','Set all four limits before review.')))
 }
 function disclose(s,p){
  const [a]=S.stores,n=S.total,prior=!!s.prior
  return storeTable()+pick(s,'prior',[t('Sem envio anterior','No previous release'),t('Centro já divulgado','Downtown data already shared')])+
   (prior?`<p>${t('O que o parceiro descobre ao combinar as duas entregas?','What can the partner learn from both releases?')}</p>
     <div class="secDiff"><div><span></span><span>${t('Rede','Network')}</span><span>${t('Centro','Downtown')}</span><strong>${t('Praia','Beach')}</strong></div>
     <div><span>${t('Elegíveis','Eligible')}</span><b>${n.n}</b><b>− ${a.n}</b><strong>= ${n.n-a.n}</strong></div>
     <div><span>${t('No prazo','On time')}</span><b>${n.hits}</b><b>− ${a.hits}</b><strong>= ${n.hits-a.hits}</strong></div></div>`:
     card(t('Rede inteira','Whole network'),t('4 no prazo em 7 elegíveis','4 on time out of 7 eligible'),t('Nenhum resultado por loja foi divulgado neste cenário.','No store result was released in this scenario.')))+
   `<p>${t('Simule os dois cenários. A última escolha válida define o arquivo do parceiro.','Test both scenarios. The last valid selection determines the partner file.')}</p>`+
   group(b('stores',t('Enviar por loja','Send by store'),false,false)+b('network',t('Só a rede','Network only'),false,p.choice==='network')+b('hold',t('Reter os números','Withhold the figures'),false,p.choice==='hold'))+
   `<p>${p.tried.includes('network')?'✓':'○'} ${t('Sem envio anterior','No previous report')} · ${p.tried.includes('hold')?'✓':'○'} ${t('Centro já divulgado','Downtown data already shared')}</p>`+
   note(s.message||(p.choice?t('Decisão registrada.','Decision recorded.'):t('Teste uma saída para este cenário.','Try a release for this scenario.')))
 }
 function proof(s,p){
  if(!p.access||!p.choice||p.tried.length!==2)return note(t('Aprove o pedido em Acesso e confira os dois cenários de Divulgação para simular as leituras. O SQL já está disponível.','Approve the request in Access and check both Disclosure scenarios before testing reads. SQL is already available.'))
  return group(S.tests.map(([time,,resource],j)=>b('test-'+j,time+' · '+resource,p.logs.includes(S.tests[j]))).join(''))+
   (p.logs.length?table(['UTC',t('Recurso','Resource'),t('Decisão','Decision'),t('Resultado','Outcome')],p.logs.map(r=>[r[0],r[2],r[4],r[5]])):'')+
   setPick(s,'plan',t('Retenção das cópias de trabalho','Working copy retention'),[t('Só apagar a origem','Delete only the source'),t('30 dias, cópias e cache. Controlar backups e exceções.','30 days, copies and cache. Track backups and holds.')])+
   note(p.retention?t('✓ Prazo contado do encerramento do caso. Verifique o descarte antes de reabrir um backup.','✓ Count from case closure. Verify removals before reopening a backup.'):t('Inclua as cópias fora da origem.','Include copies outside the source.'))
 }
 function handover(p,get){
  const done=S.ready(p),written=!!get('sec-note'+lang).trim()
  return `<ul>${[[p.access,t('Autorização mínima','Minimum access')],[p.choice&&p.tried.length===2,t('Dois cenários de divulgação','Both disclosure scenarios')],[p.logs.length===3,t('Três leituras testadas','Three reads tested')],[p.retention,t('Descarte e restauração','Disposal and restore')],[written,t('Nota para revisão humana','Note for human review')]].map(([v,name])=>`<li>${v?'✓':'○'} ${name}</li>`).join('')}</ul>`+
   (done?`<p><b>${t('Prévia externa','External preview')}</b></p><pre>${S.external(p.choice)}</pre>`:note(t('Conclua as decisões e os testes nas partes anteriores.','Finish the earlier decisions and checks.')))+
   group(b('external',t('CSV do parceiro','Partner CSV')+' ↓',!done||!written)+b('internal',t('JSON interno · restrito','Internal JSON · restricted')+' ↓',!done||!written))
 }
 function panel(d,get){
  const s=d.state,p=S.project(get)
  switch(d.item.panel){
   case 'fields':return fields(s)
   case 'classify':return classify(s)
   case 'purpose':return purpose(s)
   case 'matrix':return matrix(s)
   case 'scope':return scope(s)
   case 'grant':return grant(s)
   case 'vault':return vault(s)
   case 'logs':return logs(s)
   case 'rotate':return rotate(s)
   case 'catalog':return catalog(s)
   case 'lineage':return lineage(s)
   case 'rename':return rename(s)
   case 'mask':return mask(s)
   case 'retention':return retention(s,d.i)
   case 'evidence':return evidence(s)
   case 'trail':return trail(s)
   case 'remedy':return remedy(s)
   case 'design':return design(s,p)
   case 'disclose':return disclose(s,p)
   case 'proof':return proof(s,p)
   case 'handover':return handover(p,get)
  }
 }
 function toggle(list,value){
  if(list.includes(value))list.splice(list.indexOf(value),1)
  else list.push(value)
 }
 function download(p,memo,external){
  if(!S.ready(p)||!memo.trim())return
  const link=document.createElement('a')
  const text=external?S.external(p.choice):JSON.stringify(S.evidence(p,memo),null,2)
  link.href=URL.createObjectURL(new Blob([text],{type:external?'text/csv':'application/json'}))
  link.download=external?'partner-report.csv':'P09-INTERNAL.json'
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 }
 function changeProject(p,s,k,v,get,set){
  if(['scope','action','until','author'].includes(k)){
   s[k]=+v;p.access=false;p.logs=[];s.message=''
  }else if(k==='save'){
   p.access=[s.scope,s.action,s.until,s.author].every(x=>x===1)
   s.message=p.access?'':t('Recusado. Limite o recurso, a ação e o horário. Exija aprovação independente.','Denied. Limit the resource, action and time. Require independent approval.')
  }else if(k==='prior'){
   s.prior=+v;p.choice=null;p.logs=[];s.message=''
  }else if(['network','stores','hold'].includes(k)){
   const result=S.review(k,s.prior)
   p.logs=[];p.choice=null
   if(result==='small')s.message=t('Bloqueado. As duas lojas têm menos de cinco pedidos.','Blocked. Both stores have fewer than five orders.')
   else if(result==='difference')s.message=t('Bloqueado. O total permitiria reconstruir os dados de Praia.','Blocked. A total would reveal the Beach store’s figures.')
   else if(!s.prior&&k==='hold')s.message=t('Neste cenário, procure a saída agregada permitida pela regra da Farol.','In this scenario find the aggregate allowed by Farol’s policy.')
   else{
    p.choice=k
    if(!p.tried.includes(k))p.tried.push(k)
    s.message=(k==='network'?t('✓ Somente o total da rede foi aprovado.','✓ Network aggregate only approved.'):t('✓ O arquivo levará apenas o aviso de retenção.','✓ Only the withholding notice will be released.'))+(p.tried.length===1?t(' Agora teste o outro cenário.',' Now try the other scenario.'):'')
   }
  }else if(k==='plan'){
   s.plan=+v;p.retention=s.plan===1
  }else if(k==='test'&&p.access&&p.choice){
   const row=S.tests[+v]
   if(!p.logs.includes(row))p.logs.push(row)
  }else if(k==='internal'||k==='external')return download(p,get('sec-note'+lang),k==='external')
  set('p09-record',JSON.stringify(p))
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.secCourse .igPanel'),s=d.state
  if(!host)return
  host.onclick=e=>{
   const act=e.target.closest('[data-sec]')?.dataset.sec
   if(!act)return
   const [k,v]=act.split('-')
   if(d.key==='P09')changeProject(S.project(get),s,k,v,get,set)
   else if(k==='field'&&d.item.panel==='fields')toggle(s.fields,v)
   else if(k==='empty')s.fields=[]
   else if(k==='cell'){s.res=+v[0];s.verb=+v[1]}
   else if(k==='ask')s.grant=1
   else if(k==='approve')s.grant=2
   else if(k==='disable'){s.enabled=false;s.hour=10}
   else if(k==='record')s.accessLog.push({hour:s.hour,reason:S.evaluate('analyst','schedule_007','read',s.hour,s.grant===2,s.enabled)})
   else if(k==='redact')toggle(s.removed,+v)
   else if(k==='failed'){s.rotation=0;s.info=1}
   else if(['advance','switch','probe','retire','undo'].includes(k)){s.info=0;s.rotation=({advance:1,switch:2,probe:3,retire:4,undo:0})[k]}
   else if(k==='notify')toggle(s.notified,v)
   else if(k==='audit')toggle(s.audit,v)
   else if(k==='recover'){s.restore=1;s.message=t('Backup restaurado em isolamento. Há dados vencidos.','Backup restored in isolation. Expired data present.')}
   else if(k==='purge'){s.restore=2;s.message=t('Descartes reaplicados. Verifique a reabertura.','Removals reapplied. Test reopening.')}
   else if(k==='open')s.message=s.restore===2?t('✓ Verificação concluída. Nenhum registro vencido na área de trabalho.','✓ Verified. No expired working records.'):t('Bloqueado. Reaplique o registro de descartes.','Blocked. Reapply the deletion ledger.')
   else if(k==='reset')Object.assign(s,{grant:0,hour:9,enabled:true,accessLog:[],rotation:0,info:0,temporary:true,member:true,session:true,decision:''})
   else if(k==='attempt')s.decision=s.session?t('Permitido via grupo na sessão. A correção ainda não surtiu efeito.','Allowed via cached group. The fix has not taken effect yet.'):t('✓ Negado. O caminho antigo não concede mais leitura.','✓ Denied. The legacy path no longer grants reads.')
   else if(['expire','unlink','renew'].includes(k)){
    if(k==='expire')s.temporary=false
    if(k==='unlink')s.member=false
    if(k==='renew')s.session=s.member
    s.decision=''
   }else{
    s[k]=+v
    if(k==='purpose'||k==='field')s.answer=-1
    if(k==='day'||k==='hold'){s.restore=0;s.message=''}
   }
   refresh()
   host.querySelector(`[data-sec="${act}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('O pedido da transportadora','The carrier’s request')}</h2><p>${t('Escolha quais campos usar, teste uma autorização temporária e confira o arquivo que o parceiro receberia.','Choose the fields, test a temporary grant and review the proposed partner file.')}</p><div class="sqLabs">${['09.01','09.02','09.04','09.06','P09'].map((k,i)=>`<a href="${courseLink(k)}">${[t('Classificar dados','Classify data'),t('Testar acessos','Check access'),'Lineage',t('Investigar uma leitura','Investigate a read'),t('Revisar relatório','Review report')][i]} →</a>`).join('')}</div></section>`
 }
 return {data,page,panel,mount,files:S.files,hub}
})()
