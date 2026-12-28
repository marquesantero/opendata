// Loaded with the project workshops. Only an explicit click fetches lab files.
const LabAccess=(()=>{
 const csvFiles=['trips.csv','bank.csv','light/mismatch.csv','porto/corrections.csv']
 const money=value=>CaseFormat.money(value/100,lang,2)
 async function fetchFiles(names){
  return Object.fromEntries(await Promise.all(names.map(async name=>{
   const r=await fetch('field/'+name)
   if(!r.ok)throw Error(name)
   return [name,await r.text()]
  })))
 }
 async function download(){
  const language=t('PT','EN'),guide='light/'+language+'.md'
  const files=await fetchFiles([...csvFiles,'practice.py','warehouse.py','LICENSE',guide])
  files['README.md']=files[guide]
  delete files[guide]
  const link=document.createElement('a')
  link.href=URL.createObjectURL(kitZip(files))
  link.download='Giro-Porto-'+language+'.zip'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 // These course fixtures contain only ride IDs, integer cents and fixed states.
 function read(files,name){
  const [header,...lines]=files[name].trim().split(/\r?\n/)
  const events=header==='trip,version,state,cents'
  if(!lines.length||(!events&&header!=='trip,cents'))throw Error(name)
  return lines.map(line=>{
   if(!(events?/^[A-Z][0-9],[1-9]\d*,(CLOSED|VOID),\d+$/:/^[A-Z][0-9],\d+$/).test(line))throw Error(name)
   const values=line.split(',')
   return {id:values[0],version:events?Number(values[1]):0,state:events?values[2]:'',cents:Number(values.at(-1))}
  })
 }
 function current(events){
  const versions=new Map(),latest=new Map()
  for(const row of events){
   const key=row.id+':'+row.version,previous=versions.get(key)
   if(previous&&(previous.cents!==row.cents||previous.state!==row.state))throw Error(key)
   versions.set(key,row)
   if((latest.get(row.id)?.version||0)<row.version)latest.set(row.id,row)
  }
  const active=[...latest.values()].filter(r=>r.state==='CLOSED')
  return {versions:versions.size,active,total:active.reduce((sum,row)=>sum+row.cents,0)}
 }
 function lesson(files){
  const [rides,bank,second,late]=csvFiles.map(name=>read(files,name))
  const initial=current(rides),corrected=current([...rides,...late])
  const offsets=events=>[0,1].map(p=>events.filter(row=>Number(row.id==='B8')===p).length).join(' · ')
  const start=offsets(rides),end=offsets([...rides,...late])
  const events=rows=>rows.map(r=>[r.id,r.version,r.state,money(r.cents)])
  const headers=[t('Viagem','Ride'),t('Versão','Version'),t('Estado','State'),t('Valor','Amount')]
  return [
   {title:t('Giro · qual cobrança vale?','Giro · which charges count?'),
    text:t('Cada linha é um evento. Use a maior versão de cada viagem. CLOSED cobra e VOID cancela. Um reenvio idêntico só conta uma vez.','Each row is an event. Use the highest version of each ride. CLOSED charges and VOID cancels. Count an exact replay once.'),
    headers,rows:events(rides),
    ask:t('Quanto a Giro deve cobrar?','How much should Giro charge?'),
    options:[money(initial.total+550),money(initial.total),money(initial.total+1200)],correct:1,
    hint:t('Confira a versão 2 de C9 e compare as duas linhas de B8.','Check version 2 of C9 and compare the two B8 rows.'),
    why:t(`Há ${initial.versions} versões diferentes. A7 e B8 valem ${money(1200)} cada. C9 foi cancelada.`,`There are ${initial.versions} distinct versions. A7 and B8 are ${money(1200)} each. C9 was canceled.`)},
   {title:t('Giro · dois extratos','Giro · two statements'),
    text:t(`Cada extrato soma ${money(initial.total)}. Para liberar o fechamento, cada viagem precisa conferir.`,`Both statements total ${money(initial.total)}. Every ride must match before release.`),
    headers:[t('Viagem','Ride'),'Giro',t('Extrato 1','Bank 1'),t('Extrato 2','Bank 2')],
    rows:initial.active.map(r=>[r.id,money(r.cents),...[bank,second].map(rows=>money(rows.find(b=>b.id===r.id).cents))]),
    ask:t('Qual extrato permite publicar?','Which statement allows release?'),
    options:[t('Só o primeiro','Only the first'),t('Só o segundo','Only the second'),t('Os dois','Both')],correct:0,
    hint:t('Compare A7 nos três registros. Depois repita com B8.','Compare A7 across all three columns. Then do the same for B8.'),
    why:t('No segundo extrato, a diferença de A7 compensa a de B8. Suspenda esse fechamento e investigue as duas viagens.','In the second statement the A7 difference cancels out B8. Hold that release and investigate both rides.')},
   {title:t('Porto · o agendador parou?','Porto · did the scheduler stop?'),
    text:t('A primeira partição recebe A7 e C9. A segunda recebe B8. O checkpoint indica a próxima posição de leitura em cada partição. O segundo ciclo terminou sem novos eventos.','The first partition receives A7 and C9. The second receives B8. The checkpoint tracks the next read position in each partition. The second run finished without new events.'),
    headers:[t('Ciclo','Run'),t('Eventos','Events'),'Checkpoint',t('Total','Total')],
    rows:[[1,rides.length,start,money(initial.total)],[2,0,start,money(initial.total)]],
    ask:t('O que fazer no segundo ciclo?','What should the second run do?'),
    options:[t('Ler tudo do início','Read everything again'),t('Zerar o total','Clear the total'),t('Manter as posições','Keep the positions')],correct:2,
    hint:t('O ciclo terminou. Quantos eventos chegaram depois do primeiro?','The run finished. How many events arrived after the first run?'),
    why:t('O agendador funcionou. Sem novas linhas, a próxima posição e o total continuam iguais.','The scheduler ran. With no new rows, both the next positions and the total stay the same.')},
   {title:t('Porto · correção atrasada','Porto · late correction'),
    text:t(`O saldo era ${money(initial.total)} e as posições eram ${start}. Chegaram mais dois eventos de B8, na segunda partição. A7 continua valendo ${money(1200)}.`,`The balance was ${money(initial.total)} at positions ${start}. Two B8 events arrived on the second partition. A7 is still worth ${money(1200)}.`),
    headers,rows:events(late),
    ask:t('Qual é o novo par de posições e o saldo?','What are the new positions and balance?'),
    options:[start+' → '+money(corrected.total),end+' → '+money(initial.total),end+' → '+money(corrected.total)],correct:2,
    hint:t('Os dois eventos ocupam posições. Para cobrar, escolha só a maior versão.','Both events use positions. Only the highest version determines the charge.'),
    why:t(`As duas linhas avançam a leitura, mas só a versão 2 altera B8. O saldo é ${money(corrected.total)}. Peça o extrato atualizado antes de publicar.`,`Both events move the checkpoint, but only version 2 changes B8. The balance is ${money(corrected.total)}. Request the updated statement before release.`)}
  ]
 }
 function play(area,steps,i=0){
  const step=steps[i],last=i===steps.length-1
  area.innerHTML=`<h3 tabindex="-1">${i+1} / ${steps.length} · ${step.title}</h3>
   <p>${step.text}</p>
   <div class="caseGrid" role="region" aria-label="${step.title}" tabindex="0"><table>
   <thead><tr>${step.headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead>
   <tbody>${step.rows.map(row=>'<tr>'+row.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')}</tbody></table></div>
   <strong>${step.ask}</strong><div class="odChoices">${step.options.map((option,n)=>'<button data-answer="'+n+'" aria-pressed="false">'+option+'</button>').join('')}</div>
   <div role="status"></div><div class="odChoices">
   ${i?'<button data-back>'+t('Voltar','Back')+'</button>':''}
   <button data-next hidden>${last?t('Tentar de novo','Try again'):t('Continuar','Continue')}</button></div>`
  area.querySelector('h3').focus()
  const next=area.querySelector('[data-next]'),back=area.querySelector('[data-back]')
  const choices=area.querySelectorAll('[data-answer]')
  for(const b of choices)b.onclick=()=>{
   for(const other of choices)other.setAttribute('aria-pressed',String(other===b))
   const right=Number(b.dataset.answer)===step.correct
   area.querySelector('[role=status]').textContent=right?t('Isso mesmo. ','Correct. ')+step.why:t('Tente de novo. ','Try again. ')+step.hint
   next.hidden=!right
  }
  next.onclick=()=>play(area,steps,last?0:i+1)
  if(back)back.onclick=()=>play(area,steps,i-1)
 }
 function mount(parent,key){
  const panel=document.createElement('section')
  panel.className='labAccess odCase'
  const choices=[t('No navegador','In the browser'),t('Com Python','With Python'),t('Com servidores','With servers')]
  const jump=(name,label)=>'<button data-light-open="'+name+'">'+label+'</button>'
  const giro=parent.querySelector('.giroCluster'),porto=parent.querySelector('.portoLab')
  const project=path=>'<a href="'+url('grade/P07/'+path)+'">'+t('Ver as duas opções no projeto 07','See both options in project 07')+' →</a>'
  panel.innerHTML=`<div class="rideTitle">
   <svg aria-hidden="true" width="80" height="56" viewBox="0 0 86 60" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M2 54H84" stroke="var(--control)" stroke-width="2"/>
    <circle cx="19" cy="39" r="15" fill="var(--panel)"/><circle cx="67" cy="39" r="15" fill="var(--panel)"/>
    <path d="M19 39L31 19L43 39H19L31 19H57L43 39M67 39L53 8H62M31 19L28 12" stroke="var(--accent)" stroke-width="4"/>
    <path d="M22 12H34M42 39L48 46H53"/><circle cx="43" cy="39" r="3" fill="currentColor"/>
    <path d="M4 10H20L18 20H6Z" fill="var(--logo-accent)" stroke-width="2"/>
   </svg><div><h2>${t('Uma bicicleta, duas cobranças?','One bike, two charges?')}</h2>
   <span>${t('Giro e Porto · escolha como praticar','Giro and Porto · choose how to practice')}</span></div></div>
   <div class="odChoices labPick" role="group" aria-label="${t('Como praticar','Practice options')}">${choices.map((s,i)=>'<button data-mode="'+i+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('')}</div>
   <div data-path="0"><div class="lightPlay">
    <p>${t('Uma estação enviou a mesma viagem duas vezes. Descubra quanto cobrar e o que fazer quando chegar uma correção.','A station sent the same ride twice. Work out the charge and decide what to do when a correction arrives.')}</p>
    <p><strong>${t('Simulação em quatro passos.','Four-step simulation.')}</strong> ${t('Basta o navegador. Sem instalar programas, baixar kits ou iniciar servidores.','All you need is a browser. No software installation, kit download or servers required.')}</p>
    <button data-light-start>${t('Começar a simulação','Start simulation')} →</button><div role="status"></div></div>
    <div class="labEvidence"><h3>${t('Investigar uma execução gravada','Inspect a recorded run')}</h3>
    <p>${t('Leia os registros de uma falha real do laboratório. Os serviços já foram encerrados.','Read the logs of an actual lab failure. The services have already stopped.')}</p>
    <div class="odChoices">${giro?jump('giro',t('Giro · queda do servidor','Giro · server failure')):''}
    ${porto?jump('porto',t('Porto · retomar após a falha','Porto · recover after failure')):''}</div>
    ${giro&&porto?'':project('labs')}</div></div>
   <div data-path="1" hidden>
    <h3>${t('Kit leve · menos de 16 KiB','Lightweight kit · under 16 KiB')}</h3>
    <p>${t('Use Python 3.10+ com SQLite 3.25+ no Windows, macOS ou Linux. O banco roda na memória. Você testa uma transação interrompida e um replay. O programa simula as partições e o agendamento.','Use Python 3.10+ with SQLite 3.25+ on Windows, macOS or Linux. The database runs in memory. Test an interrupted transaction and a replay. The script simulates partitions and scheduling.')}</p>
    <p>${t('Extraia o ZIP inteiro e abra um terminal na pasta do kit. Depois do download, você pode trabalhar sem internet.','Extract the entire ZIP and open a terminal in the kit folder. After downloading, you can work offline.')}</p>
    <strong>Windows · PowerShell</strong><pre>python practice.py</pre>
    <small>${t('Se o Windows não encontrar python, tente','If Windows cannot find python, try')} <code>py -3 practice.py</code>.</small>
    <p><strong>macOS / Linux · Terminal</strong></p><pre>python3 practice.py</pre>
    <button data-light-zip>${t('Baixar kit leve','Download lightweight kit')}</button><div role="status"></div>
    <p>${t('Execute de novo com','Run again with')} <code>--mismatch</code>. ${t('O total mudou? Confira a decisão no README.','Did the total change? Check your decision against the README.')}</p></div>
   <div data-path="2" hidden>
    <h3>${t('Execução local em Linux x86-64','Local run on x86-64 Linux')}</h3>
    <p>${t('Use uma conta comum com namespaces de usuário e rede, Python 3.11+, uv e binários PostgreSQL 16–18. A instalação baixa dependências. Os serviços usam uma rede isolada.','Use a regular account with user and network namespaces, Python 3.11+, uv and PostgreSQL 16–18 binaries. Setup downloads dependencies. Services use an isolated network.')}</p>
    <p><strong>Giro</strong> · ${t('NATS, Dagster e PostgreSQL. O kit inclui os scripts. Aqui as ferramentas preparadas ocuparam cerca de 140 MiB. Dispensa KVM.','NATS, Dagster and PostgreSQL. The kit contains scripts. Prepared tools took about 140 MiB on our test machine. No KVM needed.')}</p>
    <p><strong>Porto</strong> · ${t('Kafka, Airflow, Spark e S3 local. Use JDK 17. O fluxo completo tem como referência 4 núcleos, 16 GiB de RAM disponível e 8 GiB livres em disco.','Kafka, Airflow, Spark and local S3. Use JDK 17. For the full run, plan for 4 cores, 16 GiB of available RAM and 8 GiB of free disk space.')}</p>
    <p>${t('Sem KVM, use setup-data e data. Os artefatos somam cerca de 618 MiB, além dos pacotes Python. A VM com Kubernetes exige KVM e QEMU nos modos all, kube e identity. O preparo completo baixa cerca de 1,3 GB mais os pacotes Python.','Without KVM, use setup-data and data. Artifacts total about 618 MiB plus Python packages. The Kubernetes VM requires KVM and QEMU for all, kube and identity. Full setup downloads about 1.3 GB plus Python packages.')}</p>
    <div class="odChoices">${key?jump('field',t('Ver kit Giro','View Giro kit')):''}
     ${porto?jump('kit',t('Ver kit Porto','View Porto kit')):''}</div>
    ${key&&porto?'':project('servers')}</div>`
  if(key)parent.insertBefore(panel,parent.querySelector(':scope > .travel, :scope > .nextUnit'))
  else parent.querySelector('.sectioncover').after(panel)
  const modes=panel.querySelectorAll('[data-mode]')
  for(const button of modes)button.onclick=()=>{
   for(const other of modes)other.setAttribute('aria-pressed',String(other===button))
   for(const path of panel.querySelectorAll('[data-path]'))path.hidden=path.dataset.path!==button.dataset.mode
  }
  if(key&&location.hash.split('/')[4]==='servers')modes[2].click()
  for(const button of panel.querySelectorAll('[data-light-open]'))button.onclick=()=>{
   const name=button.dataset.lightOpen
   const target=name==='giro'?giro:name==='field'?parent.querySelector('.field'):porto
   target.open=true
   const action={giro:'[data-demo]',porto:'[data-porto-demo="recovery"]',field:'[data-pack]',kit:'[data-porto-download]'}[name]
   const focus=target.querySelector(action)
   if(name==='giro')giro.openFailure()
   if(name==='porto')focus.click()
   focus.focus()
   focus.scrollIntoView({block:'center'})
  }
  for(const button of panel.querySelectorAll('[data-light-start],[data-light-zip]'))button.onclick=async()=>{
   const status=button.nextElementSibling
   button.disabled=true
   status.textContent=t('Abrindo arquivos…','Opening files…')
   try{
    if(button.hasAttribute('data-light-zip')){await download();status.textContent=''}
    else{
     const steps=lesson(await fetchFiles(csvFiles))
     if(panel.isConnected)play(panel.querySelector('.lightPlay'),steps)
    }
   }catch{status.textContent=t('Os arquivos não abriram. Confira a conexão e tente de novo.','Could not open the files. Check your connection and try again.')}
   finally{button.disabled=false}
  }
 }
 function kitInfo(version){
  return `<small class="kitInfo">${t('Você pode praticar no navegador. Para rodar o kit localmente, use','You can practice in the browser. To run the kit locally, use')} Python ${version}+. ${t('O ZIP tem menos de 16 KiB.','The ZIP is under 16 KiB.')}</small>`
 }
 return {mount,kitInfo}
})()
