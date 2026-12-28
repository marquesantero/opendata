const ProductUI=(()=>{
 const units=syllabus.product.units,states=new Map()
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const group=x=>`<div class="igControls">${x}</div>`
 const b=(key,text,off=false,selected=null)=>`<button type="button" data-product="${key}" ${off?'disabled':''} ${selected===null?'':`aria-pressed="${selected}"`}>${text}</button>`
 const pick=(s,key,names)=>group(names.map((name,i)=>b(key+'-'+i,name,false,i===s[key])).join(''))
 const note=text=>`<div class="clNote" role="status">${text}</div>`

 const E=Capstone
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=ProductLessons.make(lang)[n],i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{live:{rows:[]},person:0,ask:0,answers:[-1,-1],owners:[-1,-1],scope:[],test:0,answer:-1,edition:0,
   seen:[0],mistake:0,attempt:0,files:[],result:'',clean:false,load:0,pointer:0,view:0,demo:[3,4,3],rate:0,workers:0,choice:-1,why:-1})
  const state=states.get(id)
  if(state.lang!==lang){state.lang=lang;state.result=''}
  return {key,n,i,list,item,id,workshop:ProductUI,state,source:get('draft-'+id,item.code)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,list,item}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P11')}">← ${n?t('Anterior','Previous'):'P11'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):url('grade')}">${n<6?unitText(units[n+1])[0]:t('Voltar à grade','Back to curriculum')} →</a>`
  return crumbs+`<div class="study farol ingestCourse clCourse arCourse pdCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${ferryArt}<div class="sideTitle">${t('Produto da Farol','Farol data product')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-product">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'12.06':'P12')}">${n===6?t('Preparar a defesa','Prepare your defense'):t('Ir ao projeto','Go to project')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1><div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${guide(d)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   <div class="travel">${prev+next}</div>
   <details class="deeper"><summary>${t('Como executar no computador','How to run this lab on your computer')}</summary>
    <p>${t('Extraia o kit em uma pasta nova. Com Python 3.10 ou posterior, rode os comandos abaixo nessa pasta. É uma simulação com dados sintéticos. Nada é enviado a terceiros.','Unzip the kit into a fresh folder. Run the commands below there using Python 3.10 or later. This is a synthetic simulation. Nothing is sent to third parties.')}</p>
    <pre>python3 release.py
python3 verify.py</pre>
    ${LabAccess.kitInfo('3.10')}<a class="clKit" download href="product/${lang?'en/':''}P12.zip">${t('Baixar o kit de referência','Download the reference kit')} · P12.zip ↓</a>
   </details><div class="saved">${Learning.labNotice(saved)}</div></article></div>`
 }
 function guide(d){
  return `<details class="skillGuide"><summary>${t('Antes de começar · sem conta de nuvem','Before you start · no cloud account needed')}</summary><p>${t('A Farol é uma rede de lojas fictícia. O projeto usa controles visuais e executa o programa de referência no navegador. As tarifas são inventadas e todos os valores estão em reais. Para rever qualidade, acesso e arquitetura, consulte','Farol is a fictional retail chain. The project uses visual controls and runs the reference program in your browser. Prices are fictional and expressed in US dollars. For quality, access and architecture, review')} ${relatedUnit('P08')} · ${relatedUnit('P09')} · ${relatedUnit('P11')}.</p><p>${t('Os exercícios com código são opcionais. Se precisar, comece por','The coding exercises are optional. For a refresher, see')} ${relatedUnit('02.01')} · ${relatedUnit('03.01')}.</p></details>`
 }
 const num=(x,n=0)=>x.toLocaleString(lang?'en-US':'pt-BR',{minimumFractionDigits:n,maximumFractionDigits:n})
 const cash=(x,n=2)=>CaseFormat.money(x,lang,n)
 const sel=(s,k,label,options)=>`<div class="clSel"><b>${label}</b>${pick(s,k,options)}</div>`
 const tile=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`
 const stats=(...arr)=>`<div class="clStats">${arr.map(v=>tile(...v)).join('')}</div>`
 const yn=()=>[t('Não','No'),t('Sim','Yes')]
 const msg=(ok,yes,no)=>note(ok?'✓ '+yes:no)
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const teams=()=>[t('Operações','Operations'),t('Financeiro','Finance')]
 const statesOfTest=()=>[t('Atual','Current'),t('Histórico','Historical'),t('Enviar para aprovação','Submit for approval'),t('Suspender','Hold')]
 const choices=(s,key,label,list,good,yes,no)=>sel(s,key,label,list)+(s[key]<0?'':msg(s[key]===good,yes,no))
 const toggleGroup=(s,key,items)=>group(items.map((x,i)=>b(key+'-'+i,(s[key].includes(i)?'✓ ':'+ ')+x,false,s[key].includes(i))).join(''))
 const sample=(a,b)=>`<details><summary>${t('Comparar com um exemplo','Compare with an example')}</summary><p>${t(a,b)}</p></details>`
 const directory=()=>`<div class="pdLinks">${['P01','P02','P03','P04','P05','P06','P07','P08','P09','P10','P11'].map(id=>relatedUnit(id)).join('')}</div>`
 function discovery(k,s){
  const i=s.person
  const who=sel(s,'person',t('Conversar com','Interview'),teams())
  if(k==='interview'){
   const text=[
    [t('A fila da doca mudou? Tenho gente disponível até a próxima saída.','Did the dock queue change? I can reassign staff before the next departure.'),t('Se a venda demorar mais de 15 minutos para aparecer, perco a janela de remanejamento.','If the sale takes over 15 minutes to appear, I miss the chance to reassign staff.'),t('Quero ver o último horário confiável. Se estiver atrasado, confirmo a fila com a doca antes de mover alguém.','Show the last reliable cutoff. If it is stale, I call the dock before moving staff.')],
    [t('Preciso assinar o fechamento. Um saldo certo pode esconder duas cobranças erradas.','I sign off on closing. A correct total can hide two incorrect charges.'),t('Fechamos às 18h. Antes disso, preciso comparar cada movimento com o extrato do banco.','Closing is at 18:00. First I need to compare every movement with the bank statement.'),t('Sem extrato ou com diferenças, paro o fechamento e aviso a controladoria. O painel de pedidos pode continuar.','If the statement is missing or different, I hold closing and notify the controller. The order dashboard can continue.')]
   ]
   return who+sel(s,'ask',t('O que perguntar?','Ask about'),[t('Qual decisão?','Decision'),t('Até quando?','Deadline'),t('E se atrasar?','Delay')])+
    `<blockquote>${text[i][s.ask]}</blockquote>`+note(t('Respostas lidas','Answers read')+' · '+s.seen.length+'/6')
  }
  if(k==='agreements')return who+sel({rule:s.answers[i]},'rule',t('Evidência','Evidence'),[t('Idade do painel até 15 min','Dashboard age ≤ 15 min'),t('Conciliação por evento','Per-event reconciliation')])+sel({owner:s.owners[i]},'owner',t('Quem dá o aceite?','Who accepts?'),[t('Gerente de expedição','Dispatch lead'),t('Responsável pelo caixa','Finance lead')])+
    msg(s.answers[i]===i&&s.owners[i]===i,i?t('O financeiro vê as exceções antes de assinar.','Finance sees exceptions before signing.'):t('A gerente vê o corte antes de mover a equipe.','The manager sees the cutoff before reassigning staff.'),i?t('A atualidade da tela não prova que os valores conferem.','Freshness cannot prove a match.'):t('Quem distribui as tarefas na doca precisa saber a idade da informação.','The person assigning dock work needs a freshness signal.'))
  if(k==='scope'){
   const durations=[2,2,1,2,1],spent=s.scope.reduce((n,x)=>n+durations[x],0)
   return toggleGroup(s,'scope',[t('Pedidos e corte','Orders and cutoff'),t('Conciliação','Reconciliation'),t('Retomar edição anterior','Restore last edition'),t('Previsão do mês','Monthly forecast'),t('Ranking de lojas','Store rankings')].map((x,j)=>x+' · '+durations[j]+' d'))+
    `<div class="pdDays" aria-hidden="true">${Array.from({length:Math.max(5,spent)},(_,j)=>`<i class="${j<spent?j>4?'over':'used':''}"></i>`).join('')}</div>`+
    note(spent+'/5 '+t('dias','days')+' · '+(spent>5?t('Faltam dias. Qual função pode esperar?','Over budget. What can wait?'):[0,1,2].every(x=>s.scope.includes(x))?t('✓ Há uma entrega para cada equipe e um caminho de volta.','✓ Each team has an output and a recovery path.'):t('Confira se dá para acompanhar, conciliar e recuperar.','Can the team monitor, reconcile and recover?')))
  }
  return sample('A gerente vê pedidos com até 15 minutos de atraso. O caixa precisa de conciliação por evento e aceite do financeiro. Previsões ficam de fora. Como o fornecedor identifica uma substituição integral?','Dispatch sees orders within 15 minutes. Closing needs per-event reconciliation and Finance approval. Forecasts can wait. How does the supplier identify a full replacement?')
 }
 function acceptance(k,s){
  const options=statesOfTest()
  if(k==='matrix')return choices(s,'answer',t('Painel com 8 min · sem extrato','8-minute dashboard · no statement'),[t('Fechar os dois','Close both'),t('Manter o painel e avisar o Financeiro','Keep dashboard, alert Finance'),t('Ocultar os dois','Hide both')],1,t('A gerente pode consultar pedidos. O financeiro segura a assinatura.','Dispatch can view orders. Finance withholds approval.'),t('Quais decisões dependem do extrato?','Which decisions rely on the statement?'))+
   table([t('Entrega','Output'),t('Entrada','Input'),t('Esperado','Expected')],E.criteria.map(([area,age,ref,ok,result])=>[teams()[+(area==='cash')],area==='ops'?age+' min':!ref?t('Ausente','Missing'):ok?t('Conciliado','Matched'):t('± R$ 10','± $10'),options[result]]))
  const ops=k==='boardTests',index=(ops?0:3)+s.test,[,age,ref,match,expected]=E.criteria[index]
  const input=ops?stats([t('Consulta','Read'),'17:40'],[t('Último corte','Last cutoff'),'17:'+String(40-age).padStart(2,'0')]):stats([t('Banco','Bank'),ref?cash(630):'—'],[t('Fornecedor','Supplier'),cash(630)],[t('Diferenças','Differences'),ref?match?'0':'2':'?'])
  const score=s.answers[s.test]
  return sel(s,'test',t('Caso de teste','Test case'),[0,1,2].map((x)=>((s.answers[x]===E.criteria[(ops?0:3)+x][4])?'✓ ':'')+t('Caso ','Case ')+(x+1)))+input+
   group((ops?[0,1]:[2,3]).map(j=>b('prediction-'+j,options[j],false,score===j)).join(''))+
   (score==null||score<0?note(t('Escolha o comportamento esperado.','Predict the outcome.')):msg(score===expected,t('Evidência','Evidence')+' · '+(ops?age+' min':!ref?t('extrato ausente','missing statement'):match?t('todas as chaves conferem','all keys match'):t('dois valores divergentes','two different values')),ops?t('A fronteira inclui o minuto 15.','Minute 15 is included.'):t('Exija o extrato e a conferência de cada movimento.','Require a reference and a complete per-entry match.')))
 }
 function discrepancy(which=1){
  const bad=Quality.copy('offset')
  return stats([t('Referência','Reference'),cash(E.metrics.cash_cents/100)],[t('Candidata','Candidate'),cash(E.sum(bad)/100)])+
   (which?table([t('Evento','Event'),t('Banco','Bank'),t('Recebido','Received'),'Δ'],Quality.issues('offset').map(([id,,a,b])=>[id,cash(+a),cash(+b),cash(b-a)])):note(t('Os totais coincidem. Falta comparar o conteúdo.','Totals match. Content still needs checking.')))
 }
 function delivery(k,s){
  if(k==='intake'){
   const rows=E.items.filter(x=>x[0]==='1001').map(x=>x.slice())
   if(s.mistake===1)rows[1][1]='1'
   if(s.mistake===2)rows[1][3]='55'
   const unique=new Set(rows.map(r=>r[1])).size===rows.length
   return sel(s,'mistake',t('Pedido 1001','Order 1001'),[t('Original','Original'),t('Repetir chave','Duplicate key'),t('Alterar valor','Change amount')])+table(['order_id','line_id','SKU',CaseFormat.currency(lang)],rows)+
    stats([t('Pedido','Order'),cash(+E.orders[0][3])],[t('Soma dos itens','Item sum'),cash(E.sum(rows)/100)])+
    note(!unique?t('Bloqueado. Há dois itens com a chave (1001, 1), mesmo com a soma correta.','Blocked. Two items share (1001, 1) even though the sum matches.'):s.mistake?t('Bloqueado. As chaves são únicas, mas sobram R$ 5.','Blocked. Keys are unique but the sum is $5 high.'):t('✓ Duas linhas distintas explicam os R$ 120.','✓ Two distinct items account for $120.'))
  }
  return group(b('write',t('Publicar v1','Publish v1'),s.edition>0)+b('again',t('Reenviar v1','Resend v1'),!s.edition)+b('mutate',t('Tentar alterar v1','Try changing v1'),!s.edition)+b('reset',t('Reiniciar','Reset')))+
   stats([t('Visível','Visible'),s.edition?'v1':'—'],[t('Vendas','Sales'),s.edition?cash(650):'—'],[t('Caixa','Cash'),s.edition?cash(630):'—'])+note([t('Nenhuma edição disponível.','No edition yet.'),t('v1 · 08/02/2026 · oito registros válidos.','v1 · Feb 8, 2026 · eight valid records.'),t('✓ Replay reconhecido. Uma única edição.','✓ Replay recognized. One edition.'),t('Bloqueado. A cópia mudou. Preserve a edição original.','Blocked. Content changed. Keep the original edition.')][s.edition])+(s.edition===3?discrepancy():'')
 }
 function reproduction(k,s,get){
  if(k==='runbook')return toggleGroup(s,'files',['Python 3.10+',t('Entradas e scripts','Inputs and scripts'),t('Comandos e resultados','Commands and output'),t('Alerta e rollback','Alert and rollback'),t('Caminho pessoal do autor','Author’s home directory')])+
   msg(s.files.length===4&&!s.files.includes(4),t('Outra pessoa consegue localizar entradas, testar e recuperar.','An operator can find inputs, test and recover.'),t('Pense no que deixaria de funcionar em outro computador.','Consider what would break on a different computer.'))
  if(k==='reproduce')return group(b('missing',t('Executar sem itens','Run without items'),s.busy)+b('full',t('Executar com todos os arquivos','Run with all files'),s.busy))+
    note(s.result||t('Cada tentativa usa uma pasta virtual nova.','Each attempt uses a fresh virtual folder.'))+
    `<pre>python3 release.py
python3 verify.py</pre>`
  if(k==='rollback')return sel(s,'pointer',t('Decisão após o alerta','After the alert'),[t('Manter v3','Keep v3'),t('Apontar para v1','Switch to v1'),t('Apagar o histórico','Delete history')])+
    stats([t('Edição de consulta','Read edition'),s.pointer===1?'v1 · 17:30':'v3 · 17:40'],[t('Fechamento','Closing'),t('Suspenso','On hold')])+note([t('v3 continua acessível apesar do alerta.','v3 remains exposed despite the alert.'),t('✓ v1 identificada como histórica. v3 isolada para investigação.','✓ v1 labeled historical. v3 isolated for investigation.'),t('Exclusão recusada. A equipe perderia a evidência.','Deletion refused. It would destroy evidence.')][s.pointer])
  return note(get('p12-rehearsal')==='passed'?t('✓ Execução sem itens e reprodução completa registradas neste navegador.','✓ Missing-file and complete runs recorded in this browser.'):t('Tente as duas execuções em Reprodução e compare os resultados.','Try both runs in Reproduction and compare.'))
 }
 function incident(k,s){
  if(k==='alert')return sel(s,'view',t('Conferência','Check'),[t('Total','Total'),t('Por movimento','Per movement')])+discrepancy(s.view)+choices(s,'answer',t('Ação','Action'),[t('Aprovar v2','Approve v2'),t('Isolar v2 e preservar v1','Isolate v2 and retain v1')],1,t('A investigação continua com o original disponível.','Investigate with the original available.'),t('Compare os dois movimentos antes de decidir.','Check both entries before deciding.'))
  if(k==='notice')return sample('17h40 · O fechamento está suspenso enquanto conferimos duas cobranças. Pedidos continua disponível. Consulte v1, das 17h30, apenas como histórico. Próxima atualização às 17h50.','17:40 · Closing is on hold while we check two charges. Orders remains available. Use v1 from 17:30 for historical reference only. Next update at 17:50.')
  return choices(s,'why',t('O que está comprovado?','What is proven?'),[t('Falha no sistema do banco','Bank system failure'),t('Dois movimentos divergem','Two entries differ'),t('Erro manual do operador','Operator error')],1,t('Descreva a causa como uma questão aberta.','Keep the cause open.'),t('O arquivo mostra diferenças. Ainda falta localizar sua origem.','The file shows differences. Their origin is still unknown.'))+discrepancy()
 }
 function defense(k,s){
  if(k==='demo'){
   const total=s.demo.reduce((a,b)=>a+b,0)
   return [t('Entrega saudável','Healthy run'),t('Falha','Failure'),t('Recuperação','Recovery')].map((x,i)=>sel({['demo'+i]:s.demo[i]-1},'demo'+i,x+' · min',[1,2,3,4,5])).join('')+
    note(total+' / 10 min · '+(total===10?t('✓ Confira se há uma evidência para cada etapa.','✓ Check for evidence at every step.'):t('Ajuste os tempos até chegar a dez minutos.','Adjust the plan to ten minutes.')))+`<details><summary>${t('Evidências dos projetos anteriores','Previous project evidence')}</summary>${directory()}</details>`
  }
  if(k==='capacity'){
   const rate=[300,450,600][s.rate],cap=s.workers?400:300,q=Math.max(0,rate-cap)*600,delay=480+q/cap
   return sel(s,'rate',t('Eventos por segundo','Events per second'),[300,450,600])+sel(s,'workers','Workers',[3,4])+stats([t('Fila no pico','Peak queue'),num(q)],[t('Limite','Bound'),num(delay/60,1)+' min'],[t('Custo por dia','Daily cost'),cash(Architecture.estimate(1,s.workers+1,1).daily_cost)])+
    msg(delay<=900,t('O cenário cabe nos 15 minutos do modelo.','Within the modeled 15 minutes.'),t('Não prometa 15 minutos com esta capacidade. Teste mais um worker.','Do not promise 15 minutes at this capacity. Try another worker.'))
  }
  return choices(s,'choice',t('Confirmação → validação → aceite','Confirmation → validation → approval'),[t('Engenharia faz tudo','Engineering handles everything'),t('Fornecedor → Engenharia → Financeiro','Supplier → Engineering → Finance')],1,t('Registre o escalonamento se uma etapa atrasar.','Record who to escalate to if a step runs late.'),t('Quem tem autoridade para substituir o arquivo?','Who can authorize the replacement?'))
 }

 const prompts=()=>[
  t('O que você suspende às 17h40? O que continua disponível?','At 17:40, what stops and what stays available?'),
  t('Qual evidência o Financeiro terá às 18h?','What evidence will Finance have at 18:00?'),
  t('Aviso para as equipes no segundo cenário','Team notice for the second scenario'),
  t('Qual informação falta e o que mudaria sua decisão?','What is missing and what would change your decision?'),
  t('Resumo executivo · resultado, limite, custo e próxima melhoria','Executive summary · outcome, limits, cost and next improvement')]
 const rubric=()=>[t('Resultado e regra','Result and rule'),t('Detecção de falhas','Failure detection'),t('Reprodução independente','Reproduction'),t('Limites e impacto','Limits and impact')]
 const rating=()=>[t('Falta evidência','Missing evidence'),t('Parcial','Partial'),t('Demonstrado','Demonstrated')]
 const reviewMode=()=>[t('Autoavaliação em pasta limpa','Self-assessment in a clean folder'),t('Revisão por outra pessoa','Peer review'),t('Ainda não reproduzi','Not reproduced yet')]
 const field=(i,text)=>`<label class="pdAnswer">${prompts()[i]}<textarea data-writing="${E.keys[i]}" rows="3" maxlength="2400">${esc(text[E.keys[i]])}</textarea></label>`
 function windowView(stage){
  const ok=stage>=7,id=ok?'v3':'v1'
  return `<div class="pdScreen"><div class="pdTop"><b>Farol</b><span>${CaseFormat.date('2026-02-08',lang)} · UTC−03</span></div>
   <div class="pdRead"><section><small>${teams()[0]} · ${t('pedidos','orders')}</small><strong>${E.metrics.sold} ${t('vendas','sales')}</strong><span>${cash(E.metrics.sales_cents/100)} · ${t('corte','as of')} ${stage>=3?'17:40':'17:30'}</span></section>
   <section><small>${teams()[1]} · ${id} · ${ok?'17:40':'17:30'}</small><strong>${cash(E.metrics.cash_cents/100)}</strong><span>${ok?t('Conciliado · aguarda aceite','Matched · pending sign-off'):stage>=3?t('Histórico · fechamento suspenso','Historical · closing on hold'):t('Edição conferida','Verified edition')}</span></section></div></div>`
 }
 const phaseLabels=()=>[t('Rodar Python e publicar v1','Run Python and publish v1'),t('Repetir a entrega','Replay delivery'),t('Receber a edição contestada','Receive disputed edition'),t('Comparar por evento','Compare by event'),t('Consultar o fornecedor às 17h50','Ask supplier at 17:50'),t('Simular queda antes de gravar','Interrupt before commit'),t('Simular nova tentativa sem resposta','Simulate a retry with no response'),t('Conferir o registro e reprocessar','Check the log and retry')]
 const stageMessage=()=>['',t('✓ v1 disponível. Repita a entrada para testar a entrega.','✓ v1 available. Submit it again to test replay.'),t('✓ Uma única v1. O saldo e a contagem foram preservados. Continue em Incidente.','✓ One v1. Balance and count are unchanged. Continue to Incident.'),t('17:40 · v2 em análise. Os totais batem. O fornecedor também enviou uma cópia nova, ainda sem confirmar a finalidade.','17:40 · v2 under review. Totals agree. The supplier sent a new copy without confirming its purpose.'),t('17:40 · O controle isolou v2. Antes de usar o reenvio, registre a sua decisão.','17:40 · The check isolated v2. Record your decision before using the resend.'),t('17:50 · O fornecedor confirmou que o arquivo substitui v2 por inteiro. A nova cópia confere por chave, valor, data e pedido. Prepare v3.','17:50 · Supplier confirmed a full replacement for v2. The new copy matches key, amount, date and order. Prepare v3.'),t('17:52 · A escrita parou antes do commit. Nenhuma parte de v3 foi publicada.','17:52 · Write stopped before commit. No part of v3 was published.'),t('17:54 · O consumidor já vê v3, mas o job não recebeu a confirmação. Consulte a edição gravada antes de repetir.','17:54 · Consumers see v3 but the job got no response. Inspect the saved edition before retrying.'),t('18:00 · O registro confirmou a escrita. O replay manteve uma única v3. A conciliação segue para o Financeiro.','18:00 · The register confirms the write. Replay kept one v3. Finance receives the reconciliation.')]
 function cap(k,s,get){
  const p=E.read(get),n=p.step,text=E.writing(get,lang),act=()=>group(b(E.actions[n],phaseLabels()[n],s.busy||!n&&p.access!==1||n===4&&p.initial!==1))
  if(k==='deliver')return `<p>${t('A operação recebe contagem de vendas, valor agregado e horário do corte. Os lançamentos ficam no ambiente restrito do Financeiro.','Operations receives sales count, aggregate value and cutoff. Finance entries stay in a restricted area.')}</p>`+
   (n===0?sel(p,'access',t('Acesso da equipe da doca','Dispatch access'),[t('Extrato completo','Full statement'),t('Indicadores agregados','Aggregate metrics')]):'')+
   (n?windowView(Math.min(n,2)):'')+note(s.busy?t('Executando o produto em Python…','Running the Python product…'):n?stageMessage()[Math.min(n,2)]:s.result||[t('O extrato traz detalhe desnecessário. Restrinja o painel.','The statement includes unnecessary detail. Narrow access.'),t('Execute a conferência de pedidos, itens e caixa.','Run the order, item and cash checks.')][p.access]||t('Selecione os dados que a operação pode consultar.','Select what dispatch can see.'))+
   (n<2?act():`<details><summary>${t('Reiniciar simulação','Restart simulation')}</summary><p>${t('Suas decisões e avaliações serão apagadas. Os textos serão mantidos.','This clears your decisions and ratings. Your drafts will be kept.')}</p>${group(b('restart',t('Limpar decisões','Clear decisions')))}</details>`)
  if(n<2)return note(t('Volte a Entrega. Publique v1 e repita a entrada.','Return to Delivery. Publish v1 and replay the input.'))
  if(k==='shift')return windowView(n)+`<div class="pdRail">${['17:30','17:40','17:50','17:52','17:54','18:00'].map((x,i)=>`<small class="${n>=[2,3,5,6,7,8][i]?'done':''}">${x}</small>`).join('')}</div>`+
   note(stageMessage()[n])+(n===3||n===4?discrepancy(n===4):'')+
   (n===4?choices(p,'initial',t('Sua decisão às 17h40','Your 17:40 decision'),[t('Fechar pelo total','Close on totals'),t('Suspender e pedir confirmação','Hold and request confirmation'),t('Somar o reenvio','Add the resend')],1,t('Preserve v1 e aguarde a finalidade do novo arquivo.','Retain v1 and verify the new file’s purpose.'),t('Um reenvio pode ser um complemento ou uma substituição. Os valores de v2 divergem.','A resend may be additional or a replacement. The v2 entries differ.')):'')+
   (n<8?act():table([t('Solicitada','Requested'),t('Registro','Record'),t('Visível','Visible')],E.facts))+
   (n>=4?field(0,text):'')+(n===8?field(1,text):'')
  if(n<8)return note(t('Termine a recuperação no Incidente. A edição disponível precisa sobreviver a uma tentativa repetida.','Complete recovery in Incident. The visible edition must survive replay.'))
  if(k==='change')return windowView(4)+
   `<p><b>${t('17h40 · cenário independente','17:40 · separate scenario')}</b></p>`+stats([t('Diferenças no reenvio','Resend mismatches'),'0'],[t('Tipo do arquivo','File purpose'),t('Pendente','Unknown')])+
   sel(p,'route',t('Às 17h45','At 17:45'),[t('Promover o reenvio','Promote resend'),t('Manter v1 histórica e suspender','Hold and keep historical v1'),t('Somar as duas cópias','Add both copies')])+
   sel(p,'notice',t('Quem avisar?','Who needs an update?'),[t('Somente a doca','Dispatch only'),t('Somente o fornecedor','Supplier only'),t('Financeiro, Operações e fornecedor','Finance, Operations and supplier')])+
   sel(p,'time',t('Próxima avaliação','Next review'),['17:43','17:50','18:00'])+
   msg(E.response(p),t('O fechamento aguarda confirmação. Às 17h43, reavalie e comunique se a pendência continuar.','Closing awaits confirmation. Reassess at 17:43 and communicate any continuing hold.'),t('Proteja o caixa, inclua quem decide e quem confirma a origem. Reserve tempo antes do novo fechamento.','Protect closing, include decision makers and the supplier. Review before the new deadline.'))+field(2,text)+field(3,text)
  if(!E.response(p))return note(t('Registre a nova decisão em Mudança antes da defesa.','Record the revised decision in Change before your defense.'))
  return `<p><b>${t('Referência B · P11','P11 · Design B')}</b></p>`+
   stats([t('Pico de referência','Reference peak'),'300/s'],[t('Limite calculado','Modeled bound'),'8 min'],[t('Custo diário','Daily cost'),cash(Architecture.estimate(1,1,1).daily_cost)])+
   choices(p,'mode',t('E se o pico dobrar?','What if peak demand doubles?'),[t('Manter a promessa sem testar','Keep the promise without tests'),t('Medir com quatro workers antes de assumir o prazo','Measure with four workers before committing')],1,t('O modelo passa de 18 para 13 minutos e o custo de R$ 273,20 para R$ 345,20 por dia. Valide a hipótese.','The model moves from 18 to 13 minutes and from $273.20 to $345.20 per day. Test the assumption.'),t('Confira a nova fila na aula 12.06.','Check the changed queue in lesson 12.06.'))+
   field(4,text)+sel(p,'method',t('Como a entrega foi revisada?','How was the release reviewed?'),reviewMode())+
   `<p>${t('Avalie a evidência disponível. Marcar uma pendência permite baixar um rascunho para revisão.','Rate the available evidence. Open issues allow a draft download for further review.')}</p>`+
   rubric().map((q,i)=>sel({['score'+i]:p.ratings[i]},'score'+i,q,rating())).join('')+
   `<div class="pdStatus" data-accepted="${E.complete(p,text)&&!draft(p)}"></div>${group(b('export',t('Baixar projeto','Download project')+' · ZIP ↓',!E.complete(p,text)))}<details><summary>${t('Ver projetos anteriores','View previous projects')}</summary>${directory()}</details>`
 }
 function panel(d,get){
  const s=d.state,k=d.item.panel
  if(d.n===6)return cap(k,s,get)
  return [discovery,acceptance,delivery,reproduction,incident,defense][d.n](k,s,get)
 }
 const draft=p=>p.method===2||p.ratings.some(x=>x!==2)
 function handoff(p,text,get){
  if(!E.complete(p,text))return
  const record=E.evidence(p,text,CaseFormat.currency(lang))
  record.language=lang?'en':'pt-BR'
  record.status=draft(p)?'draft':'submitted_for_review'
  record.course_notes=Object.fromEntries(['brief','review','alert','tech','transfer'].map(k=>[k,get('p12-'+k+lang)]))
  const report=['Farol · P12',CaseFormat.date(record.as_of,lang)+' · '+record.currency,draft(p)?t('Rascunho','Draft'):t('Para revisão','For review'),reviewMode()[p.method],'',
   ...prompts().flatMap((q,i)=>[q,text[E.keys[i]],'']),...rubric().map((q,i)=>q+' — '+rating()[p.ratings[i]]),'',
   ...Object.entries(record.course_notes).filter(([,v])=>v).flatMap(([k,v])=>[k,v,''])].join('\n')
  const guide=lang?productGuideEN:productKit['README.md']
  const zip=E.zip({...productKit,...E.files(),'README.md':guide,'P12.json':JSON.stringify(record,null,2),'P12.txt':report})
  const link=document.createElement('a')
  link.download=draft(p)?'P12-draft.zip':'P12-Farol.zip'
  link.href=URL.createObjectURL(zip);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 function run(d,get,set,refresh,action){
  const s=d.state,files=E.files(),missing=action==='missing'
  if(missing)delete files['items.csv']
  s.busy=true;s.result=t('Executando em um ambiente novo…','Running in a fresh environment…');refresh()
  const cancel=PythonRunner.launch({source:ProductLessons.run,files,args:[],checks:''},r=>{
   if(r.kind==='ready')return
   s.busy=false
   let result=null
   if(r.kind==='done'&&!r.result.error)try{result=JSON.parse(r.result.out)}catch{}
   const ok=result&&JSON.stringify(result.metrics)===JSON.stringify(E.metrics)&&JSON.stringify(result.history)===JSON.stringify(E.facts)&&JSON.stringify(result.offset)===JSON.stringify(E.offset)&&result.unconfirmed?.[2]==='v1'
   if(ok&&!missing){
    s.result=t('✓ Ambiente novo conferido. 8 pedidos, 7 vendas, R$ 650 em vendas e R$ 630 de caixa.','✓ Fresh run verified. 8 orders, 7 sales, $650 sales and $630 cash.')
    if(action==='publish'){
     const p=E.read(get)
     if(E.advance(p,'publish'))set('p12-release',JSON.stringify(p))
    }else set('p12-full','ok')
   }else if(missing&&r.result?.error&&JSON.stringify(r.result).includes('items.csv')){
    set('p12-missing','ok')
    s.result=t('FileNotFoundError · items.csv ausente. Inclua o arquivo de itens na pasta de execução e rode novamente.','FileNotFoundError · items.csv missing. Include the item file in the run folder and retry.')
   }else s.result=t('A execução não foi confirmada. Tente novamente ou confira o diagnóstico na aula 12.03.','Run could not be verified. Retry or inspect the output in lesson 12.03.')
   if(get('p12-full')&&get('p12-missing'))set('p12-rehearsal','passed')
   refresh()
  })
  d.cancel=()=>{s.busy=false;s.result='';cancel?.()}
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.pdCourse .igPanel'),s=d.state
  if(!host)return
  function status(){
   const el=host.querySelector('.pdStatus')
   if(!el)return
   const p=E.read(get),texts=E.writing(get,lang),missing=prompts().filter((_,i)=>!texts[E.keys[i]])
   el.innerHTML=note(missing.length?t('Campos pendentes','Incomplete fields')+' · '+missing.join(' · '):!E.final(p)?t('Revise o pico, a modalidade de revisão e os quatro critérios.','Review peak, review method and all four criteria.'):draft(p)?t('Rascunho. Registre a reprodução e reveja os pontos em aberto.','Draft. Record reproduction and revisit open items.'):t('✓ Pacote pronto para revisão humana.','✓ Package ready for human review.'))
   const accepted=E.complete(p,texts)
   el.dataset.accepted=String(accepted&&!draft(p))
   host.querySelector('[data-product="export"]').disabled=!accepted
  }
  status()
  host.oninput=e=>{
   const key=e.target.dataset.writing
   if(E.keys.includes(key)){set('p12-'+key+lang,e.target.value);status()}
  }
  host.onclick=e=>{
   const act=e.target.closest('[data-product]')?.dataset.product
   if(!act||s.busy)return
   const [k,v]=act.split('-'),i=+v,p=E.read(get)
   if(d.n===6){
    if(k==='export')return handoff(p,E.writing(get,lang),get)
    if(k==='publish')return run(d,get,set,refresh,k)
    if(k==='restart')Object.assign(p,E.clean())
    else if(k.startsWith('score'))p.ratings[+k.slice(-1)]=i
    else if(['access','initial','notice','route','time','method','mode'].includes(k))p[k]=i
    else E.advance(p,k)
    set('p12-release',JSON.stringify(p))
   }else if(['full','missing'].includes(k))return run(d,get,set,refresh,k)
   else if(k==='scope'||k==='files')s[k]=s[k].includes(i)?s[k].filter(x=>x!==i):[...s[k],i]
   else if(k==='rule')s.answers[s.person]=i
   else if(k==='owner')s.owners[s.person]=i
   else if(k==='prediction')s.answers[s.test]=i
   else if(['write','again','mutate','reset'].includes(k))s.edition={write:1,again:2,mutate:3,reset:0}[k]
   else if(k.startsWith('demo'))s.demo[+k.slice(-1)]=i+1
   else s[k]=i
   if(d.item.panel==='interview')s.seen=[...new Set([...s.seen,s.person*3+s.ask])]
   refresh();status()
   host.querySelector(`[data-product="${act}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('O fechamento das 18h','The 18:00 close')}</h2><p>${t('Duas cobranças contestadas. Um saldo que confere. Decida o que pode seguir e passe o plantão para a próxima pessoa.','Two disputed charges and a matching total. Decide what to release and hand over to the next operator.')}</p><div class="sqLabs">${['12.01','12.02','12.04','12.05','P12'].map((id,i)=>`<a href="${courseLink(id)}">${[t('Ouvir as equipes','Interview teams'),t('Testar o aceite','Test acceptance'),t('Reproduzir','Reproduce'),t('Comunicar','Communicate'),t('Projeto final','Capstone')][i]} →</a>`).join('')}</div></section>`
 }
 return {data,page,panel,mount,files:E.files,hub}
})()
