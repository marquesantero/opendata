// The learner chooses which evidence to inspect. A green job cannot prove completeness.
const Incident=(()=>{
 function mount(){
  const box=document.createElement('details')
  box.className='odCase investigation'
  const evidence=[
   [t('Execuções','Runs'),'ingest  06:00  OK   2 files\nmodel   06:06  OK   880 rows\npublish 06:12  OK   v42'],
   [t('Manifesto','Manifest'),'store   expected   records\n007     A.csv      610\n7       B.csv      270\n015     C.csv      120'],
   [t('Chegadas','Arrivals'),'05:44   A.csv   610\n05:53   B.csv   270\n06:17   C.csv   120'],
   [t('Conferência por loja','Store reconciliation'),'store   source   v42\n007     610      610\n7       270      270\n015     120        0']
  ]
  box.innerHTML=`<summary>${t('Plantão das 8h17 · todos os jobs passaram','8:17 AM incident · every job passed')}</summary>
  <p>${t('A diretora de Operações esperava mil pedidos ontem. O painel mostra 880. Você precisa descobrir se a queda é real. Escolha o que consultar primeiro.','Operations expected a thousand orders yesterday. The dashboard shows 880. Is the drop real? Choose what to check first.')}</p>
  <div class="odChoices">${evidence.map(([label],i)=>'<button data-evidence="'+i+'" aria-pressed="false">'+label+'</button>').join('')}</div>
  <div class="clues" aria-live="polite"></div>
  <label>${t('O que explica a diferença? Cite o arquivo, o horário e a contagem.','What explains the gap? Cite the file, time and count.')}<textarea rows="3" maxlength="1200"></textarea></label>
  <div class="odChoices">${[t('Confirmar a queda','Confirm the drop'),t('Rodar tudo de novo','Rerun everything'),t('Sinalizar o painel e recuperar o lote','Flag the dashboard and recover the batch')].map((label,i)=>'<button data-decision="'+i+'">'+label+'</button>').join('')}</div>
  <p role="status"></p><button data-restart>${t('Reiniciar investigação','Restart investigation')}</button>`
  main.querySelector('article h1').insertAdjacentElement('afterend',box)
  const seen=new Set(),clues=box.querySelector('.clues'),out=box.querySelector('[role=status]'),memo=box.querySelector('textarea')
  box.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   out.textContent=''
   if(b.hasAttribute('data-restart')){
    seen.clear();clues.replaceChildren();memo.value=''
    box.querySelectorAll('[data-evidence]').forEach(x=>x.setAttribute('aria-pressed','false'))
   }else if(b.hasAttribute('data-evidence')){
    const i=Number(b.dataset.evidence)
    if(seen.has(i))return
    seen.add(i)
    b.setAttribute('aria-pressed','true')
    const pre=document.createElement('pre')
    pre.textContent=seen.size+' · '+evidence[i].join('\n')
    clues.append(pre)
   }else if(!seen.has(0)||!seen.has(2)||!(seen.has(1)||seen.has(3))){
    out.textContent=t('Compare o horário de ingestão com as chegadas e confira a cobertura por loja.','Compare ingestion time with arrivals and check store coverage.')
   }else if(!memo.value.trim()){
    out.textContent=t('Registre sua hipótese para quem assume o próximo turno.','Record your hypothesis for the next shift.')
   }else{
    out.textContent=[
     t('O painel não inclui todas as lojas. Qual arquivo chegou depois da carga?','The dashboard omits a store. Which file arrived after ingestion?'),
     t('Repetir A e B pode duplicar vendas. Como provar que a nova execução é idempotente?','Repeating A and B could duplicate sales. How would you prove the rerun is idempotent?'),
     t('Compare com seu relato. A carga das 6h leu dois arquivos. C.csv trouxe os 120 pedidos da loja 015 às 6h17. Avise Operações, processe a partição afetada com deduplicação e reconcilie as três lojas antes de liberar. Acrescente um alerta de cobertura ao job.','Compare with your notes. The 6 AM run read two files. C.csv brought store 015’s 120 orders at 6:17 AM. Notify Operations, replay the affected partition with deduplication, then reconcile all three stores before release. Add a coverage alert.')
    ][Number(b.dataset.decision)]
   }
  }
 }
 return {mount}
})()
