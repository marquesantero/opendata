const ArchUI=(()=>{
 const units=syllabus.arch.units,states=new Map()
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const group=x=>`<div class="igControls">${x}</div>`
 const b=(key,text,off=false,selected=null)=>`<button type="button" data-arch="${key}" ${off?'disabled':''} ${selected===null?'':`aria-pressed="${selected}"`}>${text}</button>`
 const pick=(s,key,names)=>group(names.map((name,i)=>b(key+'-'+i,name,false,i===s[key])).join(''))
 const note=text=>`<div class="clNote" role="status">${text}</div>`

 const E=Architecture
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=ArchLessons.make(lang)[n],i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{live:{rows:[]},party:0,answer:-1,period:1,offset:0,retry:0,copies:0,extra:0,speed:1,minute:10,
   kind:0,requirements:0,archive:0,publication:0,part:0,fixed:0,key:-1,owner:-1,consumer:0,interfaces:[-1,-1,-1,-1],
   migration:0,clients:[false,false],proof:false,problem:'',now:1,display:-1,online:1,charges:new Map(),action:'',replay:0,
   loss:-1,downtime:-1,restore:0,tab:0})
  return {key,n,i,list,item,id,workshop:ArchUI,state:states.get(id),source:get('draft-'+id,item.code)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,list,item}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P10')}">← ${n?t('Anterior','Previous'):'P10'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('12.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.product.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse clCourse arCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${radarArt}<div class="sideTitle">${t('Arquitetura na Farol','Architecture at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-arch">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'11.06':'P11')}">${n===6?t('Rever a recuperação','Review recovery'):t('Ir ao projeto','Go to project')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1><div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${guide(d)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   ${key==='11.05'||key==='P11'?`<details class="deeper"><summary>${t('Ensaio com banco de dados no computador','Run a local database drill')}</summary><p>${t('Extraia o kit. Na pasta extraída, use Python 3.9 ou posterior. A falha acontece antes de confirmar a exclusão da linha 5. O programa usa SQLite, restaura uma cópia em outro banco e verifica se o replay preserva o saldo.','Unzip the kit and use Python 3.9 or later inside its folder. The simulated interruption occurs before committing the delete on line 5. The script uses SQLite, restores a copy into a separate database and verifies replay preserves the balance.')}</p><pre>python3 recovery_lab.py --crash 5</pre><a class="clKit" href="arch/${lang?'en/':''}P11.zip" download>P11.zip ↓</a></details>`:''}
   <div class="travel">${prev+next}</div>
   <details class="deeper"><summary>${t('Como repetir o laboratório fora do portal?','How do I run this outside the portal?')}</summary>
    <p>${t('A rede e os incidentes são simulados. O código roda no navegador. O kit inclui os dados da Farol, três consultas e um verificador independente do projeto.','Network behavior and incidents are simulated. Code runs in the browser. The kit includes Farol data, three queries and an independent project checker.')}</p>
    <a class="clKit" download href="arch/${lang?'en/':''}P11.zip">${t('Baixar o kit de arquitetura','Download the architecture kit')} · P11.zip ↓</a>
    <p>${t('Para aprofundar','Further reading')} · <a href="https://iceberg.apache.org/docs/latest/reliability/">Iceberg · Snapshots</a> · <a href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">AWS · Idempotency</a> · <a href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_planning_for_recovery_objective_defined_recovery.html">RPO / RTO</a></p>
   </details><div class="saved">${saved?t('Rascunhos e decisões salvos neste navegador.','Drafts and decisions saved in this browser.'):t('Rascunhos temporários nesta aba.','Temporary drafts in this tab.')}</div></article></div>`
 }
 function guide(d){
  return `<details class="skillGuide"><summary>${t('Antes de começar · sem conta de nuvem','Before you start · no cloud account needed')}</summary><p>${t('A Farol é uma rede de lojas fictícia. Você pode resolver o projeto pelos controles visuais. As tarifas são inventadas e todos os valores estão em reais. Para rever orquestração, qualidade e custos, consulte','Farol is a fictional retail chain. You can complete the project with visual controls. Prices are fictional and expressed in US dollars. For orchestration, quality and costs, review')} ${relatedUnit('P07')} · ${relatedUnit('P08')} · ${relatedUnit('P10')}.</p><p>${t('Os exercícios com código são opcionais. Se precisar, comece por','The coding exercises are optional. For a refresher, see')} ${relatedUnit('02.01')} · ${relatedUnit('03.01')}.</p></details>`
 }
 const num=(x,n=0)=>x.toLocaleString(lang?'en-US':'pt-BR',{minimumFractionDigits:n,maximumFractionDigits:n})
 const cash=(x,n=2)=>CaseFormat.money(x,lang,n)
 const sel=(s,k,label,options)=>`<div class="clSel"><b>${label}</b>${pick(s,k,options)}</div>`
 const tile=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`
 const stats=(...arr)=>`<div class="clStats">${arr.map(v=>tile(...v)).join('')}</div>`
 const yn=()=>[t('Não','No'),t('Sim','Yes')]
 const msg=(ok,yes,no)=>note(ok?'✓ '+yes:no)
 const sec=x=>x==null?'∞':(x>=60?Math.floor(x/60)+' min ':'')+(x%60||x===0?x%60+' s':'')
 const stamp=x=>new Date((36000+x)*1000).toISOString().slice(11,19)
 const opts=(s,k,question,options,valid,ok,bad)=>sel(s,k,question,options)+(s[k]<0?'':msg(s[k]===valid,ok,bad))
 const flow=nodes=>`<div class="arFlow">${nodes.map(x=>`<b>${x}</b>`).join('')}</div>`
 function latency(k,s){
  if(k==='interview')return sel(s,'party',t('Quem está falando?','Who is speaking?'),[t('Gerente','Manager'),t('Engenharia','Engineering'),t('Financeiro','Finance')])+
   `<blockquote>${[t('“Se eu souber de uma venda em até 15 minutos, ainda consigo trocar a equipe de doca.”','“If I see the sale within 15 minutes I can still reassign the dock team.”'),t('“Medimos quatro minutos entre a coleta e a publicação. Ainda não medimos a espera pela coleta.”','“We measured four minutes from collection to publication. We have not measured the wait before collection yet.”'),t('“Posso esperar o fechamento diário. Preciso saber quais pagamentos entraram e quem conferiu.”','“I can wait for the daily close. I need to see which payments were included and who checked them.”')][s.party]}</blockquote>`+
   opts(s,'answer',t('Qual compromisso atende à gerente?','Which commitment meets the manager’s need?'),[t('Job a cada 15 min','Run every 15 min'),t('Venda visível em até 15 min','Sale visible within 15 min'),t('Processamento em 4 min','Process in 4 min')],1,t('Compare a hora da venda com a primeira atualização que a exibe.','Compare the sale time with the first refresh showing it.'),t('O pedido que acabou de perder a coleta também entra no prazo.','Include the order that just missed a poll.'))
  const period=[480,600,900][s.period],offset=k==='clock'?[1,period/2,period-1][s.offset]:0,wait=period-offset,total=E.second(period,offset,s.retry)
  const labels=[t('Espera','Wait'),t('Processar e publicar','Process and publish'),'Retry']
  return sel(s,'period',t('Coleta a cada','Poll every'),['8 min','10 min','15 min'])+
   (k==='clock'?sel(s,'offset',t('Hora da venda','Sale time'),[1,period/2,period-1].map(stamp)):sel(s,'retry',t('Tentativa extra','Retry'),['0 min','3 min']))+
   `<div class="arMeter"><div>${[wait,240,180*s.retry].map(x=>`<i style="width:${x/13.2}%"></i>`).join('')}<b></b></div><div class="arLegend">${[wait,240,s.retry*180].map((v,i)=>`<small>${labels[i]} · ${sec(v)}</small>`).join('')}</div></div>`+
   stats([k==='clock'?t('Na tela às','On screen at'):t('Coletas por dia','Polls per day'),k==='clock'?stamp(total+offset):num(86400/period)],[t('Atraso','Delay'),sec(total)],[total>900?t('Excesso','Over by'):t('Folga','Slack'),sec(Math.abs(total-900))])+
   note((total<=900?t('✓ Dentro do limite.','✓ Within target.'):t('Prazo perdido.','Deadline missed.'))+' '+t('A linha vertical marca 15 minutos.','The vertical line marks 15 minutes.'))
 }
 function curve(q,cursor){
  const base=Math.max(...q.points,10000),y=x=>135-112*x/base
  const pts=q.points.map((v,i)=>[i*13+12,y(v)].join(',')).join(' ')
  return `<div class="arPlot"><b>${t('Eventos aguardando','Events waiting')} · ${num(q.points[cursor])}</b>
   <svg viewBox="0 0 544 165" role="img" aria-label="${t('Fila por minuto, pico nos primeiros dez minutos','Queue by minute, burst in first ten minutes')}">
    <rect x="12" y="8" width="130" height="127" fill="var(--warn)"/>
    <path d="M12 135h520M12 79h520M12 23h520" stroke="var(--control)" stroke-dasharray="3 5"/>
    <path d="M12 135 L${pts.replaceAll(' ',' L')} L532 135Z" fill="var(--accent)" opacity=".13"/>
    <polyline points="${pts}" stroke="var(--accent)" stroke-width="3" fill="none"/>
    <path d="M${cursor*13+12} 8v127" stroke="var(--ink)" stroke-width="2"/>
    <circle cx="${cursor*13+12}" cy="${y(q.points[cursor])}" r="5" fill="var(--logo-accent)" stroke="var(--ink)"/>
    ${[0,10,20,30,40].map(n=>`<text x="${n*13+12}" y="157" fill="var(--ink)" text-anchor="middle" font-size="15">${n}</text>`).join('')}</svg>
    <label>${t('Minutos desde o início','Minutes since start')} · ${cursor}<input type="range" min="0" max="40" value="${cursor}" data-minute></label></div>`
 }
 function capacity(k,s){
  if(k==='volume'){
   const n=8640000+120000*s.extra,gb=n/1e6
   return sel(s,'extra',t('Dia com promoção','Promotion day'),yn())+sel(s,'copies',t('Cópias no total','Total copies'),[1,2,3])+
    stats([t('Eventos por dia','Daily events'),num(n)],[t('Uma cópia · dia','One copy · day'),num(gb,2)+' GB'],[t('30 dias · todas','30 days · all'),num(gb*30*(s.copies+1),2)+' GB'])+
    note('100 × '+num(86400)+(s.extra?' + (300 − 100) × 600':'')+' = '+num(n)+' · '+num(1000)+' bytes/'+t('evento','event'))
  }
  const rate=[100,200,250,300,400][s.speed],q=E.peak(rate),at=q.atEnd
  return sel(s,'speed',t('Capacidade em eventos por segundo','Events processed per second'),[100,200,250,300,400])+
   (k==='burst'?curve(q,s.minute):flow([num(at)+' '+t('na frente','ahead'),rate+'/s',sec(Math.ceil(at/rate))]))+
   stats([t('Fila às 10h10','Backlog at 10:10'),num(at)],[t('Espera individual','Individual wait'),sec(Math.ceil(at/rate))],[t('Até zerar','Until empty'),sec(q.drain)])+
   note(k==='burst'?t('O trecho sombreado marca a promoção. A escala vertical se ajusta ao pico da fila.','Shading marks the promotion. The vertical scale follows peak backlog.'):num(at)+' ÷ '+rate+' = '+sec(Math.ceil(at/rate))+' · '+(q.drain==null?t('Sem capacidade livre para drenar.','No spare capacity to drain the queue.'):num(at)+' ÷ ('+rate+' − 100) = '+sec(q.drain)))
 }
 function storage(k,s){
  const choices=['Warehouse','Data lake','Lakehouse']
  if(k==='snapshot'){
   const live=s.publication===0,first=s.part===2||live&&s.part===1,total=first?90:120,second=s.part===2?110:80
   return sel(s,'publication',t('Como publicar','Publication method'),[t('Substituir no lugar','Overwrite in place'),t('Trocar o snapshot','Switch snapshot')])+
    sel(s,'part',t('Escrita da v2','Writing v2'),[t('Antes','Before'),t('Arquivo 1 pronto','File 1 ready'),t('Os dois prontos','Both ready')])+
    table([t('Arquivo','File'),'v1','v2',t('Visível','Visible')],[[1,120,90,total],[2,80,110,second]])+
    stats([t('Soma lida','Sum read'),cash(total+second)],[t('Versão lida','Version read'),s.part===2?'v2':first?t('Misturada','Mixed'):'v1'])+
    note(first&&s.part===1?t('A soma 170 nunca existiu como versão publicada. O leitor combinou arquivos de dois lotes.','170 was never a published total. The reader combined files from two batches.'):t('O leitor vê um lote completo. A soma de 200 sozinha não identifica a versão.','The reader sees a complete batch. The total of 200 alone cannot identify its version.'))
  }
  const pickKind=sel(s,'kind',t('Proposta','Proposal'),choices)
  if(k==='trade'){
   const items=[
    [t('Tabelas e escritas','Tables and writes'),t('Motor gerenciado','Managed engine'),t('Equipe publica manifestos','Team publishes manifests'),t('Catálogo e protocolo de commit','Catalog and commit protocol')],
    [t('Leituras simultâneas','Concurrent reads'),t('Snapshots do motor','Engine snapshots'),t('Leitor fixa manifesto','Reader pins manifest'),t('Leitor fixa snapshot','Reader pins snapshot')],
    [t('Isolamento','Isolation'),t('Filas de consulta','Query queues'),t('Compute separado','Separate compute'),t('Compute separado','Separate compute')],
    [t('Custo a medir','Measure cost of'),t('Capacidade reservada','Reserved capacity'),t('Leitura e manutenção','Scans and maintenance'),t('Compute e compactação','Compute and compaction')],
    [t('Portabilidade','Portability'),t('Exportar tabelas e SQL','Export tables and SQL'),t('Arquivos e convenções','Files and conventions'),t('Testar leitores e catálogo','Test readers and catalog')],
    [t('Recuperação','Recovery'),t('Backup validado','Verified backup'),t('Reprocessar originais','Replay originals'),t('Snapshot retido e backup','Retained snapshot and backup')]]
   return pickKind+table([t('Responsabilidade','Responsibility'),choices[s.kind]],items.map(r=>[r[0],r[s.kind+1]]))
  }
  const stored=s.archive||s.kind===1
  return sel(s,'requirements',t('Pedido da equipe','Team request'),[t('SQL diário','Daily SQL'),t('SQL e replay dos originais','SQL and raw replay')])+pickKind+
   (s.kind!==1?sel(s,'archive',t('Guardar também os originais','Retain originals too'),yn()):sel(s,'fixed',t('Adicionar motor SQL e manifesto','Add SQL engine and manifest'),yn()))+
   flow([t('Origem','Source'),...(stored?[t('Originais','Raw files')]:[]),...(s.kind===1?s.fixed?[t('Manifesto','Manifest'),'SQL']:[]:[choices[s.kind]]),s.kind===1&&!s.fixed?'?':t('Painel','Dashboard')])+
   note(s.kind===1&&!s.fixed?t('Há arquivos, mas falta o caminho de consulta e uma regra para publicar um lote completo.','Files exist, but a query path and a complete-batch publication rule are missing.'):!stored&&s.requirements?t('O relatório funciona. Se a foto original mudar, de onde virá o replay?','Reporting works. If a source photo changes, where will replay get the original?'):stored&&!s.requirements?t('✓ O relatório funciona. Confirme se alguém precisa dos originais antes de pagar por essa retenção.','✓ Reporting works. Confirm a need for raw files before paying for retention.'):t('✓ O desenho cobre o pedido. Agora confira quem garante uma leitura consistente.','✓ This covers the request. Now identify who guarantees consistent reads.'))
 }
 function contracts(k,s){
  if(k==='domains')return table(['event_id','order_id',t('Caixa','Cash')],E.files()['payments.csv'].trim().split('\n').filter(x=>x.includes(',1001,')).map(x=>{const a=x.split(',');return [a[0],a[1],cash(+a[3])]}))+
   opts(s,'key',t('Chaves de Pedidos e Pagamentos','Orders and Payments keys'),['order_id / order_id','order_id / event_id'],1,t('As duas movimentações ficam distintas.','Each movement keeps a distinct key.'),t('O estorno e a cobrança têm o mesmo order_id.','The charge and refund share an order_id.'))+
   opts(s,'owner',t('Quem confere o estorno?','Who checks the refund?'),[t('Pedidos','Orders'),t('Pagamentos','Payments')],1,t('Pagamentos registra BRL com sinal por evento no extrato diário. Pedidos publica uma venda em BRL por pedido em até 15 min.','Payments publishes signed USD per event on a daily statement. Orders publishes a sale in USD per order within 15 min.'),t('O estorno é um movimento de caixa.','A refund is a cash movement.'))
  if(k==='interfaces'){
   const i=s.consumer,a=s.interfaces[i]
   return sel(s,'consumer',t('Consumidor','Consumer'),[t('Expedição','Dispatch'),t('Financeiro','Finance'),t('Atendimento','Support'),t('Auditoria externa','External audit')].map((x,j)=>(s.interfaces[j]===[2,0,3,1][j]?'✓ ':'')+x))+
    opts({interface:a},'interface',[t('Receber cada mudança assim que acontecer','React to each change as it occurs'),t('Agrupar o dia por loja em SQL','Group today by store in SQL'),t('Consultar um pedido por ID sem liberar a tabela','Look up one order by ID without table access'),t('Receber uma cópia fechada sem acesso ao sistema','Receive a sealed copy without system access')][i],[t('Tabela','Table'),t('Arquivo','File'),t('Evento','Event'),'API'],[2,0,3,1][i],[t('Inclua versão e chave para lidar com reenvios.','Include version and key to handle retries.'),t('Publique um corte validado e estável.','Publish a stable, verified cutoff.'),t('Autorize a leitura por pedido e limite os campos.','Authorize each lookup and limit fields.'),t('Inclua versão, total e contagem no manifesto.','Include version, total and count in a manifest.')][i],t('Pense na frequência, na granularidade e no acesso permitido. Teste uma interface mais direta para este caso.','Consider frequency, grain and access. Try a more direct fit for this case.'))
  }
  const parallel=s.migration===2,done=s.migration===3
  return group(b('break',t('Trocar no mesmo campo','Change in place'),parallel||done)+b('parallel',t('Publicar v1 e v2','Publish v1 and v2'),parallel||done)+b('reset',t('Reiniciar','Reset')))+
   table([t('Leitor','Reader'),t('Campo','Field'),t('Valor exibido','Displayed')],s.clients.map((m,i)=>[[t('Painel','Dashboard'),t('Caixa','Cash')][i],m?'amount_cents':'amount',cash(s.migration===1?8000:80)]))+
   group(s.clients.map((m,i)=>b('client-'+i,t('Migrar ','Migrate ')+[t('painel','dashboard'),t('caixa','cash')][i],!parallel||m)).join('')+b('observe',t('Verificar últimos 7 dias','Check last 7 days'),!parallel||s.proof)+b('retire',t('Desativar v1','Retire v1'),!parallel))+
   note(s.problem?t('Bloqueado. Migre os dois leitores e confirme uma semana simulada sem leitura da v1.','Blocked. Migrate both readers and confirm a simulated week with no v1 traffic.'):done?t('✓ v1 retirada após a verificação. Ambos usam 8.000 centavos em BRL.','✓ v1 retired after verification. Both use 8,000 cents in USD.'):s.proof?t('Sete dias simulados sem tráfego na v1.','Seven simulated days with no v1 traffic.'):s.migration===1?t('A unidade mudou sem aviso. Publique em paralelo para restaurar a v1.','Unit changed silently. Publish in parallel to restore v1.'):parallel?t('v1 · R$ 80 / v2 · 8.000 centavos (BRL)','v1 · $80 / v2 · 8,000 cents (USD)'):'v1 · '+cash(80))
 }

 function replayView(stage){
  const r=E.replay(stage)
  return stats([t('Saldo do fluxo','Stream balance'),cash(r.amount)],[t('Conflitos no histórico','Historical conflicts'),r.quarantined])+
   table(['ID','v',t('Estado','State'),CaseFormat.currency(lang)],r.state.map(x=>[x.id,x.version,x.op,x.amount??'—']))+
   (stage?note([null,t('A linha 7 diverge da 4. E02 v2 fica em 90 e a divergência vai para revisão.','Line 7 conflicts with 4. E02 v2 stays at 90 and the discrepancy goes to review.'),t('✓ Repetir o arquivo mantém o saldo. E01 continua excluído.','✓ Replaying the file preserves the balance. E01 stays deleted.'),t('✓ O produtor confirmou 95 em E02 v3. A decisão anterior continua auditável.','✓ The producer confirmed 95 in E02 v3. Earlier decisions remain auditable.')][stage]):'')+
   `<details><summary>${t('Ver decisões por tentativa','Inspect decisions by attempt')}</summary>${table([t('Tentativa','Attempt'),t('Linha','Line'),'ID',t('Decisão','Decision')],r.actions.map(x=>[x.attempt,x.line_no,x.id,x.decision]))}</details>`
 }
 function incident(k,s){
  if(k==='replica'){
   const at=[3,15,23,28][s.now],back=at===28
   return sel(s,'now',t('Hora local','Local time'),['10:03','10:15','10:23',t('10:28 · retorno validado','10:28 · validated return')])+
    stats([t('Origem','Source'),cash(at<15?200:210)],[t('Réplica','Replica'),cash(back?210:200)],[t('Idade do corte','Cutoff age'),(back?0:at-3)+' min'])+
    sel(s,'display',t('Como publicar?','How to display?'),[t('Como saldo atual','As current'),t('Com corte explícito','Show cutoff'),t('Autorizar pelo painel','Authorize from dashboard')])+
    note(s.display===2?t('O painel não é a autoridade para aprovar cobranças.','A dashboard cannot approve charges.'):s.display===1?(back?t('✓ Atualizado às 10h28.','✓ Updated at 10:28.'):t('✓ Último corte às 10h03. Conexão interrompida. Use apenas para consulta histórica.','✓ Last cutoff at 10:03. Connection down. Historical use only.')):s.display===0&&!back?t('O horário da última atualização desapareceu. Há risco de decisão com uma cópia antiga.','Last update time is hidden. A stale copy could drive decisions.'):t('Confira se a origem está disponível e qual foi o corte da réplica.','Check source availability and the replica cutoff.'))
  }
  if(k==='charge'){
   const prompts={lost:t('A autoridade gravou K1, mas o caixa não recebeu resposta. O resultado ainda é incerto para o caixa.','The authority stored K1 but checkout received no response. The outcome is still unknown to checkout.'),duplicate:t('✓ K1 já existe. O serviço devolveu a decisão gravada.','✓ K1 already exists. Service returned the saved decision.'),changed:t('Recusado. A chave é a mesma, mas o valor mudou.','Rejected. Same key, different amount.'),extra:t('K2 criou outra cobrança para a mesma intenção. A equipe precisa tratar a duplicidade.','K2 created a second charge for one intent. The team must resolve the duplicate.'),offline:t('Decisão pendente. Sem acesso à autoridade, o caixa não confirma nem repete a cobrança localmente.','Pending. Without the authority, checkout cannot confirm or reissue the charge locally.')}
   return sel(s,'online',t('Autoridade acessível','Authority reachable'),yn())+
    group(b('lost',t('Cobrar e perder resposta','Charge, lose reply'),s.charges.size>0)+b('same',t('Repetir K1','Retry K1'),!s.charges.size)+b('changed','K1 · '+CaseFormat.money(90,lang),!s.charges.size)+b('extra','K2 · '+CaseFormat.money(80,lang),!s.charges.size||s.charges.has('K2'))+b('reset',t('Reiniciar','Reset')))+
    stats([t('Registros na autoridade','Authority records'),[...s.charges.keys()].join(', ')||'—'],[t('Total gravado','Recorded total'),cash(s.charges.size*80)])+note(prompts[s.action]||t('Você vê os dois lados do incidente. Comece com K1 e R$ 80.','You can see both sides. Start with K1 and $80.'))
  }
  return sel(s,'replay',t('Estado depois de','State after'),[t('3 linhas','3 rows'),t('Arquivo inteiro','Full file'),t('Reenvio','Redelivery'),t('Correção v3','Correction v3')])+replayView(s.replay)
 }
 const plans=()=>[t('Cópia das 10h10','10:10 copy'),t('Cópia das 10h20','10:20 copy'),t('Cópia das 10h25','10:25 copy')]
 const restoreRows=()=>[['10:10','11:05',20,35],['10:20','11:10',10,40],['10:25','11:25',5,55]]
 const drillTable=()=>table([t('Cópia','Copy'),t('Validação','Verified'),t('Perda potencial','Potential loss'),t('Retomada','Recovery')],restoreRows().map(([a,z,r,o])=>[a,z,r+' min '+(r<=15?'✓':'×'),o+' min '+(o<=45?'✓':'×')]))
 function recovery(k,s,memo){
  if(k==='drill')return flow(['10:10 · '+t('Cópia','Copy'),'10:30 · '+t('Falha','Failure'),'10:55 · '+t('Ligado','Online'),'11:05 · '+t('Validado','Verified')])+
   opts(s,'loss',t('Perda potencial · RPO de 15 min','Potential loss · 15 min RPO'),['15 min','20 min','35 min'],1,t('A janela excedeu a meta em cinco minutos.','The gap exceeds target by five minutes.'),t('Meça da cópia até a falha.','Measure from copy to failure.'))+
   opts(s,'downtime',t('Indisponibilidade · RTO de 45 min','Downtime · 45 min RTO'),['25 min','35 min','55 min'],1,t('O serviço voltou com dez minutos de folga.','Recovery finished ten minutes inside target.'),t('Meça da falha até a validação financeira.','Measure from failure to financial validation.'))
  const [copy,verified,loss,down]=restoreRows()[s.restore]
  const compare=sel(s,'restore',t('Ensaio das 10h30','10:30 drill'),plans())+flow([copy,'10:30',verified])+
   stats([t('Perda potencial','Potential loss'),loss+' min / 15 min'],[t('Retomada','Recovery'),down+' min / 45 min'])+msg(s.restore===1,t('Os dois objetivos foram atendidos.','Both objectives met.'),s.restore===0?t('A recuperação terminou a tempo. A cópia deixa uma lacuna grande demais.','Recovery finished on time. The copy gap is too large.'):t('A cópia protege os dados recentes, mas a validação terminou tarde.','The copy protects recent data, but verification ran late.'))
  return compare+(k==='adr'?`<label class="arDate">${t('Data da próxima revisão','Next review date')} <input type="date" lang="${t('pt-BR','en-US')}" data-review value="${s.date||''}">${s.date?' · '+CaseFormat.date(s.date,lang):''}</label>`+group(b('adr',t('Baixar registro','Download record')+' · JSON ↓',!memo.trim()||!s.date)):'')
 }
 const pathNames=i=>[t('Pagamentos','Payments'),i?t('Log durável','Durable log'):t('Arquivos brutos','Raw files'),i?t('Tabelas versionadas','Versioned tables'):'Warehouse SQL',t('Painel · 15 min','Dashboard · 15 min'),t('Fechamento diário','Daily close')]
 function schematic(p,id){
  const d=E.designs(p)[id],n=pathNames(id)
  return `<div class="arPlan"><strong>${d.design} · ${n[2]}</strong>${flow(n.slice(0,3))}<div class="arFork"><b>${n[3]}</b><b>${n[4]}</b></div><small>${d.events_per_s}/s · ${sec(d.poll_s)} · ${cash(d.daily_cost)}/${t('dia','day')}</small></div>`
 }
 function drawing(p){
  const designs=E.designs(p)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1060" height="520" viewBox="0 0 1060 520" font-family="Arial, sans-serif" fill="#183844"><rect width="1060" height="520" fill="#f7faf9"/><text x="36" y="42" font-size="24" font-weight="bold">Farol · P11 · ${t('Arquitetura de dados','Data architecture')}</text>
   ${designs.map((d,i)=>`<g transform="translate(36 ${68+i*213})"><text y="25" font-size="18" font-weight="bold">${d.design} · ${d.events_per_s}/s · ${sec(d.poll_s)} · ${cash(d.daily_cost)}/${t('dia','day')} · ${t('Limite','Bound')} ${sec(d.budget_s)} ${p.choice===i?'✓':''}</text>
   <path fill="none" d="M80 108H725V72H855M725 108V145H855" stroke="#16685f" stroke-width="3"/>
   ${pathNames(i).map((x,j)=>`<g transform="translate(${[0,242,484,760,760][j]} ${[80,80,80,44,117][j]})"><rect width="216" height="56" rx="8" stroke="#16685f" fill="${j>2?'#ffdda5':'#d6eee9'}"/><text x="108" y="34" font-size="16" text-anchor="middle">${x}</text></g>`).join('')}</g>`).join('')}<text x="36" y="495" font-size="15">${t('Dimensionamento de Pagamentos. Pedidos segue por uma rota independente. Valores fictícios.','Payments sizing. Orders follows a separate path. Fictional prices.')}</text></svg>`
 }
 const ownerChoices=()=>[t('Plataforma aprova o saldo','Platform approves balance'),t('Pagamentos corrige, Plataforma restaura, Financeiro aprova','Payments corrects, Platform restores, Finance approves'),t('O painel autoriza o fechamento','Dashboard authorizes close')]
 function workshop(k,s,p,memo){
  const rows=E.designs(p),selected=rows[p.choice],ok=E.qualifies(p)
  if(k==='design'){
   const i=s.tab
   return sel(s,'tab',t('Editar proposta','Edit design'),['A · Warehouse','B · Lakehouse'])+schematic(p,i)+
    sel({speed:p.speed[i]},'speed',t('Entrada de Pagamentos · eventos/s','Payment intake · events/s'),E.rates)+
    sel({freq:p.freq[i]},'freq',t('Intervalo entre publicações','Publish interval'),E.periods[i].map(sec))+
    `<details><summary>${t('Como estimamos o custo?','How is cost estimated?')}</summary><p>${t('Só o caminho de Pagamentos varia. Cada worker opera 24 h, custa R$ 3/h e admite 100 eventos/s por hipótese. A custa mais R$ 20/dia e R$ 0,02 por disparo. B acrescenta R$ 50/dia e R$ 0,005 por disparo. Divida 86.400 segundos pelo intervalo para contar disparos.','Only Payments varies. Each worker runs 24 h at $3/hour and is assumed to admit 100 events/s. Add $20/day and $0.02 per trigger for A or $50/day and $0.005 per trigger for B. Divide 86,400 seconds by the interval for trigger count.')}</p><p>${t('Os preços são fictícios. Processamento e publicação usam recursos isolados e podem se sobrepor. A edição de um desenho invalida o ensaio anterior.','Prices are fictional. Processing and publication use isolated resources and may overlap. Editing a design invalidates the previous drill.')}</p></details>`+
    table([t('Rota','Path'),'Compute',t('Fixo','Fixed'),t('Disparos','Triggers'),t('Dia','Day')],rows.map(r=>[r.design,...[r.worker_cost,r.fixed_cost,r.trigger_cost,r.daily_cost].map(x=>cash(x))]))
  }
  if(k==='budget')return rows.map((d,i)=>`<div class="arPlan"><b>${d.design} · ${cash(d.daily_cost)}/${t('dia','day')}</b>${flow([t('Fila ','Wait ')+sec(d.wait_s),t('Coleta ','Poll ')+sec(d.poll_s),'+ 4 min + 3 min'])}<strong>${sec(d.budget_s)} ${d.budget_s<=900?'✓':'×'}</strong><small>${t('Fila máxima','Peak queue')} · ${num(d.peak)} · ${t('Até zerar','Drain')} · ${sec(d.drain_s)}</small></div>`).join('')+
   sel(p,'choice',t('Levar ao plantão','Use for drill'),['A','B'])+note(ok?t('✓ Prazo atendido no modelo. Provoque a falha no Plantão.','✓ Meets the modeled deadline. Trigger the incident next.'):selected?t('O limite passa de 15 minutos. Volte aos desenhos e reduza a espera ou o intervalo.','Bound exceeds 15 minutes. Reduce queue wait or the interval in Designs.'):t('Escolha uma das duas opções.','Choose a proposal.'))
  if(k==='oncall'){
   if(!ok)return note(t('Primeiro selecione uma opção viável em Orçamento.','Select a viable proposal in Budget first.'))
   const d=E.designs(p,true)[p.choice],r=p.phase,room=E.buffers[p.buffer]-d.held
   const buttons=[t('Interromper conexão','Disconnect'),t('Aplicar resposta','Apply response'),t('Reconectar e reler','Reconnect and replay'),t('Repetir lote','Repeat batch'),t('Receber correção v3','Receive v3 correction'),t('Conferir fechamento','Reconcile close')]
   const book=E.match(p.book===-1?0:p.book)
   return sel(p,'loss',t('Interrupção desde as 10h · mudar reinicia o ensaio','Outage from 10:00 · changing resets drill'),['4 min','8 min'])+
    sel(p,'buffer',t('Espaço na origem durante a queda · eventos','Source buffer during outage · events'),E.buffers.map(x=>num(x)))+
    (room<0?note(t('Faltaria espaço para ','The buffer would fall short by ')+num(-room)+t(' eventos. Sem outra cópia, o replay ficaria incompleto. Amplie a reserva antes do ensaio.',' events. Without another copy replay would be incomplete. Increase capacity before the drill.')):note(t('Reserva livre ao reconectar','Free buffer on reconnection')+' · '+num(room)+' / '+num(E.buffers[p.buffer])))+
    `<div class="arIncident"><strong>${selected.design} · ${r}/6</strong> ${[t('Pronto','Ready'),t('Link interrompido','Disconnected'),t('Painel sinalizado','Stale label visible'),t('Conflito isolado','Conflict isolated'),t('Replay conferido','Replay checked'),t('Conflito resolvido','Conflict resolved'),t('Conferido · aguarda Financeiro','Reconciled · awaiting Finance')][r]}</div>`+
    (r?stats([t('Retidos na origem','Held at source'),num(d.held)],[t('Fila máxima','Peak backlog'),num(d.peak)],[t('Limite de atraso','Delay bound'),sec(d.budget_s)])+
    note((d.budget_s>900?t('Meta em risco. ','Target at risk. '):t('Dentro da meta do modelo. ','Within modeled target. '))+t('Espera máxima','Maximum wait')+' · '+sec(d.wait_s)+' + '+sec(d.poll_s)+' + 7 min. ')+
    `<details><summary>${t('Acompanhar a fila durante a falha','Trace the outage backlog')}</summary>${curve(E.peak(d.events_per_s,d.disconnect_s),s.minute)}<p>${t('A fila inclui a reserva da origem, transferida para a fila de entrada ao reconectar. Em ordem de chegada, use o maior valor entre a duração da queda e a fila máxima dividida pela capacidade. A transferência não acrescenta tempo neste modelo.','The backlog includes the source buffer, transferred to intake upon reconnection. For FIFO, take the larger of outage duration and peak backlog divided by capacity. The model assumes instant transfer.')}</p></details>`:'')+
    (r===1?sel(p,'policy',t('O que fazer durante a queda?','During disconnection'),[t('Mostrar zero pagamentos','Show zero payments'),t('Manter Pedidos, marcar o corte de Pagamentos e suspender o fechamento','Keep Orders, mark Payments cutoff and hold close'),t('Fechar com o último total','Close with the last total')])+(p.policy!==-1&&p.policy!==1?note(t('Sem conexão, o total novo é desconhecido. Preserve o corte anterior e segure o fechamento.','With the link down the new total is unknown. Preserve the cutoff and hold close.')):''):'')+
    (r>=2?note(t('Durante a queda · Pedidos continua disponível. Pagamentos até 09h59. Fechamento suspenso até a conferência e o aceite.','During outage · Orders live. Payments through 09:59. Hold close until reconciliation and approval.')):'')+
    (r>=3?replayView(Math.min(3,r-2)):'')+
    (r>=5?`<p>${t('Conferência separada · extrato de 01/02/2026 em BRL. Escolha um livro interno para testar.','Separate check · statement for Feb 1, 2026 in USD. Choose an internal ledger to test.')}</p>`+
     (r===5?sel(p,'book',t('Cópia contábil','Ledger copy'),[t('Primeiro envio','First delivery'),t('Incompleta','Incomplete'),t('Corrigida','Corrected')]):'')+
     (p.book>=0?table(['ID',t('Extrato','Statement'),t('Livro','Ledger')],book.rows.map(([a,b,c])=>[a,b,c??'—']).concat([[t('Total','Total'),book.gross,book.book]]))+note(book.mismatch?t('Há divergência por chave. Não aprove pelo total.','Per-key mismatch. Do not approve on total alone.'):t('✓ Cada movimento confere. O financeiro ainda precisa aprovar.','✓ Every entry matches. Finance approval is still required.')):''):'')+
    group((r<6?b(['cut','isolate','connect','repeat','correct','reconcile'][r],buttons[r],!E.safe(p)||r===1&&p.policy!==1||r===5&&p.book!==2):'')+b('restart',t('Reiniciar ensaio','Reset drill')))
  }
  const pass=E.passed(p)&&memo.trim()
  return drillTable()+sel(p,'restore',t('Plano para o desastre das 10h30','Plan for the 10:30 disaster'),plans())+
   sel(p,'owner',t('Responsabilidades','Responsibilities'),ownerChoices())+
   `<ul>${[[ok,t('Desenho dentro da meta','Design within target')],[p.phase===6,t('Incidente e conciliação','Incident and settlement')],[p.restore===1,t('RPO e RTO','RPO and RTO')],[p.owner===1,t('Responsáveis','Named owners')],[memo.trim(),t('Nota para revisão humana','Note for human review')]].map(([v,label])=>`<li>${v?'✓':'○'} ${label}</li>`).join('')}</ul>`+
   group(b('svg',t('Desenhos','Designs')+' · SVG ↓',!pass)+b('csv',t('Filas','Queues')+' · CSV ↓',!pass)+b('json',t('Decisão','Decision')+' · JSON ↓',!pass))
 }

 function panel(d,get){
  const k=d.item.panel,s=d.state,memo=get(d.item.memo+lang)
  if(d.n===6)return workshop(k,s,E.read(get),memo)
  return [latency,capacity,storage,contracts,incident,recovery][d.n](k,s,memo)
 }
 function download(name,type,value){
  const link=document.createElement('a')
  link.download=name
  link.href=URL.createObjectURL(new Blob([value],{type}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.arCourse .igPanel'),s=d.state
  if(!host)return
  host.oninput=e=>{
   if(e.target.matches('[data-minute]')){
    s.minute=+e.target.value
    const p=E.read(get),r=E.designs(p,true)[p.choice]
    const q=d.n===6?E.peak(r.events_per_s,r.disconnect_s):E.peak([100,200,250,300,400][s.speed])
    const wrap=e.target.closest('.arPlot'),div=document.createElement('div')
    div.innerHTML=curve(q,s.minute)
    wrap.querySelector('svg').replaceWith(div.querySelector('svg'))
    wrap.querySelector('b').textContent=div.querySelector('b').textContent
    wrap.querySelector('label').firstChild.textContent=div.querySelector('label').firstChild.textContent
   }
  }
  host.onchange=e=>{if(e.target.matches('[data-review]')){s.date=e.target.value;refresh()}}
  host.onclick=e=>{
   const act=e.target.closest('[data-arch]')?.dataset.arch
   if(!act)return
   const [k,v]=act.split('-'),i=+v,p=E.read(get),memo=get(d.item.memo+lang)
   if(d.n===6){
    if(k==='tab')s.tab=i
    else if(k==='speed'||k==='freq'){
     if(p[k][s.tab]!==i){p[k][s.tab]=i;p.choice=-1;p.phase=0;p.policy=p.book=-1}
    }else if(['loss','buffer','choice','restart'].includes(k)){
     if(k==='restart'||p[k]!==i){
      if(k!=='restart')p[k]=i
      p.phase=0;p.policy=p.book=-1
     }
    }else if(['owner','restore','policy','book'].includes(k))p[k]=i
    else if(['svg','csv','json'].includes(k)){
     if(!E.passed(p)||!memo.trim())return
     if(k==='svg')download('P11.svg','image/svg+xml',drawing(p))
     if(k==='csv')download('P11.csv','text/csv',E.chart(p))
     if(k==='json')download('P11.json','application/json',JSON.stringify(E.evidence(p,memo,CaseFormat.currency(lang)),null,2))
     return
    }else E.incident(p,k)
    set('p11-state',JSON.stringify(p))
   }else if(k==='adr'){
    if(s.date&&memo.trim())download('ADR.json','application/json',JSON.stringify({failure:'10:30',selected:restoreRows()[s.restore],alternatives:restoreRows().filter((_,j)=>j!==s.restore),columns:['copy','verified','possible_loss_min','downtime_min'],meets_targets:s.restore===1,review_date:s.date,reason:memo},null,2))
    return
   }else if(k==='interface')s.interfaces[s.consumer]=i
   else if(k==='reset')Object.assign(s,{migration:0,clients:[false,false],proof:false,problem:'',charges:new Map(),action:'',online:1})
   else if(k==='break')s.migration=1
   else if(k==='parallel')s.migration=2
   else if(k==='client'){s.clients[i]=true;s.problem=''}
   else if(k==='observe'){s.proof=s.clients.every(Boolean);s.problem=!s.proof}
   else if(k==='retire'){if(s.proof)s.migration=3;else s.problem=true}
   else if(['lost','same','changed','extra'].includes(act)){
    s.action=!s.online?'offline':k==='same'?'duplicate':k
    if(s.online&&(k==='lost'||k==='extra'))s.charges.set(k==='lost'?'K1':'K2',80)
   }else{s[k]=i;if(k==='online')s.action=''}
   refresh()
   host.querySelector(`[data-arch="${act}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('Uma arquitetura sob revisão','Architecture under review')}</h2><p>${t('A conexão com Pagamentos caiu no pico. Descubra o que o painel pode mostrar e ensaie a recuperação.','Payments disconnected during peak load. Decide what can stay visible and rehearse recovery.')}</p><div class="sqLabs">${['11.01','11.02','11.03','11.05','P11'].map((k,i)=>`<a href="${courseLink(k)}">${[t('Definir prazo','Set target'),t('Simular pico','Simulate a burst'),t('Comparar desenhos','Compare designs'),t('Recuperar pagamentos','Recover payments'),t('Revisar arquitetura','Review architecture')][i]} →</a>`).join('')}</div></section>`
 }
 return {data,page,panel,mount,files:E.files,hub}
})()
