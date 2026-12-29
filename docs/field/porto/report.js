// This reader never starts services or sends a student's report over the network.
const Porto=(()=>{
 const root='field/porto/'
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 function review(r){
  const fail=()=>{throw Error('Invalid evidence')}
  if(r?.format!=='porto-v1'||!['all','data','mismatch','incident','kube','identity','continuous','recovery'].includes(r.mode))fail()
  const vm=['identity','kube'].includes(r.mode)?r.kubernetes:r.verify?.kubernetes
  if(['all','kube','identity'].includes(r.mode)){
   if(vm?.node_count!==1||vm.accepted!==1||vm.rejected!==1||typeof vm.sha256!=='string'||!(/^[0-9a-f]{64}$/).test(vm.sha256))fail()
   if(r.mode==='identity'){
    const a=vm.access
    if(!same([a.reader_read,a.reader_list,a.visitor_read,a['other-app_read']],[200,403,403,401]))fail()
    return r
   }
   if(vm.access!==undefined)fail()
   if(r.mode==='kube')return r
  }else if(vm!==undefined)fail()
  const {kafka:k,airflow:a,bronze:b,silver:s,verify:v,release:p}=r
  const hold=r.mode==='mismatch'
  if(![1,2,3].includes(k.initial)||![1,2,3].includes(k.replacement)||k.initial===k.replacement||
    !same(k.isr,[3,2,3])||!same(k.offsets,[[0,0],[0,1],[0,2],[0,3],[1,0],[1,1]]))fail()
  if(['continuous','recovery'].includes(r.mode)){
   if(a.scheduled!==3||a.overlap!==false||!Array.isArray(a.cycles)||
     !same(a.cycles.map(x=>[x.start,x.next,x.events,x.changed,x.updated,x.cents]),[
      [[0,0],[4,2],6,true,3,2400],[[4,2],[4,2],0,false,0,2400],[[4,2],[4,4],2,true,1,2150]
     ]))fail()
   if(r.mode==='recovery'){
    const x=a.recovery
    if(!same(x.kafka_before,a.cycles[2].start)||!same(x.checkpoint,a.cycles[2].next)||
      !same(x.kafka_after,x.checkpoint)||!same(x.attempts,['failed','success'])||
      !same(x.writes,[1,0])||!same(x.rejected,['A7','B8'])||x.replayed!==8||
      x.etag_preserved!==true||x.version!==2||x.actual.A7!==1200||x.actual.B8!==950||
      x.control.A7!==1100||x.control.B8!==1050||Object.keys(x.actual).length!==2||Object.keys(x.control).length!==2)fail()
   }else if(a.recovery!==undefined)fail()
   return r
  }
  if(!same([a.bronze,a.silver,a.verify,a.release],[2,1,1,1])||!same(b.next_offsets,[4,2])||b.objects!==2||b.reused!==1||
    s.input!==6||s.versions!==5||s.executors!==2||!same(s.rows,[['A7',1200],['B8',1200]])||
    typeof s.sha256!=='string'||!(/^[0-9a-f]{64}$/).test(s.sha256)||(vm&&vm.sha256!==s.sha256)||
    v.statement!==2400||v.matches!==!hold||!same(v.rows,hold?[['A7',1300],['B8',1100]]:s.rows)||
    p.decision!==(hold?'hold':'published')||p.visible!==(hold?1800:2400))fail()
  if(r.mode==='incident'){
   const x=s.recovery,y=p.race
   if(![0,1].includes(x.partition)||x.workers_seen!==3||x.retries!==1||
      !same(x.reads,x.partition===0?[2,1]:[1,2])||x.events_read!==(x.partition===0?10:8)||
      !['A','B'].includes(y.winner)||y.base!==0||y.visible_batch!==1||
      y.status[y.winner]!==200||y.status[y.winner==='A'?'B':'A']!==412)fail()
  }else if(s.recovery!==undefined||p.race!==undefined)fail()
  return r
 }
 async function kit(language){
  const files=['LICENSE','bank.csv','trips.csv',...['flow.py','job.yaml','guest.sh','kube.py','lab.py','sandbox.py','stages.py','transform.py','requirements.in','requirements.lock','artifacts.json','example.json','mismatch.json','incident.json','identity.py','issuer.py','access.yaml','identity.json','cycle.py','corrections.csv','continuous.json','recovery.py','recovery.json',language+'.md'].map(name=>'porto/'+name)]
  const entries=await Promise.all(files.map(async name=>{
   const req=await fetch('field/'+name)
   if(!req.ok)throw Error()
   return [name.endsWith('.md')?'README.md':name,await req.text()]
  }))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(kitZip(Object.fromEntries(entries)))
  a.download='Open-Data-Porto-'+language+'.zip'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 function investigate(sheet,r){
  const recovery=r.silver.recovery,race=r.release.race
  const area=document.createElement('div')
  area.className='portoIncident'
  sheet.append(area)
  const prompt=(question,choices,correct,hint,answer,next)=>{
   const q=document.createElement('p'),actions=document.createElement('div'),response=document.createElement('div')
   q.textContent=question
   actions.className='odChoices'
   response.setAttribute('role','status')
   area.append(q,actions,response)
   choices.forEach((choice,i)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=choice
    actions.append(b)
    b.onclick=()=>{
     response.textContent=i===correct?answer:hint
     if(i!==correct)return
     for(const btn of actions.children){
      btn.setAttribute('aria-disabled','true')
      btn.onclick=null
     }
     b.setAttribute('aria-pressed','true')
     if(next)next()
    }
   })
  }
  const title=document.createElement('strong')
  title.textContent=t('Quais eventos o Spark leu de novo?','Which events did Spark read twice?')
  const tape=document.createElement('div')
  tape.className='portoReads'
  const legend=document.createElement('p')
  legend.textContent=t('Cada número é um offset. A linha tracejada marca a segunda leitura do mesmo arquivo.','Each number is an offset. A dashed outline marks a second read of the same file.')
  area.append(title,legend,tape)
  recovery.reads.forEach((count,i)=>{
   const track=document.createElement('div')
   track.textContent='P'+i
   for(let pass=0;pass<count;pass++){
    const block=document.createElement('span')
    block.setAttribute('aria-label',t('Leitura ','Read ')+(pass+1))
    block.setAttribute('role','group')
    for(const [,offset] of r.kafka.offsets.filter(x=>x[0]===i)){
     const cell=document.createElement('b')
     cell.textContent=offset
     block.append(cell)
    }
    track.append(block)
   }
   tape.append(track)
  })
  const extra=recovery.events_read-r.silver.input
  const showWriters=()=>{
   const h=document.createElement('strong'),intro=document.createElement('p')
   h.textContent=t('Quem atualizou o fechamento?','Who updated the release?')
   intro.textContent=t('O arquivo current.json indica qual lote está visível. A e B leram o lote 0 e guardaram a etiqueta dessa versão, o ETag. Para publicar o lote 1, cada processo exigiu que a etiqueta ainda fosse a mesma.','The current.json file points to the visible batch. A and B read batch 0 and saved its version label, the ETag. Each writer asked S3 to release batch 1 only if that label was still current.')
   const log=document.createElement('div')
   log.className='portoProof'
   for(const name of ['A','B']){
    const line=document.createElement('span')
    line.textContent=name+' · If-Match → HTTP '+race.status[name]
    log.append(line)
   }
   area.append(h,intro,log)
   prompt(t('O que o processo que recebeu 412 deve fazer?','What should the writer that received 412 do?'),
    [t('Gravar sem condição','Write unconditionally'),t('Reler o ponteiro e comparar o lote','Read the pointer again and compare batches')],1,
    t('Isso pode sobrescrever uma publicação mais recente. O 412 indica que a condição da escrita deixou de valer.','That could overwrite a newer release. A 412 means the write condition no longer holds.'),
    t('Isso mesmo. O processo ','Correct. Writer ')+race.winner+t(' publicou o lote 1. A releitura confirmou o mesmo arquivo e o mesmo total. A segunda gravação é desnecessária.',' published batch 1. Reading it back confirmed the same file and total. A second write is unnecessary.'))
  }
  prompt(t('Além dos seis eventos originais, quantos foram lidos de novo?','How many events did Spark reread beyond the original six?'),
   [2,4,6].map(String),[2,4,6].indexOf(extra),
   t('Conte só os offsets dentro do tracejado. O outro arquivo já estava em processamento.','Count just the offsets inside the dashed outline. The other file was already being processed.'),
   t('Isso mesmo. O novo worker releu P','Correct. The new worker reread P')+recovery.partition+
    t('. O Spark leu ','. Spark read ')+recovery.events_read+
    t(' eventos ao todo, mas só seis posições entraram no cálculo. A tarefa silver do Airflow rodou uma vez.',' events in total, but only six positions entered the calculation. The Airflow silver task ran once.'),showWriters)
 }
 // The timeline is built from recorded observations, never a simulated service call.
 function inspect(sheet,r,money){
  const auth=r.mode==='identity',data=auth?r.kubernetes.access:r.airflow.cycles
  const reason=auth?[
   t('O grupo Financeiro tem permissão para abrir o ConfigMap batch pelo nome. O Kubernetes aceitou a identidade e autorizou a leitura.','Finance can get the ConfigMap named batch. Kubernetes accepted the identity and allowed this specific read.'),
   t('A conta é a mesma. Abrir um objeto pelo nome e listar todos os objetos são permissões diferentes. A regra permite apenas get em batch.','Same account, different operation. Reading one named object and listing the collection require separate permissions. The rule grants only get on batch.'),
   t('O servidor reconheceu o visitante. O grupo dele não está vinculado à regra de leitura.','The server recognized the visitor. The visitor’s group has no binding to the read rule.'),
   t('O token foi emitido para o painel. A API espera um token destinado a porto-k3s. Ela recusou a identidade antes de avaliar as permissões.','This token was issued for the dashboard. The API expects a token intended for porto-k3s. It rejected the identity before evaluating permissions.')
  ]:[
   t('Os arquivos de entrada contêm seis eventos. O consumo termina com quatro posições lidas em P0 e duas em P1. Os próximos offsets indicam onde retomar.','Six events arrived. The consumer read four positions in P0 and two in P1. The next offsets tell it where to resume.'),
   t('O Airflow executou a tarefa. Não havia novas mensagens. Os offsets ficaram no mesmo lugar e o consumidor preservou o arquivo de estado no S3.','Airflow ran the task. No new messages arrived. The offsets stayed put and the consumer kept the previous state file in S3.'),
   t('Em P1, B8 chegou com a versão 2 de ','In P1, B8 arrived at version 2 for ')+money(950)+t('. Depois reapareceu a versão 1 de ','. Then version 1 returned at ')+money(1200)+t('. A versão mais nova continua valendo. A7 permanece em ','. The higher version still wins. A7 stays at ')+money(1200)+'.'
  ]
  const rows=auth?[
   [t('Financeiro','Finance'),t('Abrir batch','Read batch'),data.reader_read],
   [t('Financeiro','Finance'),t('Listar a coleção','List collection'),data.reader_list],
   [t('Visitante','Visitor'),t('Abrir batch','Read batch'),data.visitor_read],
   [t('Token do painel','Dashboard token'),t('Abrir batch','Read batch'),data['other-app_read']]
  ]:data.map((row,i)=>[t('Ciclo ','Run ')+(i+1),row.events+t(' eventos',' events'),money(row.cents)])
  const headline=document.createElement('strong'),intro=document.createElement('p')
  headline.textContent=auth?t('Por que a mesma pessoa recebeu 200 e 403?','Why did one person get both 200 and 403?'):t('O segundo ciclo rodou?','Did the second run happen?')
  intro.textContent=auth?t('O extrato está no ConfigMap batch, um objeto do Kubernetes. Selecione uma requisição para ver o que a API decidiu.','The statement is in a Kubernetes object called the batch ConfigMap. Select a request to see how the API handled it.'):t('O Airflow inicia um ciclo assim que o anterior termina. Selecione uma linha para ver onde o consumidor retomou a leitura do Kafka.','Airflow schedules a run as soon as the previous one finishes. Select a row to see where the consumer resumed reading Kafka.')
  const log=document.createElement('div'),explanation=document.createElement('div')
  log.className='portoLedger'
  explanation.setAttribute('aria-live','polite')
  sheet.append(headline,intro,log,explanation)
  rows.forEach((row,i)=>{
   const btn=document.createElement('button')
   btn.type='button'
   for(const label of row){
    const cell=document.createElement('span')
    cell.textContent=label
    btn.append(cell)
   }
   btn.onclick=()=>{
    for(const item of log.children)item.setAttribute('aria-pressed',String(item===btn))
    const note=document.createElement('p')
    note.textContent=reason[i]
    explanation.replaceChildren()
    if(!auth){
     const offsets=document.createElement('div')
     offsets.className='portoProof'
     for(let p=0;p<2;p++){
      const cell=document.createElement('span')
      cell.textContent='P'+p+'  '+data[i].start[p]+' → '+data[i].next[p]
      offsets.append(cell)
     }
     explanation.append(offsets)
    }
    explanation.append(note)
   }
   log.append(btn)
  })
  log.children[1].click()
  const prompt=document.createElement('p'),actions=document.createElement('div'),feedback=document.createElement('div')
  actions.className='odChoices'
  feedback.setAttribute('role','status')
  prompt.textContent=auth?t('O painel recebeu 401. Qual é a primeira coisa a conferir?','The dashboard got a 401. What should you check first?'):t('Chegaram duas mensagens no último ciclo. Quantas viagens mudaram de valor?','Two messages arrived in the last run. How many rides changed in value?')
  sheet.append(prompt,actions,feedback)
  const choices=auth?[t('O destinatário do token','The token audience'),t('A permissão de listar','The list permission')]:[t('Nenhuma','None'),t('Uma','One'),t('Duas','Two')]
  choices.forEach((choice,i)=>{
   const b=document.createElement('button')
   b.type='button'
   b.textContent=choice
   b.onclick=()=>{
    for(const item of actions.children)item.setAttribute('aria-pressed',String(item===b))
    feedback.textContent=auth?(i===0?t('Isso mesmo. Confira a audiência do token. Mudar a Role não resolve um 401.','Correct. Check the token audience. Changing a Role cannot fix a 401.'):t('A permissão entra em jogo depois da autenticação. Compare o 401 do painel com o 403 do visitante.','Permissions come into play after authentication. Compare the dashboard’s 401 with the visitor’s 403.')):
     (i===data[2].updated?t('Isso mesmo. Só B8 mudou. O total caiu de ','Correct. Only B8 changed. The total fell from ')+money(data[0].cents)+t(' para ',' to ')+money(data[2].cents)+t('. O extrato original ainda cobra ','. The original statement still shows ')+money(1200)+t(' por B8. Mantenha o fechamento em espera até conferir a diferença.',' for B8. Hold the release until the difference is reconciled.'):t('Abra o terceiro ciclo. As duas mensagens se referem à mesma viagem. Compare as versões.','Open the third run. Both messages refer to the same ride. Compare their versions.'))
   }
   actions.append(b)
  })
 }
 function resumeLab(sheet,r,money){
  const proof=r.airflow.recovery
  const lab=document.createElement('div')
  lab.className='portoResume'
  sheet.append(lab)
  function add(parent,tag,text,style){
   const el=document.createElement(tag)
   if(text!==undefined)el.textContent=text
   if(style)el.className=style
   parent.append(el)
   return el
  }
  function decide(parent,question,options,answer,next){
   const group=add(parent,'fieldset')
   add(group,'legend',question)
   const buttons=add(group,'div',undefined,'odChoices')
   const feedback=add(group,'div')
   feedback.setAttribute('role','status')
   const outcome=add(parent,'div')
   options.forEach(([label,reason],i)=>{
    const b=add(buttons,'button',label)
    b.type='button'
    b.onclick=()=>{
     for(const item of buttons.children)item.setAttribute('aria-pressed',String(item===b))
     outcome.replaceChildren()
     feedback.textContent=reason
     if(i===answer)next(outcome)
    }
   })
  }
  add(lab,'strong',t('O arquivo foi salvo. E o Kafka?','The file was saved. What about Kafka?'))
  add(lab,'p',t('O terceiro ciclo parou depois de salvar a correção de B8 no S3. Cada número abaixo é o próximo offset a ler. Em qual partição os dois registros discordam?','The third run stopped after saving the B8 correction to S3. Each number below is the next offset to read. Which partition shows a gap?'))
  const table=add(lab,'table',undefined,'portoGap')
  const header=add(add(table,'thead'),'tr')
  for(const title of [t('Fonte','Source'),'P0','P1'])add(header,'th',title).scope='col'
  const body=add(table,'tbody')
  for(const [name,positions] of [['Kafka',proof.kafka_before],['S3',proof.checkpoint]]){
   const tr=add(body,'tr')
   add(tr,'th',name).scope='row'
   for(const pos of positions)add(tr,'td',pos)
  }
  decide(lab,t('Como você retomaria a tarefa?','How would you resume the task?'),[
   [t('Avançar P1 para 4 agora','Move P1 to 4 now'),t('Se o arquivo estiver errado, o grupo deixará duas mensagens para trás. Confira o conteúdo primeiro.','If the file is wrong, the group will skip two messages. Check the contents first.')],
   [t('Reconstruir o estado em memória','Rebuild the state in memory'),t('P1 ainda aponta para o offset 2. Para conferir se o arquivo já inclui as mensagens 2 e 3, a tarefa releu os oito eventos sem escrever no S3.','P1 still points to offset 2. To check that the file includes messages 2 and 3, the task replayed all eight events without writing to S3.')],
   [t('Descontar a correção de novo','Subtract the correction again'),t('O desconto de R$ 2,50 já está no arquivo. Se for aplicado de novo, a prévia cairá para R$ 19,00.','The file already includes the $2.50 adjustment. Subtracting it again would bring the preview down to $19.00.')]
  ],1,parent=>{
   add(parent,'p',t('O replay encontrou A7 por R$ 12,00 e B8 por R$ 9,50. Uma das cópias abaixo foi alterada em memória para testar a conferência.','The replay found A7 at $12.00 and B8 at $9.50. One of the copies below was changed in memory to test the check.'))
   const comparison=add(parent,'table',undefined,'portoCompare')
   const head=add(add(comparison,'thead'),'tr')
   for(const label of [t('Viagem','Ride'),t('Cópia 1','Copy 1'),t('Cópia 2','Copy 2')])add(head,'th',label).scope='col'
   const records=add(comparison,'tbody')
   for(const id of ['A7','B8','Total']){
    const row=add(records,'tr')
    add(row,'th',id).scope='row'
    for(const value of [proof.control,proof.actual])add(row,'td',money(id==='Total'?value.A7+value.B8:value[id]))
   }
   decide(parent,t('Qual cópia bate com o replay?','Which copy matches the replay?'),[
    [t('Cópia 1','Copy 1'),t('A7 ficou com R$ 1,00 a menos e B8 com R$ 1,00 a mais. O total esconde o erro.','A7 is $1.00 short and B8 is $1.00 too high. The total hides the error.')],
    [t('Cópia 2','Copy 2'),t('Isso mesmo. As viagens, versões e estados coincidem com o checkpoint real. Só faltava confirmar o offset 4 de P1 no Kafka.','Correct. Rides, versions and states match the real checkpoint. Only the Kafka commit for P1 was missing.')],
    [t('As duas','Both'),t('A soma é igual. Confira cada viagem antes de confirmar a leitura.','The sums match. Compare each ride before committing offsets.')]
   ],1,end=>{
    const summary=add(end,'div',undefined,'portoProof')
    add(summary,'span','Kafka · P1 '+proof.kafka_before[1]+' → '+proof.kafka_after[1])
    add(summary,'span',t('Escritas no retry · ','Retry writes · ')+proof.writes[1])
    add(end,'p',t('A prévia continua em ','The preview stays at ')+money(r.airflow.cycles[2].cents)+t('. O extrato ainda indica R$ 12,00 para B8. Mantenha o fechamento em espera até resolver a diferença.','. The statement still shows $12.00 for B8. Hold the release until the discrepancy is resolved.'))
   })
  })
 }
 function mount(article,key){
  const box=document.createElement('details')
  box.className='odCase portoLab'
  box.innerHTML='<summary>'+t('Giro · do Kafka à publicação','Giro · from Kafka to release')+'</summary><p>'+
    (key==='P09'?t('O Financeiro consegue ler o extrato, mas não consegue listar os arquivos. Comece por “Acesso ao extrato”.','Finance can read the statement but cannot list the files. Start with “Statement access”.'):
     key==='P07'?t('O valor do fechamento não mudou. Será que o agendador parou? Comece por “Três ciclos”.','The total stayed the same. Did the scheduler stop? Start with “Three runs”.'):
     t('Três viagens, seis eventos e uma falha no meio da gravação. O banco e a Giro chegaram ao mesmo total. Você liberaria o fechamento?','Three rides, six events and a failure halfway through a write. The bank and Giro agree on the total. Would you release the batch?'))+
    '</p><div class="odChoices portoMenu"><button data-porto-demo="example">'+t('Lote inicial','First batch')+'</button><button data-porto-demo="mismatch">'+t('Outro extrato','Another statement')+
    '</button><button data-porto-demo="incident">'+t('Queda de um worker','Worker failure')+
    '</button><button data-porto-demo="continuous">'+t('Três ciclos','Three runs')+
    '</button><button data-porto-demo="recovery">'+t('Retomar após a falha','Recover after failure')+
    '</button><button data-porto-demo="identity">'+t('Acesso ao extrato','Statement access')+
    '</button></div><p role="status"></p><div class="portoSheet"></div><p>'+
    t('Os relatórios gravados abrem no navegador. O kit Porto (cerca de 300 KiB) contém os scripts para Linux x86-64. O preparo completo requer outros 1,3 GB mais os pacotes Python. Use setup-data e data sem KVM. Veja “Com servidores” antes de instalar.','Recorded runs open in the browser. The Porto kit (about 300 KiB) contains scripts for x86-64 Linux. Full setup needs another 1.3 GB plus Python packages. Use setup-data and data without KVM. See “With servers” before installing.')+
    '</p><div class="odChoices"><button data-porto-download>'+t('Baixar kit Porto','Download Porto kit')+'</button><button data-porto-open>'+t('Abrir relatório JSON','Open JSON report')+'</button></div><input hidden type="file" accept=".json,application/json"><small>'+
    t('O arquivo é lido neste navegador e fica no seu aparelho.','Your browser reads the file on this device. Nothing is uploaded.')+'</small><div role="status"></div>'
  article.append(box)
  const [status,notice]=box.querySelectorAll('[role=status]'),sheet=box.querySelector('.portoSheet'),input=box.querySelector('input')
  const money=cents=>CaseFormat.money(cents/100,lang,2)
  function display(r){
   if(r.mode==='recovery')return resumeLab(sheet,r,money)
   if(['identity','continuous'].includes(r.mode))return inspect(sheet,r,money)
   const {kafka:k,silver:s,verify:v}=r,vm=r.mode==='kube'?r.kubernetes:v.kubernetes
   const steps=[]
   if(k){
    steps.push(['Kafka',t('Líder ','Leader ')+k.initial+' → '+k.replacement+' · ISR 3 → 2 → 3',
     t('O líder da partição 0 caiu depois do terceiro evento. Duas réplicas continuaram em dia, o mínimo exigido para confirmar a próxima gravação. A terceira voltou e alcançou as demais.','Partition 0 lost its leader after event three. Two replicas stayed in sync, enough to acknowledge the next write. The third rejoined and caught up.')],
     ['Airflow + S3',t('2 tentativas · 1 objeto reaproveitado','2 attempts · 1 object reused'),
     t('O primeiro arquivo já estava no SeaweedFS quando a tarefa falhou. Na segunda tentativa, a tarefa comparou o conteúdo antes de reaproveitá-lo. Só depois dos dois arquivos prontos confirmou os próximos offsets, 4 e 2.','The first file was already in SeaweedFS when the task failed. On retry, the task checked its contents before reusing it. Only after both files were ready did it commit offsets 4 and 2, the next positions to read.')],
     ['Spark',t('6 eventos → 5 versões → 2 cobranças','6 events → 5 versions → 2 charges'),
      r.mode==='incident'?t('Um worker caiu depois de ler o arquivo e antes de devolver as linhas. O supervisor iniciou outro worker. Veja abaixo como o Spark recuperou a tarefa perdida.','A worker failed after reading the file but before returning its rows. The supervisor started another worker. See how Spark recovered the lost task below.'):t('Cada um dos dois executores leu uma partição. B8 veio duas vezes na mesma versão. Em A7, a versão 2 chegou antes da 1. C9 foi cancelada. Agora compare o Parquet com o extrato.','Two executors read one partition each. B8 arrived twice at the same version. A7 version 2 arrived before version 1. C9 was voided. Now compare the Parquet file with the statement.')])
   }
   if(vm)steps.push(['Kubernetes',t('1 rejeição · 1 aprovação','1 rejection · 1 pass'),
    t('Dois Jobs no K3s leram o mesmo arquivo. O primeiro recebeu um hash incorreto e falhou. O segundo confirmou os bytes de ','Two K3s Jobs read the same file. The first received the wrong hash and failed. The second verified the bytes of ')+(k?'batch.parquet':'bank.csv')+
    t('. Isso prova que o arquivo chegou intacto. Ainda precisamos conferir as cobranças.','. That checks file integrity. We still need to check the charges.')])
   sheet.replaceChildren()
   const nav=document.createElement('div'),note=document.createElement('div')
   nav.className='portoSteps'
   note.setAttribute('aria-live','polite')
   sheet.append(nav,note)
   const buttons=steps.map(([title,heading,body])=>{
    const b=document.createElement('button')
    b.textContent=title
    nav.append(b)
    b.onclick=()=>{
     for(const other of nav.children)other.setAttribute('aria-pressed',String(other===b))
     const h=document.createElement('strong'),p=document.createElement('p')
     h.textContent=heading
     p.textContent=body
     const proof=document.createElement('div')
     proof.className='portoProof'
     const lines=title==='Kafka'?[0,1].map(i=>'P'+i+'  '+k.offsets.filter(x=>x[0]===i).map(x=>x[1]).join(' → ')):
      title==='Airflow + S3'?['p0.jsonl  ✓  →  '+t('falha','failure'),'p0.jsonl  ↺  +  p1.jsonl  ✓']:
      title==='Spark'?['A7  v2 → v1','B8  v1 = v1','C9  v1 → VOID']:
      ['test-bad  ×   FILE_REJECTED','test-good ✓   FILE_VERIFIED']
     for(const line of lines){
      const item=document.createElement('span')
      item.textContent=line
      proof.append(item)
     }
     note.replaceChildren(h,proof,p)
     if(title==='Kubernetes'){
      const details=document.createElement('details'),summary=document.createElement('summary'),digest=document.createElement('code')
      summary.textContent=t('Conferir SHA-256','Check SHA-256')
      digest.textContent=vm.sha256
      details.append(summary,digest)
      note.append(details)
     }
    }
    return b
   })
   const start=r.mode==='incident'?2:{P05:0,P06:2,P07:1,P10:3,P11:0,P12:2}[key]
   buttons[Math.min(start,buttons.length-1)].click()
   if(!k)return
   if(r.mode==='incident')return investigate(sheet,r)
   const decision=document.createElement('div')
   decision.innerHTML='<table><caption>'+t('Conferência por viagem','Reconciliation by ride')+'</caption><thead><tr><th scope="col">'+t('Viagem','Ride')+'</th><th scope="col">Spark</th><th scope="col">'+t('Banco','Bank')+'</th></tr></thead><tbody>'+
    s.rows.map(([id,cents],i)=>'<tr><th scope="row">'+id+'</th><td>'+money(cents)+'</td><td>'+money(v.rows[i][1])+'</td></tr>').join('')+
    '<tr><th scope="row">Total</th><td>'+money(s.rows[0][1]+s.rows[1][1])+'</td><td>'+money(v.statement)+'</td></tr></tbody></table><p>'+t('Qual lote o Financeiro deve ver?','Which batch should Finance see?')+'</p><div class="odChoices"><button>'+t('Publicar novo lote','Publish new batch')+'</button><button>'+t('Manter lote anterior','Keep previous batch')+'</button></div><div role="status"></div>'
   sheet.append(decision)
   decision.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
    const ok=(i===0)===v.matches
    decision.lastElementChild.textContent=(ok?t('Isso mesmo. ','Correct. '):t('Confira A7 e B8. ','Check A7 and B8 again. '))+
     (v.matches?t('As duas cobranças batem. O novo lote fica visível com ','Both charges match. The new batch goes live at '):
     t('O extrato traz R$ 1,00 a mais em A7 e R$ 1,00 a menos em B8. A diferença desaparece na soma. O lote anterior continua visível com ','The statement shows $1.00 extra for A7 and $1.00 less for B8. The differences cancel out in the total. The previous batch stays live at '))+money(r.release.visible)+'.'
   })
  }
  let seq=0
  async function open(file,name){
   const ticket=++seq
   status.textContent=notice.textContent=''
   box.querySelectorAll('[data-porto-demo]').forEach(b=>b.setAttribute('aria-pressed',String(!file&&name===b.dataset.portoDemo)))
   sheet.replaceChildren()
   try{
    if(file&&file.size>65536)throw Error()
    const raw=file?await file.text():await (await fetch(root+name+'.json')).text()
    if(seq!==ticket||!box.isConnected)return
    const report=review(JSON.parse(raw))
    display(report)
    status.textContent=(file?t('Seu relatório local','Your local report'):t('Exemplo gravado','Recorded example'))+' · '+({recovery:t('retomada','recovery'),identity:t('acesso ao extrato','statement access'),continuous:t('três ciclos','three runs'),incident:t('queda de um worker','worker failure'),all:t('fluxo completo','full run'),mismatch:t('segundo extrato','second statement'),kube:'Kubernetes',data:t('sem a VM','without the VM')})[report.mode]
   }catch{
    if(seq===ticket)(file?notice:status).textContent=file?t('Relatório incompatível. Abra o JSON gerado pelo kit Porto, até 64 KiB.','Incompatible report. Open a Porto JSON file up to 64 KiB.'):t('Não foi possível abrir o exemplo. Tente novamente.','Could not load the example. Try again.')
   }
  }
  box.querySelectorAll('[data-porto-demo]').forEach(b=>b.onclick=()=>open(null,b.dataset.portoDemo))
  input.onchange=()=>{if(input.files[0])open(input.files[0]);input.value=''}
  box.querySelector('[data-porto-open]').onclick=()=>input.click()
  const download=box.querySelector('[data-porto-download]')
  download.onclick=async()=>{
   download.disabled=true
   notice.textContent=''
   try{await kit(t('PT','EN'))}catch{notice.textContent=t('Falha ao baixar o kit. Tente novamente.','Could not download the kit. Try again.')}
   finally{download.disabled=false}
  }
 }
 return {mount}
})()
