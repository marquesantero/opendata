const Field=(()=>{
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
   const r=await fetch('field/'+k)
   if(!r.ok)throw Error()
   return [k.endsWith('.md')?'README.md':k,await r.text()]
  })))
 }
 function mount(key){
  const article=main.querySelector('article')
  if(!article)return
  if(key==='09.05'){
   article.querySelector('h1').insertAdjacentHTML('afterend',privacy())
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
  const box=document.createElement('details')
  box.className='odCase field'
  const guide=portalRepo+'/blob/main/docs/field/'+t('PT','EN')+'.md'
  box.innerHTML=`<summary>${final?t('Parte 2 · programe o fechamento da Giro','Part 2 · build the Giro reconciliation'):t('Prática local · Giro, aluguel de bicicletas','Local practice · Giro bike rentals')}</summary>
   <p>${final?t('Agora você assume outra operação. As bicicletas voltam à estação mesmo quando a rede cai. As viagens chegam repetidas ou fora de ordem. Quais cobranças você liberaria?','Take over a new operation. Bikes can be returned even when a station is offline. Rides arrive twice or out of order. Which charges would you release?'):t('Use os arquivos do kit na sua máquina. Abra o README na seção da área ','Run the kit on your computer. In the README, open the section for area ')+key.slice(1)+'.'}</p>
   <p>${t('Kit Giro · cerca de 130 KiB de código e dados. A prática básica usa Python 3.10+ e SQLite. Spark, dbt e o cluster são opcionais. Para praticar sem instalar nada, use a simulação acima.','Giro kit · about 130 KiB of code and data. Basic practice uses Python 3.10+ and SQLite. Spark, dbt and the cluster are optional. To skip installation, use the simulation above.')}</p>
   <a href="${guide}" target="_blank" rel="noopener">${t('Ver instruções e critérios de entrega','View instructions and submission requirements')} ↗</a>
   ${final?`<p>${t('Implemente reconcile e crie dois testes próprios. A saída é uma tupla com decisão, total em centavos e chaves divergentes. Os testes verificam os resultados. Explique sua decisão para quem vai assumir o próximo turno.','Implement reconcile and add two tests of your own. Return a tuple containing the decision, total in cents and mismatched keys. The tests check the results. Explain your decision to the next shift.')}</p>
    <p>${t('Considere a maior versão por viagem. CLOSED cobra e VOID retira. Compare com o extrato por chave. Devolva ("publish", total, []) se tudo bater ou ("hold", total, chaves) com as divergências em ordem. Lance ValueError em conflito, estado desconhecido ou chave bancária duplicada.','Use the highest version per ride. CLOSED charges and VOID removes a ride. Match the bank by key. Return ("publish", total, []) on a match or ("hold", total, keys) with sorted discrepancies. Raise ValueError for conflicts, unknown states or duplicate bank keys.')}</p>
    <details><summary>${t('Ver dados de entrada','View input data')}</summary><pre></pre></details>
    <label>submission.py<textarea class="codeDraft" rows="8" spellcheck="false"></textarea></label>
    <label>${t('Decisão e passagem de turno','Decision and shift handoff')}<textarea rows="4" maxlength="6000"></textarea></label>`:''}
   <div class="odChoices">${final?'<button data-check>'+t('Executar 10 testes','Run 10 tests')+'</button>':''}<button data-pack>${final?t('Baixar kit com minhas alterações','Download kit with my changes'):t('Baixar kit Giro','Download Giro kit')}</button></div>
   <pre role="status"></pre>`
  article.append(box)
  if(['P07','P09','P11','P12'].includes(key))GiroReport.mount(article,box)
  if(["P05","P06","P07","P09","P10","P11","P12"].includes(key))Porto.mount(article,key)
  LabAccess.mount(article,key)
  const out=box.querySelector('[role=status]'),[code,note]=box.querySelectorAll('textarea')
  let data
  function draft(el,key,initial){
   try{el.value=sessionStorage.getItem(key)??initial}catch{el.value=initial}
   el.oninput=()=>{out.textContent='';try{sessionStorage.setItem(key,el.value)}catch{out.textContent=t('Baixe sua cópia antes de sair.','Download a copy before leaving.')}}
  }
  async function prepare(){
   if(data)return
   data=await files(final)
   if(final){
    box.querySelector('details pre').textContent=['trips.csv','bank.csv'].map(k=>k+'\n'+data[k]).join('\n')
    draft(code,'open-data.study.1.giro',data['submission.py'])
    draft(note,'open-data.study.1.decision'+lang,'')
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
     const result=await new Promise(done=>PythonRunner.launch({args:[],files:inputs,source:source+'\nfrom acceptance import check\ncheck(reconcile)\n',checks:''},m=>{if(m.kind!=='ready')done(m)}))
     if(source!==code.value)return
     const r=result.result
     out.textContent=r?(r.error?r.error+' · '+r.detail:r.out):t('Execução interrompida.','Run interrupted.')
    }
   }catch{warn()}finally{b.disabled=false}
  }
 }
 return {mount}
})()
