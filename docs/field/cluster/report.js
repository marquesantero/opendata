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
  box.innerHTML=`<summary>${t('Plantão na Giro · quando um servidor cai','On call at Giro · when a server goes down')}</summary>
    <p>${t('O terceiro evento chegou. O servidor que confirmou a gravação acabou de cair. É seguro enviar o quarto?','The third event arrived. The server that acknowledged it just went down. Is it safe to send the fourth?')}</p>
    <p>${t('Veja o relatório gravado sem instalar nada. O kit Giro (cerca de 130 KiB) permite repetir o teste em Linux x86-64, sem KVM. O preparo baixa NATS e pacotes Python. Veja os requisitos em “Com servidores”.','Read a recorded run without installing anything. The Giro kit (about 130 KiB) lets you repeat it on x86-64 Linux without KVM. Setup downloads NATS and Python packages. See “With servers” for requirements.')}</p>
    <div class="odChoices"><button type="button" data-demo>${t('Ver execução de exemplo','View sample run')}</button><button type="button" data-giro-kit>${t('Baixar kit Giro','Download Giro kit')}</button>
    <button type="button" data-import>${t('Abrir relatório JSON','Open JSON report')}</button></div>
    <input type="file" hidden accept=".json,application/json">
    <small>${t('O relatório fica neste navegador. Nenhum arquivo é enviado.','Your report stays in this browser. Nothing is uploaded.')}</small>
    <p role="status"></p><div class="runTabs odChoices"></div><div class="runLog"></div>`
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
   log.innerHTML=`<div class="giroTape"><strong>${route}</strong>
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
     <p>${hint}</p><div class="odChoices"><button type="button">${a}</button><button type="button">${b}</button></div><p role="status"></p>`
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
