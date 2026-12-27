const ProcessUI=(()=>{
 const E=ProcessEngine,units=syllabus.processing.units,states=new Map()
 const {clock,events}=E
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const stats=rows=>`<div class="igNumbers" aria-live="polite">${rows.map(([label,v])=>`<div>${label}<b>${v}</b></div>`).join('')}</div>`
 const group=html=>`<div class="igControls">${html}</div>`
 const button=(act,name,off=false,selected=null)=>`<button type="button" data-proc="${act}" ${off?'disabled':''} ${selected==null?'':`aria-pressed="${selected}"`}>${name}</button>`
 const pick=(s,k,name,values,format=x=>x)=>group(`<strong>${name}</strong>`+values.map(v=>button(k+'-'+v,format(v),false,s[k]===v)).join(''))
 const num=x=>x.toLocaleString(lang?'en-US':'pt-BR',{maximumFractionDigits:2})
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=ProcessLessons.make(lang)[n]
  const i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{
   live:{rows:[]},volume:100,profiles:{},speed:0,slots:i===1?2:4,long:0,split:0,overhead:0,
   store:0,stores:i===2?256:2,capacity:32,hot:800,minute:5,pos:i===2?8:0,arrival:0,size:3,
   delay:key==='P06'&&get('proc-choice')==='15'?15:i===3?15:5,water:E.advance(E.fresh(i===3?15:5),i===1?5:i===3?8:0)
  })
  return {workshop:ProcessUI,key,n,i,item,list,id,source:get('draft-'+id,item.code),state:states.get(id)}
 }
 const read=(get,k)=>{try{return JSON.parse(get('proc-'+k))}catch{return null}}
 function checkpoint(get,delay){
  const s=read(get,'state-'+delay)
  if(!s||![5,8].includes(s.pos))return E.fresh(delay)
  const expected=E.advance(E.fresh(delay),s.pos)
  if(s.flushed)E.flush(expected)
  return JSON.stringify(expected)===JSON.stringify(s)?s:E.fresh(delay)
 }
 const runs=get=>[5,15].map(delay=>checkpoint(get,delay))
 const ready=get=>runs(get).every(s=>s.flushed)
 function files(get){
  const input=ready(get)?runs(get):[E.complete(5),E.complete(15)]
  return {'events.jsonl':Delivery.files['events.jsonl'],'orders.csv':Delivery.files['orders.csv'],'windows.json':JSON.stringify(input.flatMap(E.summary),null,2)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,item,list}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const previous=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P05')}">← ${n?t('Anterior','Previous'):'P05'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('07.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.delivery.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse processingCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${processArt}<div class="sideTitle">${t('Processamento na Farol','Processing at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-processing">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'06.06':'P06')}">${n===6?t('Rever janelas','Review windows'):t('Ir ao projeto','Go to project')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1>
   <div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${skillGuide(key,item.kind)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   <div class="travel">${previous+next}</div>
   <details class="deeper"><summary>${t('O que roda de verdade?','What actually runs?')}</summary>
    <p>${t('Python, DuckDB e os testes com Web Workers rodam no seu navegador. Na primeira execução, aguarde o carregamento do motor. O editor usa uma cópia nova dos arquivos por tentativa. Para sair do editor, pressione Esc e depois Tab.','Python, DuckDB and Web Workers run in your browser. Allow time for the first engine load. The editor starts each run with fresh files. To leave it, press Esc then Tab.')}</p>
    <p>${t('O agendamento, os custos de rede e as janelas usam modelos pequenos. A sequência vem do arquivo da Farol. O horário de chegada faz o papel do relógio da plataforma. Para rever as bases, consulte','Scheduling, network costs and windows use small models. Farol’s file supplies the input sequence. Arrival time acts as the platform clock. For background, see')} ${relatedUnit('P02')} · ${relatedUnit('P03')} · ${relatedUnit('05.04')}.</p>
   </details><div class="saved">${saved?t('Rascunhos e checkpoints salvos neste navegador.','Drafts and checkpoints saved in this browser.'):t('Dados temporários nesta aba.','Temporary data in this tab.')}</div></article></div>`
 }
 function profileResult(get){
  const result=read(get,'profile')
  if(result?.workers!==2||result.parts?.length!==2)return null
  return result.parts.every((p,i)=>p.part===i&&p.rows===4&&p.count===4&&[0,1].every(j=>
   p.windows?.[j]===events.filter(e=>e.part===i&&Math.floor(e.when/10)===j).length))?result:null
 }
 function profile(s,get,project){
  const result=project?profileResult(get):s.profiles[s.volume]
  const buttons=group([1,2].filter(x=>!project||x===2).map(x=>button('run-'+x,'▶ '+x+' worker'+(x===1?'':'s'),s.busy)).join(''))
  const head=(project?'':pick(s,'volume',t('Repetições','Repetitions'),[100,25000,200000],num))+buttons
  if(s.busy||s.error||!result)return head+`<p role="status">${s.busy?t('Medindo…','Measuring…'):s.error?t('Não foi possível iniciar os workers. Tente outra vez.','Could not start workers. Try again.'):t('O cronômetro começa ao iniciar as tarefas.','The timer starts when you launch the tasks.')}</p>`
  const all=project?[result]:Object.values(result)
  const parts=all.flatMap(r=>r.parts.map(p=>[r.workers+' · '+(p.part?'B':'A'),p.rows,...(project?p.windows:[p.count,num(p.amount/100)]),num(p.ms)+' ms']))
  const sum=(r,key)=>r.parts.reduce((n,p)=>n+p[key],0)
  const totals=all.map(r=>`<div class="igReceipt"><span>${r.workers} × worker · ${project?[0,1].map(j=>r.parts.reduce((n,p)=>n+p.windows[j],0)).join(' + ')+' = '+sum(r,'count'):CaseFormat.money(sum(r,'amount')/100,lang)}</span><b>${num(r.elapsed)} ms</b></div>`).join('')
  return head+totals+table([t('Teste · tarefa','Run · task'),t('Linhas','Rows'),...(project?['10:00','10:10']:[t('Válidas','Valid'),CaseFormat.currency(lang)]),t('Cálculo','Compute')],parts)+`<p>${t('Um tempo de 0 ms indica que o relógio não distinguiu o início do fim. Repita antes de tirar conclusões.','0 ms means the timer could not distinguish start from finish. Repeat before drawing conclusions.')}</p>`
 }
 function schedule(s){
  const {lanes,total,idle}=E.schedule(s.slots,s.long,s.split,s.overhead)
  return pick(s,'slots',t('Vagas','Slots'),[1,2,4])+pick(s,'long',t('Fila','Queue'),[0,1],v=>v?t('Longa primeiro','Longest first'):t('Original','Original'))+
   pick(s,'split',t('Tarefa longa','Long task'),[0,1],v=>v?'2 × 7 s':'1 × 14 s')+pick(s,'overhead',t('Início por tarefa','Startup per task'),[0,1,2],v=>v+' s')+
   `<div class="procGantt"><div><b>s</b><div class="procAxis"><span>0</span><span>${num(total/2)}</span><span>${total}</span></div></div>
   ${lanes.map((l,j)=>`<div><b>${j+1}</b><div class="procLane">${l.tasks.map(a=>`<span aria-label="T${a.id} · ${a.start}–${a.start+a.time+s.overhead} s" title="T${a.id} · ${a.start}–${a.start+a.time+s.overhead} s" style="width:${100*(a.time+s.overhead)/total}%;--setup:${100*s.overhead/(a.time+s.overhead)}%">${a.time}</span>`).join('')}</div></div>`).join('')}</div>`+
   stats([[t('Duração','Elapsed'),total+' s'],[t('Trabalho','Work'),'20 s'],[t('Ociosidade total','Total idle'),idle+' s']])+`<p>${t('Cada linha é uma vaga. O número na barra indica segundos de trabalho. O trecho claro é o custo de início. A parte tracejada soma tempo ocioso.','One row per slot. Bar labels show seconds of work. Light segments show startup. Hatched space counts as idle.')}</p>`
 }
 function network(s){
  const n=E.join(s.stores,s.capacity)
  const limit=s.capacity*1024
  const show=x=>x<=limit?t('Cabe','Fits'):t('Faltam ','Short by ')+num(x-limit)+' B'
  return pick(s,'stores',t('Lojas','Stores'),[2,10,256,257,600])+pick(s,'capacity',t('Memória por worker','Memory per worker'),[16,32,64],v=>v+' KiB')+
   table([t('Plano','Plan'),t('Rede','Network'),t('Pico por worker','Peak per worker'),t('Memória','Memory')],[['Shuffle',num(n.shuffle)+' B',num(Math.ceil(s.stores/2)*128)+' B',show(Math.ceil(s.stores/2)*128)],['Broadcast',num(n.broadcast)+' B',num(n.needed)+' B',show(n.needed)]])+
   `<p>${t('No shuffle, dividimos as lojas igualmente e arredondamos a partição maior para cima. A memória estimada cobre apenas o cadastro.','For shuffle, split the stores evenly and round up the larger partition. Memory estimates cover only the directory.')}</p>`
 }
 const track=pos=>`<div class="igTrack">${events.map(e=>`<span class="${e.line<=pos?'filled':''}" ${e.line===pos?'aria-current="step"':''}>${e.line}</span>`).join('')}</div>`
 const actions=(pos,water=false,done=false)=>group(button('step',t('Próxima linha','Next row'),pos===8)+button('end',t('Ler até o fim','Read to end'),pos===8)+(water?button('flush',t('Encerrar arquivo','Flush file'),pos!==8||done):'')+button('reset',t('Recomeçar','Restart')))
 function flow(s){
  const list=events.slice(0,s.pos),e=list.at(-1)
  const bins=[0,10,20].map(start=>list.filter(x=>10*Math.floor((s.arrival?x.seen:x.when)/10)===start))
  return pick(s,'arrival',t('Agrupar por','Group by'),[0,1],v=>v?t('Chegada','Arrival'):t('Evento','Event'))+track(s.pos)+actions(s.pos)+
   `<p role="status">${e?`#${e.line} · ${e.id} ${e.op} · ${t('evento','event')} ${clock(e.when)} · ${t('chegada','arrival')} ${clock(e.seen)}`:t('Avance para ler a primeira mensagem.','Step forward to read the first message.')}</p>
   <div class="procBins">${bins.map((bin,i)=>`<div><strong>${clock(i*10)} <b>${bin.length}</b></strong>${bin.map(x=>`<span class="${x===e?'new':''}">#${x.line} · ${x.id}</span>`).join('')}</div>`).join('')}</div>
   <p>${t('Cada coluna inclui o minuto indicado e vai até o início da próxima janela, sem incluí-lo. O número após # é a posição no arquivo.','Each column includes its start time and excludes the next window’s start. The number after # is the file position.')}</p>`
 }
 function cadence(s){
  const rows=[]
  for(let i=0;i<events.length;i+=s.size){
   const group=events.slice(i,i+s.size),last=group.at(-1)
   rows.push([group.map(e=>e.line).join(', '),clock(last.seen),last.seen-group[0].seen])
  }
  return pick(s,'size',t('Mensagens por grupo','Messages per group'),[1,2,3,4,8])+stats([[t('Publicações','Publications'),rows.length],[t('Maior espera','Longest wait'),Math.max(...rows.map(x=>x[2]))+' min'],[t('Mensagens','Messages'),8]])+table([t('Posições','Positions'),t('Publicação','Published'),t('Espera máx. (min)','Max wait (min)')],rows)
 }
 function windowTable(s){
  if(!s.pos)return `<p>${t('Ainda não há mensagens.','No messages yet.')}</p>`
  const last=s.log.at(-1)
  return `<p role="status">#${last.line} · ${clock(last.seen)} · ${last.id} ${last.op} · ${t('evento','event')} ${clock(last.when)} · ${last.late?t('correção','correction'):t('entrada normal','on time')}</p>`+
   stats([[t('Maior evento','Max event'),clock(s.high)],['Watermark',clock(s.watermark)],[t('Abertas','Open'),Object.keys(s.open).length]])+
   table([t('Janela','Window'),t('Inicial¹','Initial¹'),t('Ajustes','Corrections'),t('Atual','Current'),t('Fechamento','Closed')],E.summary(s).map(x=>[clock(x.start),x.initial,x.corrections,x.final_count,x.closed_at==null?t('Aberta','Open'):clock(x.closed_at)+(x.forced?t(' · manual',' · forced'):'')]))+
   `<p>¹ ${t('Enquanto aberta, a contagem inicial é provisória. Posições para correção','While open, the initial count is provisional. Positions requiring correction')} · ${s.late.join(', ')||'—'}</p>
   <details class="procHistory"><summary>${t('Conferir linha por linha','Check row by row')}</summary>${table(['#',t('Chegada','Arrival'),t('Evento','Event'),t('Janela','Window'),'Watermark',t('Destino','Destination')],s.log.map(e=>[e.line,clock(e.seen),clock(e.when),clock(e.start),clock(e.watermark),e.late?t('Correção','Correction'):t('Janela','Window')]))}</details>`
 }
 function compare(get){
  const cases=runs(get)
  return `<h3>${t('O custo de esperar','The cost of waiting')}</h3>`+table([t('Tolerância','Delay'),t('Lidas','Read'),t('Ajustes','Corrections'),t('Espera¹','Wait¹'),t('Estado²','State²')],cases.map(s=>[s.delay+' min',s.pos+'/8',s.late.length,s.closed[0]?s.closed[0].at-10+' min'+(s.closed[0].forced?' *':''):'—',s.minutes]))+
   `<p>${t('¹ Da hora final da primeira janela (10h10) até o fechamento. * indica fechamento manual. ² Soma dos minutos em aberto por janela, até a última linha lida.','¹ From the first window’s end (10:10) to closure. * means forced closure. ² Sum of open minutes across windows, through the last row read.')}</p>`
 }
 function water(s,get,recover){
  const w=recover?checkpoint(get,s.delay):s.water
  const controls=recover?group(button('save',t('Salvar após o DELETE','Save after DELETE'),w.pos!==0)+button('resume',t('Retomar na linha 6','Resume at row 6'),w.pos!==5)+button('flush',t('Encerrar arquivo','Flush file'),w.pos!==8||w.flushed)+button('reset',t('Reiniciar esta política','Reset this policy'))):actions(w.pos,true,w.flushed)
  return pick(s,'delay',t('Tolerância','Delay'),[5,15],v=>v+' min')+track(w.pos)+controls+windowTable(w)+(recover?compare(get):'')
 }
 const audited=get=>ready(get)&&!!get('proc-audit')&&get('proc-audit')===get('draft-P06-2')
 function provisional(s){
  const known=events.filter(e=>e.seen<=s.minute)
  const bins=[0,10].map(start=>known.filter(e=>10*Math.floor(e.when/10)===start))
  return pick(s,'minute',t('Painel provisório às','Provisional dashboard at'),[5,10,15,20,25,30],clock)+
   stats([['10:00 – 10:10',bins[0].length],['10:10 – 10:20',bins[1].length],[t('Recebidas','Received'),known.length+' / 8']])+
   `<p>${t('Cada atualização inclui as mensagens recebidas até esse instante. O agrupamento usa a hora do evento.','Each refresh includes messages received by that time. Grouping uses event time.')}<br>${known.map(x=>'#'+x.line+' '+x.id).join(' · ')}</p>`
 }
 function delivery(get,s){
  const status=[
   [!!profileResult(get),t('Duas tarefas medidas','Both tasks measured')],
   ...runs(get).map(w=>[w.flushed,w.delay+' min · '+t('oito posições conferidas e arquivo encerrado','eight positions checked and file closed')]),
   [audited(get),t('SQL conferido com suas execuções','SQL checked against your runs')],
   [!!get('proc-decision'+lang).trim(),t('Decisão anotada para revisão','Decision recorded for review')]
  ]
  const done=status.every(x=>x[0])
  return provisional(s)+compare(get)+`<ul class="procChecklist">${status.map(([ok,x])=>`<li>${ok?'✓':'○'} ${x}</li>`).join('')}</ul>
   <p role="status">${done?t('Evidências reunidas. Revise a justificativa com um colega.','Evidence collected. Ask a peer to review your reasoning.'):t('Conclua as etapas acima para liberar os arquivos do projeto.','Complete the steps above to unlock the project files.')}</p>`+
   group(['events.jsonl','windows.json','profile.json','audit.sql','stream.py','decision.md'].map(name=>button('file-'+name,name+' ↓',!done)).join(''))
 }
 function panel(d,get){
  const s=d.state
  switch(d.item.panel){
   case 'workers':return profile(s,get,d.key==='P06')
   case 'time':{
    const times=[s.speed===1?17.5:35,s.speed===2?22.5:45,20]
    return pick(s,'speed',t('Cenário','Scenario'),[0,1,2],v=>['Original','CPU × 2',t('Leitura × 2','Read × 2')][v])+
     `<div class="procTime">${times.map((v,i)=>`<span style="width:${v}%">${num(v)}</span>`).join('')}</div>`+
     stats([['CPU',num(times[0])+' s'],[t('Leitura','Read'),num(times[1])+' s'],[t('Escrita','Write'),'20 s']])+`<div class="igReceipt">Total <b>${num(times.reduce((a,b)=>a+b))} s</b></div>`
   }
   case 'schedule':return schedule(s)
   case 'routing':{
    const rows=farolData.orders.map((x,i)=>({...x,from:i%2})).filter(x=>x.canceled==='0'&&x.store_id===(s.store?'7':'007'))
    return pick(s,'store',t('Loja','Store'),[0,1],v=>v?'7 · B':'007 · A')+table([t('Pedido','Order'),t('Origem','Source'),t('Destino','Target'),t('Tráfego','Traffic')],rows.map(x=>[x.order_id,'AB'[x.from],'AB'[s.store],x.from===s.store?t('Local','Local'):'→ 64 B']))+
    `<div class="igReceipt">${t('Pedidos movidos nesta loja','Orders moved for this store')}<b>${rows.filter(x=>x.from!==s.store).length} / ${rows.length}</b></div>`
   }
   case 'network':return network(s)
   case 'skew':{
    const {sizes,median,ratio}=E.skew(s.hot)
    return `<label>${t('Compras da primeira loja','First store purchases')} <b>${s.hot}</b><input type="range" min="200" max="960" step="40" value="${s.hot}" id="procHot"></label>
     <div class="procBars">${sizes.map((x,i)=>`<div><b>P${i}</b><span style="width:${x/10}%"></span>${x}</div>`).join('')}</div>`+
     stats([[t('Mediana','Median'),median],[t('Maior ÷ mediana','Max ÷ median'),num(ratio)+'×'],['Total',1000]])
   }
   case 'flow':return flow(s)
   case 'cadence':return cadence(s)
   case 'water':return water(s,get,false)
   case 'recovery':return water(s,get,true)
   case 'audit':return ready(get)?compare(get)+`<p>${audited(get)?t('✓ Conferido com as duas execuções.','✓ Verified against both runs.'):t('A consulta usa seus dois fechamentos.','The query uses your two completed runs.')}</p>`:`<p>${t('Dados de referência. Para validar o projeto, encerre as duas políticas em Incidente e execute a consulta de novo.','Reference data. To verify the project, close both policies in Incident and rerun the query.')}</p>`
   case 'delivery':return delivery(get,s)
  }
 }
 function download(name,get){
  const content={...files(get),'profile.json':JSON.stringify({workers:read(get,'profile'),runs:runs(get)},null,2),
   'stream.py':ProcessLessons.stream,'decision.md':'# '+unitText(units[6])[0]+'\n\n'+get('proc-decision'+lang),
   'audit.sql':ProcessLessons.auditSetup+'\n'+get('draft-P06-2')}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content[name]],{type:'text/plain;charset=utf-8'}))
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.processingCourse .igPanel'),s=d.state
  if(!host)return
  const recover=d.item.panel==='recovery'
  if(recover)set('proc-choice',String(s.delay))
  const redraw=act=>{refresh();host.querySelector(`[data-proc="${act}"]:not(:disabled)`)?.focus({preventScroll:true})}
  host.oninput=e=>{
   if(e.target.id!=='procHot')return
   s.hot=+e.target.value
   const preview=document.createElement('div')
   preview.innerHTML=panel(d,get)
   for(const key of ['label b','.procBars','.igNumbers'])host.querySelector(key).innerHTML=preview.querySelector(key).innerHTML
  }
  host.onclick=async e=>{
   const act=e.target.closest('[data-proc]')?.dataset.proc
   if(!act)return
   const [op,key]=act.split('-'),val=+key
   if(op==='file')return download(key,get)
   if(op==='run'){
    if(s.busy)return
    const project=d.key==='P06',volume=s.volume
    d.request=new AbortController()
    const {signal}=d.request
    s.busy=true;s.error=false;refresh()
    try{
     const r=await E.profile({volume,workers:val,project},signal)
     if(signal.aborted)return
     if(project)set('proc-profile',JSON.stringify(r))
     else{ s.profiles[volume]??={};s.profiles[volume][val]=r }
    }catch{s.error=!signal.aborted}
    finally{s.busy=false;d.request=null;redraw(act)}
    return
   }
   if(op==='delay'){
    s.delay=val
    if(recover)set('proc-choice',String(val))
    else{s.water=E.advance(E.fresh(val),s.water.pos)}
   }else if(recover){
    const w=checkpoint(get,s.delay)
    const updated=op==='reset'?E.fresh(s.delay):op==='flush'?E.flush(w):E.advance(w,op==='save'?5:8)
    set('proc-state-'+s.delay,JSON.stringify(updated));set('proc-audit','')
   }else if(d.item.panel==='water'){
    if(op==='reset')s.water=E.fresh(s.delay)
    else if(op==='flush')E.flush(s.water)
    else E.advance(s.water,op==='step'?s.water.pos+1:8)
   }else if(['reset','step','end'].includes(op))s.pos=op==='reset'?0:op==='end'?8:s.pos+1
   else s[op]=val
   redraw(act)
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('A fila de processamento','The processing queue')}</h2><p>${t('Distribua tarefas entre as vagas disponíveis e decida quando corrigir um painel que já foi publicado.','Assign tasks to available slots and decide when to correct a published dashboard.')}</p><div class="sqLabs">${['06.01','06.02','06.06','P06'].map((k,i)=>`<a href="${courseLink(k)}">${[t('Medir tempos','Measure times'),t('Organizar a fila','Schedule tasks'),t('Testar atrasos','Test late arrivals'),t('Revisar o painel','Revise the dashboard')][i]} →</a>`).join('')}</div></section>`
 }
 return {data,page,panel,files,mount,hub,ready}
})()
