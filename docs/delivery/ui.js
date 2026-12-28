const OpsUI=(()=>{
 const units=syllabus.delivery.units,states=new Map()
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const group=x=>`<div class="igControls">${x}</div>`
 const b=(key,text,off=false,selected=null)=>`<button type="button" data-ops="${key}" ${off?'disabled':''} ${selected===null?'':`aria-pressed="${selected}"`}>${text}</button>`
 const pick=(s,key,names)=>group(names.map((name,i)=>b(key+'-'+i,name,false,i===s[key])).join(''))
 const note=text=>`<div class="opsNotice" role="status">${text}</div>`
 const file=name=>`<details class="fileRead"><summary>${name}</summary><pre>${esc(jobFiles[name])}</pre></details>`
 const kit=()=>`${LabAccess.kitInfo('3.11')}<a class="opsKit" download href="delivery/${lang?'en/':''}P07.zip">${t('Baixar projeto Python','Download Python project')} · P07.zip ↓</a>`
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=OpsLessons.make(lang)[n],i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{live:{rows:[]},mode:i,fail:i===2?1:0,tick:0,task:'receive',
   interval:0,day:0,relative:0,guard:0,separate:0,runs:[],kind:i===2?2:0,budget:1,
   fault:1,checked:false,choice:'',scope:0,preview:false,phase:0,shared:0,mount:0,
   image:0,tested:false,approved:false,deployed:false,codeBack:false,dataBack:false})
  return {key,n,i,list,item,id,ops:true,workshop:OpsUI,state:states.get(id),source:get('draft-'+id,item.code)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,list,item}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P05')}">← ${n?t('Anterior','Previous'):'P05'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('08.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.trust.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse opsCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${stationArt}<div class="sideTitle">${t('Orquestração na Farol','Orchestration at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-delivery">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'07.03':'P07')}">${n===6?t('Rever falhas','Review failures'):t('Ir ao plantão','Go on call')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1><div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${skillGuide(key,item.kind)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   <div class="travel">${prev+next}</div>
   <details class="deeper"><summary>${t('Como repetir o laboratório fora do portal?','How do I run this outside the portal?')}</summary>
    <p>${t('Python e SQL rodam aqui no navegador. Os relógios, a concorrência, as falhas e os ambientes são simulados. Para reproduzir o projeto no computador, extraia o kit e abra README.md. Você só precisa de Python 3.11 ou posterior. Docker e Terraform são opcionais.','Python and SQL run in the browser. Clocks, concurrency, failures and environments are simulated. To reproduce the project locally, extract the kit and open README.md. Only Python 3.11 or later is required. Docker and Terraform are optional.')}</p>
    ${kit()}<p>${t('Para conhecer a implementação em outras ferramentas','See how other tools handle this')} · <a href="https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dag-run.html">Airflow</a> · <a href="https://docs.databricks.com/aws/en/jobs/repair-job-failures">Lakeflow Jobs</a> · <a href="https://docs.docker.com/build/building/best-practices/">Docker</a> · <a href="https://developer.hashicorp.com/terraform/language/resources/terraform-data">Terraform</a>.</p>
   </details><div class="saved">${Learning.labNotice(saved)}</div></article></div>`
 }
 function dag(s){
  const g=Ops.dagState(s),names={receive:t('Receber','Receive'),validate:t('Validar','Validate'),apply:t('Aplicar','Apply'),audit:t('Auditar','Audit'),publish:t('Publicar','Publish')}
  const labels={pending:t('Aguarda','Waiting'),running:t('Em execução','Running'),done:t('Concluída','Done'),failed:t('Falhou','Failed'),blocked:t('Bloqueada','Blocked')}
  const info={receive:t('Guarda os arquivos A e B sem alterar o conteúdo.','Saves files A and B without changing the contents.'),validate:t('Lê os arquivos e verifica campos, tipos e operações.','Reads files and checks fields, types and operations.'),apply:t('Calcula uma edição isolada. Os leitores ainda não a veem.','Computes an isolated edition. Readers cannot see it yet.'),audit:t('Compara as linhas recebidas com o manifesto de 3 + 5 mensagens.','Checks input against a manifest of 3 + 5 messages.'),publish:t('Troca a edição que o painel exibe. É aqui que o consumidor percebe a mudança.','Changes the edition shown on the dashboard. This is where readers see a change.')}
  const controls=pick(s,'mode',[t('Paralelo','Parallel'),t('Em série','Serial'),t('Sem barreira','No gate'),t('Com ciclo','Cycle')])+pick(s,'fail',[t('Entrega completa','Complete delivery'),t('Falta E03','Missing E03')])
  if(g.cycle)return controls+note(t('Ciclo detectado. Receber espera Publicar, que depende de Receber. Retire essa ligação escolhendo outro desenho.','Cycle detected. Receive waits for Publish, which depends on Receive. Choose a different design to remove this edge.'))
  const status=g.states,done=status.publish==='done',bad=s.fail&&s.mode===2&&done
  return controls+`<div class="opsClock"><b>07:0${s.tick}</b><span>${t('Prazo','Due')} 07:08</span></div>
   <div class="opsGraph"><svg aria-hidden="true"></svg>
    ${Object.keys(names).map(k=>`<button data-ops="task-${k}" class="${k} ${status[k]}" aria-pressed="${s.task===k}"><b>${names[k]}</b><small>${labels[status[k]]}</small></button>`).join('')}
   </div>`+group(b('tick','+ 1 min',s.tick===g.end)+b('finish',t('Executar até o fim','Run to completion'),s.tick===g.end)+b('reset',t('Reiniciar','Restart')))+
   note(bad?t('Publicado cedo demais. O painel exibe R$ 90 e falta E03.','Published too early. The dashboard shows $90 without E03.'):done?t('Publicado · R$ 140','Published · $140'):status.audit==='failed'?t('Auditoria reprovada. A edição anterior continua ativa.','Audit failed. The previous edition remains active.'):t('O painel ainda exibe a edição anterior.','Readers still see the previous edition.'))+
   `<p><b>${names[s.task]}</b> · ${info[s.task]}<br>${t('Depende de','Depends on')} ${g.dag[s.task].map(x=>names[x]).join(' + ')||'—'} · ${g.schedule[s.task].end-g.schedule[s.task].start} min</p>`
 }
 function interval(s){
  const [a,b]=[[0,30],[0,15],[15,30]][s.interval],day=3+s.relative*s.day
  const selected=Ops.events.map((e,j)=>[j+1,e.arrival,e.id,e.batch]).filter(x=>day===3&&+x[1].slice(3)>=a&&+x[1].slice(3)<b)
  return pick(s,'interval',['10:00 – 10:30','10:00 – 10:15','10:15 – 10:30'])+
   pick(s,'day',[t('4 fev · 7h','Feb 4 · 7 am'),t('5 fev · 7h','Feb 5 · 7 am')])+pick(s,'relative',[t('Dia fixo','Fixed date'),t('Ontem','Yesterday')])+
   note(`R${s.day+1} · ${CaseFormat.date("2026-02-0"+day,lang)} · [${ProcessEngine.clock(a)}, ${ProcessEngine.clock(b)}) UTC−03 · ${selected.length} ${t('linhas','rows')}`)+
   (selected.length?table(['#',t('Chegada','Arrival'),'ID',t('Lote','Batch')],selected):`<p>${t('Não há arquivo desse dia. Confira os parâmetros.','No file for this day. Check the parameters.')}</p>`)
 }
 function lock(s){
  const v={prod:8,dev:8},rows=s.runs.map(id=>{
   const env=id===2&&s.separate?'dev':'prod'
   const stop=s.guard&&v[env]!==8
   if(!stop)v[env]++
   return ['R'+id,env,8,v[env],stop?t('Conflito','Conflict'):t('Gravou','Wrote')]
  })
  return pick(s,'guard',[t('Sem proteção','No guard'),t('Conferir versão','Check version')])+pick(s,'separate',['R1 prod · R2 prod','R1 prod · R2 dev'])+
   group([1,2].map(i=>b('write-'+i,t('Publicar','Publish')+' R'+i,s.runs.includes(i))).join('')+b('reset',t('Reiniciar','Reset')))+
   (rows.length?table(['Run',t('Destino','Target'),t('Leu','Read'),t('Ativa','Active'),t('Ação','Action')],rows):note(t('R1 e R2 estão prontas para gravar.','R1 and R2 are ready to write.')))
 }
 function retry(s){
  const rows=Ops.retry(s.kind,s.budget+1),end=rows.at(-1)
  return pick(s,'kind',[t('Volta na 3ª','Up on 3rd'),t('Fora do ar','Outage'),t('Falta version','Missing version')])+
   `<p>${t('Máximo de tentativas','Maximum attempts')}</p>`+pick(s,'budget',[1,2,3,4,5])+
   table(['#',t('Início (s)','Start (s)'),t('Resposta','Response'),t('Espera (s)','Wait (s)')],rows)+note(end[2]==='ok'?t('Sucesso após ','Success after ')+end[1]+' s':t('Acionar plantão em ','Page on-call at ')+end[1]+' s')
 }
 function receipt(s){
  const answer=s.fault===1?'match':s.fault===2?'conflict':'absent'
  const count=Number(s.fault>0)+Number(s.choice==='append')
  const correct=s.checked&&(s.choice===['append','confirm','stop'][s.fault])
  return pick(s,'fault',[t('Antes','Before'),t('Depois','After'),t('Conteúdo diferente','Different content')])+
   note(`07:00 · timeout · dev / 2026-02-03 / v1 · ${s.checked?answer:'?'}`)+
   group(b('inspect',t('Consultar recibo','Inspect receipt'),!!s.choice)+b('append',t('Gravar','Write'),!!s.choice)+b('confirm',t('Confirmar','Confirm'),!!s.choice)+b('stop',t('Parar','Stop'),!!s.choice)+b('reset',t('Reiniciar','Reset')))+
   (s.choice?note(t('Cópias no destino','Copies at target')+' · '+count+' · '+(correct?t('Decisão segura.','Safe decision.'):count>1?t('Escrita duplicada.','Duplicate write.'):t('Verifique o recibo e só confirme uma entrega idêntica.','Inspect the receipt and confirm only an identical release.'))):'')
 }
 function diff(){
  return table([t('Edição','Edition'),t('Após A','After A'),t('Após B','After B'),t('Conflito na linha','Conflict at row')],[1,2].map(i=>{
   const x=Ops.snapshot(i)
   return ['v'+i,CaseFormat.money(x.a,lang),CaseFormat.money(x.b,lang),'#'+x.conflicts[0]]
  }))
 }
 function rebuild(s){
  return group(b('build',t('Calcular v2','Build v2'),!!s.phase)+b('promote',t('Publicar v2','Publish v2'),s.phase!==1)+b('rollback',t('Voltar a v1','Restore v1'),s.phase!==2)+b('reset',t('Reiniciar','Reset')))+
   note(t('Painel','Dashboard')+' · '+(s.phase===2?'v2':'v1')+' · '+[t('Original','Original'),t('Cópia pronta','Candidate ready'),t('Publicado','Published'),t('Restaurado','Restored')][s.phase])+
   (s.phase?diff()+`<details><summary>${t('Linha do tempo de E02','E02 timeline')}</summary>${table(['#',t('Versão','Version'),'v1 · '+CaseFormat.currency(lang),'v2 · '+CaseFormat.currency(lang)],[[2,1,80,85],[4,2,90,90],[7,2,t('95 · conflito','95 · conflict'),t('95 · conflito','95 · conflict')]])}</details>`:'')
 }
 function environment(s,i){
  return pick(s,'shared',[t('Pastas separadas','Separate paths'),t('Usar prod nos dois','Both use prod')])+
   table([t('Identidade','Identity'),t('Artefato','Artifact'),t('Saída','Output')],[['runner-dev','farol:1.0',s.shared?'out/prod':'out/dev'],['runner-prod','farol:1.0','out/prod']])+
   note(s.shared?t('Plano bloqueado. dev precisa de out/dev.','Plan blocked. dev needs out/dev.'):t('Plano válido · dois destinos.','Valid plan · two targets.'))+
   (i===2?file('main.tf')+kit():file('params.json'))
 }
 function ci(s,i){
  const r=Delivery.ledger([5,8,8],false,!s.image),ok=r.balance===140&&r.state.find(x=>x.id==='E01')?.op==='DELETE'
  return pick(s,'image',[t('1.1 · remove a chave','1.1 · drop key'),t('1.2 · guarda DELETE','1.2 · keep DELETE')])+
   group(b('test',t('Rodar CI','Run CI'))+(i===2?b('approve',t('Aprovar','Approve'),s.approved||!s.tested||!ok)+b('deploy',t('Promover','Promote'),!s.approved||s.deployed):''))+
   (s.tested?table([t('Teste','Test'),t('Esperado','Expected'),t('Obtido','Actual')],[
    ['E01 · #5','deleted',r.history[4].decision],['E01 · #6','stale',r.history[10].decision],[CaseFormat.currency(lang),140,r.balance],[t('Conflitos','Conflicts'),1,r.quarantine.length]])+note(!ok?t('Falhou. Promoção bloqueada.','Failed. Promotion blocked.'):s.deployed?t('Versão 1.2 promovida.','Released 1.2.'):s.approved?t('Aprovado para publicar.','Approved for release.'):t('Testes aprovados.','Checks passed.')):note(t('Esta versão ainda não foi testada.','This build has not been tested yet.')))
 }
 const passed=get=>Ops.completed(get)&&get('ops-pass')&&get('ops-pass')===get('draft-P07-2')
 function incident(d,get){
  const p=Ops.restore(get),s=d.state,k=d.item.panel
  const n=p.attempts.length
  const history=n?table(['#',t('Ação','Action'),t('Registro','Record'),t('Ativa','Active'),t('Escritas','Writes')],p.attempts.map(r=>[r.attempt,r.action,r.status,r.active||'—',r.writes])):''
  const first=t('Termine a etapa Plantão primeiro.','Complete the Incident step first.')
  if(k==='incident'){
   const messages=[t('Destino ainda não consultado.','Destination not checked yet.'),t('Nenhum recibo. A primeira escrita não aconteceu.','No receipt. The first write did not happen.'),t('Recibo v1 encontrado. Saldo R$ 140, duas chaves ativas, E01 excluída.','Found receipt v1. Balance $140, two active keys, E01 deleted.')]
   return file('params.json')+group(b('before',t('Simular falha antes de gravar','Simulate a failure before writing'),!!n)+b('inspect',t('Conferir destino','Check target'),!n||p.confirmed)+b('after',t('Simular perda da resposta','Simulate a lost response'),n!==1||!s.checked)+b('resume',t('Confirmar recibo','Confirm receipt'),n!==2||!s.checked))+
    note(p.confirmed?t('v1 confirmada na tentativa 3.','v1 confirmed on attempt 3.'):messages[s.checked?n:0])+history+
    `<details><summary>${t('Reiniciar o incidente','Reset incident')}</summary><p>${t('As tentativas e o resultado da validação serão apagados. Seus rascunhos serão mantidos.','This clears your attempts and validation result. Your drafts will be kept.')}</p>${group(b('clear',t('Apagar tentativas','Clear attempts')))}</details>`
  }
  if(k==='repair'){
   if(!p.confirmed)return note(first)
   return group(b('preview',t('Ver impacto','Preview'),p.preview)+b('build',t('Recalcular','Rebuild'),!p.preview||p.staged)+b('reject',t('Simular falha na auditoria','Simulate a failed audit'),!p.staged||p.blocked)+b('promote',t('Revalidar e publicar','Recheck and publish'),!p.blocked||n!==3)+b('rollback',t('Restaurar v1','Restore v1'),p.active!=='v2'))+
    note((p.preview?t('A → B → painel · estoque intacto','A → B → dashboard · inventory untouched'):'v1')+(p.blocked&&n===3?t(' · Auditoria falhou. v1 preservada.',' · Audit failed. v1 preserved.'):'')+(n>=4?' · '+t('Ativa','Live')+' '+p.active:''))+(p.staged?diff():'')+history
  }
  if(k==='replay')return history+note(!Ops.completed(get)?t('Você pode treinar. Para validar a entrega, termine as duas primeiras etapas e rode de novo.','Practice now. To verify the project, finish the first two steps and rerun.'):passed(get)?t('✓ Reprodução conferida.','✓ Replay verified.'):t('Compare as cinco ações com o resultado do Python.','Compare these five actions with the Python output.'))
  const checks=[[p.confirmed,t('v1 confirmada sem duplicação','v1 confirmed without duplication')],[n===5,t('Backfill e retorno a v1','Backfill and restore v1')],[passed(get),t('Reprodução em Python','Python replay')],[get('ops-notes'+lang).trim(),t('Roteiro para revisão humana','Handoff for human review')]]
  return history+`<ul data-accepted="${checks.every(x=>x[0])}">${checks.map(([ok,label])=>`<li>${ok?'✓':'○'} ${label}</li>`).join('')}</ul>`+kit()+group(b('export',t('Baixar registro do plantão','Download incident log')+' ↓',!checks.every(x=>x[0])))
 }
 function panel(d,get){
  const s=d.state
  switch(d.item.panel){
   case 'dag':return dag(s)
   case 'interval':return interval(s)
   case 'lock':return lock(s)
   case 'retry':return retry(s)
   case 'receipt':return receipt(s)
   case 'impact':return pick(s,'scope',[t('Só A','A only'),'A + B','A + B + '+t('estoque','inventory')])+group(b('preview',t('Ver impacto','Preview')))+(s.preview?note([t('B ficaria sem reavaliação.','B would remain unchecked.'),t('Escopo correto. A → B → painel.','Correct scope. A → B → dashboard.'),t('A atualização do estoque é desnecessária.','Inventory refresh is unnecessary.')][s.scope]):'')
   case 'switch':return rebuild(s)
   case 'env':return environment(s,d.i)
   case 'container':return pick(s,'mount',[t('Sem saída externa','No output mount'),t('Montar out/','Mount out/')])+group(b('simulate',t('Executar','Run'))+b('remove',t('Remover container','Remove container'),s.phase!==1))+note(!s.phase?t('Arquivo de entrada somente para leitura.','Read-only input.'):!s.mount?t('Falha na gravação. Pasta de saída indisponível.','Write failed. No writable output directory.'):s.phase===1?t('Estado gravado em out/dev/state.json.','Saved out/dev/state.json.'):t('Container removido. O arquivo externo continua disponível.','Container removed. External file still available.'))+file('Dockerfile')+kit()
   case 'ci':return ci(s,d.i)
   case 'rollback':return group(b('code',t('Reverter código','Revert code'),s.codeBack)+b('restore',t('Restaurar dados','Restore data'),s.dataBack)+b('reset',t('Reiniciar','Reset')))+note(`${t('Código','Code')} ${s.codeBack?'1.0':'1.1'} · ${t('Painel','Dashboard')} ${CaseFormat.money(s.dataBack?140:260,lang)} · ${s.dataBack&&s.codeBack?t('Conferir antes de retomar','Reconcile before resuming'):t('Agenda suspensa','Schedule paused')}`)
   default:return incident(d,get)
  }
 }
 function connect(host,s){
  const graph=host.querySelector('.opsGraph')
  if(!graph)return
  const svg=graph.querySelector('svg'),box=graph.getBoundingClientRect()
  const rect=key=>{
   const r=graph.querySelector('.'+key).getBoundingClientRect()
   return {x:r.left-box.left+r.width/2,y:r.top-box.top+r.height/2,w:r.width/2,h:r.height/2}
  }
  const mobile=rect('receive').y!==rect('validate').y
  const lines=[]
  for(const [key,parents] of Object.entries(Ops.waves(s.mode).dag)){
   for(const dep of parents){
    const a=rect(dep),z=rect(key)
    const vertical=mobile?a.y!==z.y:a.x===z.x
    const d=vertical?
     `M${a.x} ${a.y+a.h} V${(a.y+z.y)/2} H${z.x} V${z.y-z.h-4}`:
     `M${a.x+a.w} ${a.y} H${(a.x+z.x)/2} V${z.y} H${z.x-z.w-4}`
    lines.push(`<path d="${d}" marker-end="url(#opsArrow)"/>`)
   }
  }
  svg.innerHTML=`<defs><marker id="opsArrow" markerUnits="userSpaceOnUse" markerWidth="7" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4 0 8Z" fill="var(--sub)" stroke="none"/></marker></defs>`+lines.join('')
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.opsCourse .igPanel')
  if(!host)return
  const s=d.state
  if(d.item.panel==='dag'){
   const observer=new ResizeObserver(()=>connect(host,s))
   observer.observe(host)
   d.request={abort:()=>observer.disconnect()}
   connect(host,s)
  }
  host.onclick=e=>{
   const act=e.target.closest('[data-ops]')?.dataset.ops
   if(!act)return
   const [k,v]=act.split('-')
   if(d.key==='P07'){
    if(k==='inspect')s.checked=true
    else if(k==='export'){
     const a=document.createElement('a')
     const evidence={...Ops.restore(get),actions:Ops.sequence,params:JSON.parse(jobFiles['params.json']),notes:get('ops-notes'+lang),replay:get('ops-pass')}
     a.href=URL.createObjectURL(new Blob([JSON.stringify(evidence,null,2)],{type:'application/json'}))
     a.download='P07-runbook.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);return
    }else{
     const p=Ops.restore(get),count=p.attempts.length
     const next=count<3?count:count>=4?count+3:p.blocked?6:p.staged?5:p.preview?4:3
     if(k==='clear'||Ops.sequence[next]===k){
      set('ops-log',JSON.stringify(Ops.sequence.slice(0,k==='clear'?0:next+1)));set('ops-pass','');s.checked=false
     }
    }
   }else if(k==='task')s.task=v
   else if(k==='write')s.runs.push(+v)
   else if(v!=null){
    s[k]=+v
    s.tick=0;s.runs=[];s.checked=false;s.choice='';s.phase=0;s.preview=false;s.tested=false;s.approved=false;s.deployed=false
   }else if(k==='tick')s.tick++
   else if(k==='finish')s.tick=Ops.waves(s.mode).end
   else if(k==='inspect')s.checked=true
   else if(['append','stop','confirm'].includes(k))s.choice=k
   else if(k==='preview')s.preview=true
   else if(['simulate','build'].includes(k))s.phase=1
   else if(['remove','promote'].includes(k))s.phase=2
   else if(k==='rollback')s.phase=3
   else if(k==='test'){s.tested=true;s.approved=false;s.deployed=false}
   else if(k==='approve')s.approved=true
   else if(k==='deploy')s.deployed=true
   else if(k==='code')s.codeBack=true
   else if(k==='restore')s.dataBack=true
   else if(k==='reset')Object.assign(s,{tick:0,runs:[],checked:false,choice:'',phase:0,codeBack:false,dataBack:false})
   refresh();connect(host,s);host.querySelector(`[data-ops="${act}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('O job das 7h','The 7 am job')}</h2><p>${t('A gravação aconteceu ou só a resposta se perdeu? Confira o recibo antes de repetir a carga.','Did the write fail or was the reply lost? Inspect the receipt before retrying.')}</p><div class="sqLabs">${['07.01','07.03','07.04','P07'].map((k,i)=>`<a href="${courseLink(k)}">${[t('Montar o DAG','Plan the DAG'),t('Testar retries','Test retries'),t('Refazer um lote','Rebuild a batch'),t('Assumir o plantão','Take the shift')][i]} →</a>`).join('')}</div></section>`
 }
 return {page,data,panel,mount,hub,files:()=>Ops.files(lang)}
})()
