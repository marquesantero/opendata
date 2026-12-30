import {template} from './template.mjs'
import {kitZip} from '../zip.mjs'
import {CaseFormat} from '../join.mjs'
import {fieldLabs} from '../field-labs.mjs'
import {styleSheet} from '../dom.mjs'
import {prepare as loadScript} from '../components/scripts.mjs'

export async function practice({article:page,key,lang:language,t,base,records,signal}){
 const lang=Number(language==='en')
 const portalRepo='https://github.com/marquesantero/opendata'
 if(key==='11.05'||key==='08.06'){
   const lab=await (key==='11.05'?import('./outage.mjs'):import('./incident.mjs'))
   if(!signal.aborted)lab.mount(page,t)
   return
 }
 await Promise.all(['grade/grade.css','aulas/aulas.css'].map(path=>styleSheet(path,signal)))
 if(signal.aborted)return
 const {Porto,LabAccess}=fieldLabs(t,lang,k=>base+k.slice(6),location)
// Event positions are fixed by the versioned six-row Giro case. Never render imported HTML.
const GiroReport=(()=>{
 const scenarios=['normal','failure','quorum','conflict','mismatch']
 const nodes=['east','west','north']
 const titles=()=>[t('Sem falhas','Baseline'),t('Queda do líder','Leader loss'),t('Sem maioria','No majority'),t('Versão em conflito','Version conflict'),t('Extrato divergente','Statement mismatch')]
 function parse(text){
  const file=JSON.parse(text)
  if(file.format!=='giro-v1'||!Array.isArray(file.runs)||!file.runs.length||file.runs.length>5)throw Error()
  const seen=new Set()
  for(const row of file.runs){
   const {scenario:k,cluster:c,pipeline:p}=row
   const n=k==='conflict'?7:6,held=['conflict','mismatch'].includes(k),crash=k==='failure'
   if(!scenarios.includes(k)||seen.has(k)||!nodes.includes(c.leader)||!nodes.includes(c.elected)||
      c.replicas!==3||c.denied!==2||c.messages!==n||row.denied!==5||row.versions!==5||
      (c.leader!==c.elected)!==['failure','quorum'].includes(k)||
      JSON.stringify(c.unconfirmed)!==(k==='quorum'?'[4]':'[]')||
      p.reconcile.decision!==(held?k:'clear')||p.reconcile.quarantine!==Number(k==='conflict')||
      p.reconcile.cents!==2400||p.reconcile.statement_cents!==2400||
      p.publish!==(held?'hold':'published')||row.visible!==(held?1800:2400)||
      JSON.stringify(p.retries)!==(crash?'["settlement"]':'[]'))throw Error()
   for(const role of ['audit','settlement']){
    const steps=p[role]
    if(!Array.isArray(steps)||steps.length!==n)throw Error()
    steps.forEach((m,i)=>{
     const retry=crash&&i===0&&role==='settlement'
     const expected=role==='audit'?'observed':i===6?'conflict':i===4||retry?'repeat':'new'
     if(m.seq!==i+1||m.delivery!==(retry?2:1)||m.outcome!==expected)throw Error()
    })
   }
   seen.add(k)
  }
  return file.runs
 }
 function mount(article,kit){
  const box=document.createElement('details')
  box.className='odCase giroCluster'
  box.replaceChildren(template(`<summary>${t('Plantão na Giro · quando um servidor cai','On call at Giro · when a server goes down')}</summary>
    <p>${t('O terceiro evento chegou. O servidor que confirmou a gravação acabou de cair. É seguro enviar o quarto?','The third event arrived. The server that acknowledged it just went down. Is it safe to send the fourth?')}</p>
    <p>${t('Veja o relatório gravado sem instalar nada. O kit Giro (cerca de 130 KiB) permite repetir o teste em Linux x86-64, sem KVM. O preparo baixa NATS e pacotes Python. Veja os requisitos em “Com servidores”.','Read a recorded run without installing anything. The Giro kit (about 130 KiB) lets you repeat it on x86-64 Linux without KVM. Setup downloads NATS and Python packages. See “With servers” for requirements.')}</p>
    <div class="odChoices"><button type="button" data-demo>${t('Ver execução de exemplo','View sample run')}</button><button type="button" data-giro-kit>${t('Baixar kit Giro','Download Giro kit')}</button>
    <button type="button" data-import>${t('Abrir relatório JSON','Open JSON report')}</button></div>
    <input type="file" hidden accept=".json,application/json">
    <small>${t('O relatório fica neste navegador. Nenhum arquivo é enviado.','Your report stays in this browser. Nothing is uploaded.')}</small>
    <p role="status"></p><div class="runTabs odChoices"></div><div class="runLog"></div>`))
  article.append(box)
  const status=box.querySelector('[role=status]'),tabs=box.querySelector('.runTabs'),log=box.querySelector('.runLog')
  const file=box.querySelector('input')
  let generation=0
  function draw(row){
   const {cluster:c,pipeline:p,scenario:k}=row
   const held=p.publish==='hold',first=p.settlement[0]
   const money=cents=>CaseFormat.money(cents/100,lang,2)
   const labels=[t('Evento','Event'),t('Auditoria','Audit'),t('Financeiro','Finance')]
   const hint=k==='failure'?t('O evento 1 voltou ao Financeiro depois do commit. Como evitar uma segunda cobrança?','Finance saw event 1 again after commit. How can you avoid billing twice?'):
    k==='quorum'?t('Um servidor respondeu à conexão. O evento 4 ficou sem confirmação. O que fazer?','One server accepted a connection. Event 4 got no acknowledgment. What now?'):
    k==='conflict'?t('B8 chegou com dois valores para a mesma versão. Qual deles vale?','B8 arrived with two amounts for the same version. Which one wins?'):
    k==='mismatch'?t('Os dois totais dão o mesmo valor. Por que segurar a publicação?','Both totals match. Why hold publication?'):
    t('Por que seis mensagens geraram cinco versões?','Why did six messages produce five versions?')
   const answers={
    normal:[t('B8 repetiu uma versão','B8 repeated a version'),t('O log perdeu uma mensagem','The log lost a message'),0,t('As posições 2 e 5 têm os mesmos dados de B8. Ambas foram confirmadas.','Positions 2 and 5 carry the same B8 data. Both were acknowledged.')],
    failure:[t('Ignorar a próxima mensagem','Skip the next message'),t('Conferir chave e conteúdo antes de inserir','Check key and payload before inserting'),1,t('A primeira gravação sobreviveu. O par viagem e versão já existia com o mesmo conteúdo.','The first write survived. The trip and version already existed with the same payload.')],
    quorum:[t('Esperar a maioria e repetir com o mesmo ID','Wait for a majority and reuse the ID'),t('Considerar confirmado','Assume success'),0,t('Sem ACK, o produtor não sabe se a gravação ocorreu. Reusar o ID protege a repetição dentro da janela de deduplicação.','Without an ACK, the producer cannot know whether the write succeeded. Reusing the ID protects retries inside the deduplication window.')],
    conflict:[t('Usar o último valor recebido','Use the last arrival'),t('Isolar a divergência e consultar a origem','Quarantine and consult the source'),1,t('A versão 1 de B8 apareceu com 1.200 e 1.250 centavos. A ordem de chegada não resolve a disputa.','Version 1 of B8 had both 1,200 and 1,250 cents. Arrival order cannot resolve the conflict.')],
    mismatch:[t('Uma diferença compensou a outra','Two differences canceled out'),t('Faltou uma réplica','A replica was missing'),0,t('O extrato atribuiu 100 centavos a mais a A7 e 100 a menos a B8. Compare por viagem.','The statement added 100 cents to A7 and removed 100 from B8. Compare each trip.')]
   }
   const [a,b,correct,why]=answers[k]
   const route=c.leader===c.elected?t('Líder mantido','Leader unchanged')+' · '+c.leader:t('Troca de líder','Leader change')+' · '+c.leader+' → '+c.elected
   const note=c.unconfirmed.length?t('O evento 4 só recebeu confirmação depois que o segundo servidor voltou.','Event 4 was acknowledged only after a second server returned.'):
     first.delivery===2?t('O Dagster repetiu a tarefa do Financeiro uma vez.','Dagster retried the Finance task once.'):
     t('Cada consumidor confirmou todas as posições.','Both consumers acknowledged every position.')
   log.replaceChildren(template(`<div class="giroTape"><strong>${route}</strong>
     <div class="giroTrace" aria-label="${t('Servidores disponíveis','Available servers')}">${(k==='failure'?[3,2,3]:k==='quorum'?[3,1,2,3]:[3]).map(n=>'<span><b aria-hidden="true">'+'●'.repeat(n)+'○'.repeat(3-n)+'</b>'+n+t(' de 3',' of 3')+'</span>').join(' → ')}</div>
     <p>${note}</p><table><caption>${t('Entregas por posição no log','Deliveries by log position')}</caption>
     ${labels.map((label,i)=>'<tr><th scope="row">'+label+'</th>'+p.audit.map((m,j)=>{
       const n=i===0?m.seq:i===1?m.delivery:p.settlement[j].delivery
       return '<td'+(i&&n>1?' class="again"':'')+'>'+n+'</td>'
     }).join('')+'</tr>').join('')}</table>
     <p>${t('Lote','Batch')} · ${money(p.reconcile.cents)}<br>${t('Extrato','Statement')} · ${money(p.reconcile.statement_cents)}</p>
     <strong>${held?t('Publicação retida. Continua visível','On hold. Still visible'):t('Publicado','Published')} · ${money(row.visible)}</strong>
     <details><summary>${t('Quais acessos foram bloqueados?','Which requests were denied?')}</summary>
      <p>${t('O NATS impediu a estação de assinar o assunto de viagens e a Auditoria de publicar nele. No PostgreSQL, o analista viu o total pela view, mas não conseguiu ler as versões nem as publicações diretamente. A Auditoria não pôde ler as versões. O Financeiro não pôde ler a tabela de chegadas. O publicador não pôde apagar versões. Foram duas recusas no NATS e cinco no banco.','NATS prevented the station from subscribing to trip events and Audit from publishing them. In PostgreSQL, the analyst read the total through the view but could not read versions or releases directly. Audit could not read versions. Finance could not read arrivals. The publisher could not delete versions. Two denials came from NATS and five from the database.')}</p></details></div>
     <p>${hint}</p><div class="odChoices"><button type="button">${a}</button><button type="button">${b}</button></div><p role="status"></p>`))
   const choices=log.querySelectorAll('button')
   choices.forEach((btn,i)=>btn.onclick=()=>{
    choices.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)))
    log.querySelector('[role=status]').textContent=(i===correct?t('Isso mesmo. ','That’s right. '):t('Repare neste detalhe. ','Look closer. '))+why
   })
  }
  async function read(source,scenario){
   const turn=++generation
   log.replaceChildren();tabs.replaceChildren()
   status.textContent=t('Conferindo o relatório…','Checking the report…')
   try{
    if(source&&source.size>65536)throw Error()
    const raw=source?await source.text():await fetch('field/cluster/example.json').then(r=>{if(!r.ok)throw Error();return r.text()})
    const runs=parse(raw)
    if(turn!==generation)return
    status.textContent=source?t('Seu relatório foi lido apenas neste navegador.','Your report was read only in this browser.'):t('Exemplo gravado em uma execução local.','Sample recorded during a local run.')
    for(const run of runs){
     const btn=document.createElement('button')
     btn.type='button';btn.textContent=titles()[scenarios.indexOf(run.scenario)]
     btn.onclick=()=>{
      for(const el of tabs.children)el.setAttribute('aria-pressed',String(el===btn))
      draw(run)
     }
     tabs.append(btn)
    }
    const selected=runs.findIndex(row=>row.scenario===scenario)
    tabs.children[Math.max(0,selected)].click()
   }catch{
    if(turn===generation)status.textContent=source?t('Confira se escolheu o JSON gerado pelo kit Giro desta edição, com até 64 KiB.','Choose a JSON report from this edition of the Giro kit, up to 64 KiB.'):t('Não consegui abrir o exemplo. Confira a conexão e tente novamente.','Could not load the sample. Check your connection and try again.')
   }
  }
  box.querySelector('[data-import]').onclick=()=>{file.value='';file.click()}
  file.onchange=()=>{if(file.files.length)read(file.files[0])}
  box.openFailure=()=>read(null,'failure')
  box.querySelector('[data-demo]').onclick=()=>{file.value='';read(null)}
  box.querySelector('[data-giro-kit]').onclick=()=>{kit.open=true;kit.querySelector('[data-pack]').click()}
 }
 return {mount,parse}
})()

 function privacy(){
  const link='https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm'
  return `<details class="odCase" id="privacy"><summary>${t('LGPD na prática · um pedido de exclusão','Brazil’s LGPD · a deletion request')}</summary>
   <p>${t('Uma cliente pediu a exclusão do cadastro. Há uma fatura em disputa, uma lista de marketing e uma cópia de testes com IDs trocados. Você recebeu o chamado. Por onde começa?','A customer asks you to delete her account. There is a disputed invoice, a marketing list and a test copy with substituted IDs. The ticket lands in your queue. Where do you start?')}</p>
   <div class="odChoices">${[t('Apagar tudo agora','Delete everything immediately'),t('Mapear os usos e validar a solicitação','Map uses and verify the request'),t('Guardar tudo por causa da fatura','Keep everything because of the invoice')].map((x,i)=>'<button data-privacy="'+i+'">'+x+'</button>').join('')}</div>
   <div role="status"></div>
   ${retention()}
   <p>${t('Agora escreva uma linha por uso. Identifique finalidade, dados mínimos, hipótese legal a confirmar, prazo, responsável e evidência de atendimento. Se a chave puder ser religada à cliente, a troca de IDs é pseudonimização. Avalie o risco de reidentificação antes de chamar a cópia de anônima.','Write a row for each use. Record purpose, minimum data, legal basis to verify, retention period, owner and evidence of action. If the key can be linked back to the customer, substituting IDs is pseudonymization. Assess reidentification risk before calling the copy anonymous.')}</p>
   <p>${t('No Brasil, consulte a equipe responsável por privacidade. Revise os princípios, as bases de tratamento, a anonimização, a conservação e os direitos de acesso, correção e eliminação.','In Brazil, involve the privacy team. Review the principles, lawful bases, anonymization, retention and rights of access, correction and deletion.')}</p>
   <a href="${link}" target="_blank" rel="noopener">LGPD · ${t('arts. 5º a 7º, 12, 13, 15, 16 e 18','articles 5–7, 12, 13, 15, 16 and 18')} ↗</a></details>`
 }
 function retention(){
  const options=[
   t('Excluir cópias','Delete copies'),
   t('Restringir e revisar','Restrict and review'),
   t('Manter acesso geral','Keep full access'),
   t('Usar dados sintéticos','Use synthetic data')
  ]
  const labels=[t('Lista de campanhas','Campaign list'),t('Fatura','Invoice'),t('Base de testes','Test database')]
  return `<section class="retention" hidden>
   <h3>${t('O pedido foi validado. E agora?','The request is verified. Now what?')}</h3>
   <p>${t('Neste exercício, a equipe de privacidade já tomou as decisões abaixo. Seu trabalho é aplicá-las nos sistemas. Os prazos valem só para esta empresa fictícia.','For this exercise, the privacy team has approved the instructions below. Apply them to the systems. Deadlines belong to this fictional company only.')}</p>
   <ul>
    <li>${t('Marketing perdeu a autorização para novas campanhas. A equipe aprovou a exclusão da lista e da cópia do parceiro.','Marketing lost permission for future campaigns. The team approved deletion from the list and its partner copy.')}</li>
    <li data-invoice></li>
    <li>${t('Em testes, uma chave ainda liga o ID à cliente. A equipe exige dados sintéticos e a retirada da cópia real.','In testing, a lookup key still connects the ID to the customer. The team requires synthetic data and removal of the real copy.')}</li>
   </ul>
   ${labels.map((name,j)=>`<label>${name}<select data-use="${j}"><option value="">${t('Escolha uma ação','Choose an action')}</option>${options.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')}</select></label>`).join('')}
   <div class="odChoices"><button type="button" data-review-policy>${t('Conferir decisões','Check decisions')}</button><button type="button" data-end-hold hidden>${t('A disputa terminou','The dispute is over')}</button></div>
   <div role="status"></div>
  </section>`
 }
 function startRetention(panel){
  let closed=false
  const status=panel.querySelector('[role=status]'),invoice=panel.querySelector('[data-invoice]')
  const selects=[...panel.querySelectorAll('select')]
  const change=panel.querySelector('[data-end-hold]')
  const hold=t('Somente o Financeiro pode consultar o número e o valor da fatura durante a disputa. A equipe vai reavaliar a guarda em 30 dias.','Only Finance may see the invoice number and amount during the dispute. The team will review retention in 30 days.')
  invoice.textContent=hold
  panel.onchange=()=>{status.textContent='';change.hidden=true}
  change.onclick=()=>{
   closed=true
   invoice.textContent=t('A disputa terminou. A equipe confirmou que não resta motivo para guardar a fatura e autorizou a exclusão das cópias. Revise sua decisão.','The dispute has ended. The team confirmed no retention reason remains and authorized deletion of the invoice copies. Revisit your decision.')
   selects[1].value=''
   change.hidden=true
   status.textContent=invoice.textContent
   selects[1].focus()
  }
  panel.querySelector('[data-review-policy]').onclick=()=>{
   const wrong=[0,closed?0:1,3].findIndex((v,i)=>String(v)!==selects[i].value)
   const hints=[
    t('Campanhas. A disputa não autoriza marketing. Inclua o parceiro na execução e peça confirmação.','Campaigns. A dispute does not authorize marketing. Include the partner and request confirmation.'),
    closed?t('Fatura. A equipe liberou o descarte. Manter uma restrição antiga prolongaria a guarda sem justificativa.','Invoice. Disposal was approved. An outdated hold would prolong retention without justification.'):hold,
    t('Testes. Quem tem a chave consegue reidentificar a cliente. Escolha a ação que permite continuar os testes sem a cópia real.','Testing. Someone with the key can reidentify the customer. Choose the action that keeps tests running without real records.')
   ]
   if(wrong!==-1){
    status.textContent=hints[wrong]
    selects[wrong].focus()
    return
   }
   change.hidden=closed
   status.textContent=closed?
    t('Decisões conferidas. Registre o protocolo, o responsável, a confirmação do parceiro e o resultado em cada sistema, sem copiar os dados removidos. Antes de reabrir uma cópia de segurança restaurada, reaplique as exclusões e confira se a cliente reapareceu.','Decisions checked. Record the ticket, owner, partner confirmation and outcome for each system without copying deleted data. Reapply deletions before releasing a restored backup and check whether the customer reappears.'):
    t('Exclua os dados de campanha, mantenha só o necessário no Financeiro e use dados sintéticos nos testes. Agora simule o fim da disputa.','Remove the campaign entries, retain only what Finance needs and switch testing to synthetic data. Now simulate the end of the dispute.')
  }
 }
 function feedback(i){
  return [
   t('Antes de excluir, valide a identidade pelo canal adequado e confira se há motivo documentado para conservar parte dos registros.','Before deleting, verify identity through the appropriate channel and check for a documented reason to retain particular records.'),
   t('Esse é um bom começo. Separe as finalidades, envolva o controlador, rastreie as cópias e documente o destino de cada registro. Não exponha a fatura no chamado.','Good start. Separate the purposes, involve the controller, trace copies and document each outcome. Keep invoice details out of the ticket.'),
   t('A necessidade de uma fatura não justifica todos os outros usos. Revise marketing, testes e faturamento separadamente.','The need for an invoice cannot justify all other uses. Review marketing, testing and billing separately.')
  ][i]
 }
 async function files(exerciseOnly=false){
  const keys=exerciseOnly?['trips.csv','bank.csv','submission.py','acceptance.py']:['LICENSE','dispatch.py','acceptance.py','submission.py','trips.csv','bank.csv','warehouse.py','spark_lab.py','dbt_project.yml','profiles.yml','models/stg_events.sql','models/active.sql','tests/conflict.sql','tests/total.sql',t('PT','EN')+'.md']
  if(!exerciseOnly)for(const name of ['lab.py','sandbox.py','worker.py','pipeline.py','access.sql','requirements.in','requirements.lock'])keys.push('cluster/'+name)
  return Object.fromEntries(await Promise.all(keys.map(async k=>{
   const r=await fetch('field/'+k,{signal})
   if(!r.ok)throw Error()
   return [k.endsWith('.md')?'README.md':k,await r.text()]
  })))
 }
 function mount(key){
  const article=page
  if(!article)return
  if(key==='09.05'){
   page.querySelector('h1').after(template(privacy()))
   const box=article.querySelector('#privacy'),panel=box.querySelector('.retention')
   startRetention(panel)
   box.onclick=e=>{
    const choice=e.target.dataset.privacy
    if(choice===undefined)return
    box.querySelector('[role=status]').textContent=feedback(Number(choice))
    panel.hidden=choice!=='1'
   }
  }
  if(!/^P(0[5-9]|1[012])$/.test(key))return
  const final=key==='P12'
  const body=document.createElement('div')
  body.className='study projectPractice'
  const labs=document.createElement('article')
  body.append(labs)
  page.append(body)
  const box=document.createElement('details')
  box.className='odCase field'
  const guide=portalRepo+'/blob/main/docs/field/'+t('PT','EN')+'.md'
  box.replaceChildren(template(`<summary>${final?t('Parte 2 · programe o fechamento da Giro','Part 2 · build the Giro reconciliation'):t('Prática local · Giro, aluguel de bicicletas','Local practice · Giro bike rentals')}</summary>
   <p>${final?t('Agora você assume outra operação. As bicicletas voltam à estação mesmo quando a rede cai. As viagens chegam repetidas ou fora de ordem. Quais cobranças você liberaria?','Take over a new operation. Bikes can be returned even when a station is offline. Rides arrive twice or out of order. Which charges would you release?'):t('Use os arquivos do kit na sua máquina. Abra o README na seção da área ','Run the kit on your computer. In the README, open the section for area ')+key.slice(1)+'.'}</p>
   <p>${t('Kit Giro · cerca de 130 KiB de código e dados. A prática básica usa Python 3.10+ e SQLite. Spark, dbt e o cluster são opcionais. Para praticar sem instalar nada, use a simulação acima.','Giro kit · about 130 KiB of code and data. Basic practice uses Python 3.10+ and SQLite. Spark, dbt and the cluster are optional. To skip installation, use the simulation above.')}</p>
   <a href="${guide}" target="_blank" rel="noopener">${t('Ver instruções e critérios de entrega','View instructions and submission requirements')} ↗</a>
   ${final?`<p>${t('Implemente reconcile e crie dois testes próprios. A saída é uma tupla com decisão, total em centavos e chaves divergentes. Os testes verificam os resultados. Explique sua decisão para quem vai assumir o próximo turno.','Implement reconcile and add two tests of your own. Return a tuple containing the decision, total in cents and mismatched keys. The tests check the results. Explain your decision to the next shift.')}</p>
    <p>${t('Considere a maior versão por viagem. CLOSED cobra e VOID retira. Compare com o extrato por chave. Devolva ("publish", total, []) se tudo bater ou ("hold", total, chaves) com as divergências em ordem. Lance ValueError em conflito, estado desconhecido ou chave bancária duplicada.','Use the highest version per ride. CLOSED charges and VOID removes a ride. Match the bank by key. Return ("publish", total, []) on a match or ("hold", total, keys) with sorted discrepancies. Raise ValueError for conflicts, unknown states or duplicate bank keys.')}</p>
    <details><summary>${t('Ver dados de entrada','View input data')}</summary><pre></pre></details>
    <label>submission.py<textarea class="codeDraft" rows="8" spellcheck="false"></textarea></label>
    <label>${t('Decisão e passagem de turno','Decision and shift handoff')}<textarea rows="4" maxlength="6000"></textarea></label>`:''}
   <div class="odChoices">${final?'<button data-check>'+t('Executar 10 testes','Run 10 tests')+'</button>':''}<button data-pack>${final?t('Baixar kit com minhas alterações','Download kit with my changes'):t('Baixar kit Giro','Download Giro kit')}</button></div>
   <pre role="status"></pre>`))
  labs.append(box)
  if(['P07','P09','P11','P12'].includes(key))GiroReport.mount(labs,box)
  if(["P05","P06","P07","P09","P10","P11","P12"].includes(key))Porto.mount(labs,key)
  LabAccess.mount(labs,key)
  const out=box.querySelector('[role=status]'),[code,note]=box.querySelectorAll('textarea')
  let data
  function draft(el,key,initial){
   el.value=records.get(key)??initial
   el.oninput=()=>{out.textContent='';records.set(key,el.value)}

  }
  async function prepare(){
   if(data)return
   data=await files(final)
   if(final){
    box.querySelector('details pre').textContent=['trips.csv','bank.csv'].map(k=>k+'\n'+data[k]).join('\n')
    draft(code,'@giro'+lang,data['submission.py'])
    draft(note,'@decision'+lang,'')
   }
  }
  const warn=()=>{out.textContent=t('Falha ao abrir os arquivos. Confira a conexão e tente de novo.','Cannot load files. Check the connection and retry.')}
  let ready
  const load=()=>ready??=prepare().catch(e=>{ready=null;throw e})
  if(final){
   code.disabled=note.disabled=true
   box.ontoggle=()=>{if(box.open)load().then(()=>{code.disabled=note.disabled=false},warn)}
  }
  box.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   b.disabled=true
   try{
    await load()
    if(b.hasAttribute('data-pack')){
     const content=final?await files():{...data}
     if(final){content['submission.py']=code.value;content[t('DECISAO.md','DECISION.md')]=note.value}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(kitZip(content));a.download='Giro-'+key+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    }else{
     const source=code.value
     out.textContent=t('Executando testes…','Running tests…')
     const inputs=Object.fromEntries(['acceptance.py','trips.csv','bank.csv'].map(k=>[k,data[k]]))
     await loadScript('python/runner.js')
     if(signal.aborted)return
     const result=await new Promise(done=>PythonRunner.launch({english:!!lang,args:[],files:inputs,source:source+'\nfrom acceptance import check\ncheck(reconcile)\n',checks:''},m=>{if(m.kind!=='ready')done(m)}))
     if(signal.aborted||source!==code.value)return
     const r=result.result
     out.textContent=r?(r.error?r.error+' · '+r.detail:r.out):t('Execução interrompida.','Run interrupted.')
    }
   }catch{warn()}finally{b.disabled=false}
  }
 }
 mount(key)
}
