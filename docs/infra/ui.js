const CloudUI=(()=>{
 const units=syllabus.infra.units,states=new Map()
 const table=(columns,rows)=>SqlCourse.table({columns,rows})
 const group=x=>`<div class="igControls">${x}</div>`
 const b=(key,text,off=false,selected=null)=>`<button type="button" data-cloud="${key}" ${off?'disabled':''} ${selected===null?'':`aria-pressed="${selected}"`}>${text}</button>`
 const pick=(s,key,names)=>group(names.map((name,i)=>b(key+'-'+i,name,false,i===s[key])).join(''))
 const note=text=>`<div class="clNote" role="status">${text}</div>`

 const C=CloudLab
 function data(key,get){
  const n=units.findIndex(u=>u.id===key),list=CloudLessons.make(lang)[n],i=[0,1,2,3][+get(key)]??0,item=list[i],id=key+'-'+i
  if(!states.has(id))states.set(id,{live:{rows:[]},path:[],shift:0,answer:-1,route:0,grant:0,probe:false,rate:1,run:0,unit:0,fail:0,order:0,cache:0,
    claim0:-1,claim1:-1,claim2:-1,layout:item.panel==='payback'?2:0,days:0,reads:1,warm:0,history:[],hot:[],start:item.panel==='billing'?1:0,queue:0,limit:0,bill:1,idle:0,allocation:-1,budget:1,threshold:1,owner:-1,proof:-1,pending:-1,case:0,margin:0})
  return {key,n,i,list,item,id,workshop:CloudUI,state:states.get(id),source:get('draft-'+id,item.code)}
 }
 function page(d,crumbs,desk,saved){
  const {key,n,i,list,item}=d
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
  const tabs=list.map((x,j)=>`<button data-ig-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
  const prev=i?`<button data-ig-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P09')}">← ${n?t('Anterior','Previous'):'P09'}</a>`
  const next=i<3?`<button class="action" data-ig-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):courseLink('11.01')}">${n<6?unitText(units[n+1])[0]:unitText(syllabus.arch.units[0])[0]} →</a>`
  return crumbs+`<div class="study farol ingestCourse clCourse" data-ingest="${key}" style="--tone:var(--tone1)">
   <aside>${craneArt}<div class="sideTitle">${t('Custos na Farol','Costs at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-infra">${t('Ver no mapa','Show on map')} ↗</a></aside>
   <article><div class="kicker"><span>${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</span><a class="igBenchLink" href="${courseLink(n===6?'10.05':'P10')}">${n===6?t('Rever os prazos','Review deadlines'):t('Ir ao projeto','Go to project')} ↗</a></div>
   <h1 tabindex="-1">${unitText(units[n])[0]}</h1><div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson steps')}">${tabs}</div>
   ${guide(d)}<section class="activity"><h2>${item.title}</h2><p>${item.body}</p>${desk(d)}</section>
   ${key==='10.04'?`<details class="deeper"><summary>${t('Quer medir arquivos reais no seu computador?','Want to measure real files on your computer?')}</summary><p>${t('Extraia o kit e rode os dois comandos na pasta extraída com Python 3.9 ou posterior. Veja quantos arquivos o programa abre para um dia e para doze. As três organizações contêm as mesmas 14.400 linhas.','Unzip the kit and run both commands in that folder with Python 3.9 or later. Compare the number of files opened for one day and twelve days. Each layout holds the same 14,400 rows.')}</p><pre>python3 files_lab.py --days 1
python3 files_lab.py --days 12</pre><p>${t('A coluna application_bytes mostra os bytes recebidos pelo programa. O sistema operacional pode servi-los do cache. Os tempos dependem da sua máquina.','The application_bytes column counts bytes received by the program. Your operating system may serve them from cache. Times depend on your machine.')}</p><a class="clKit" download href="infra/${lang?'en/':''}P10.zip">P10.zip ↓</a></details>`:''}
   <div class="travel">${prev+next}</div>
   <details class="deeper"><summary>${t('Como repetir o laboratório fora do portal?','How do I run this outside the portal?')}</summary>
    <p>${t('As medições e tarifas são fictícias. O navegador executa o código localmente. A rede, a cobrança e o cache são simulações. Nenhum recurso é criado na nuvem.','Measurements and prices are fictional. The browser runs code locally. Network, billing and cache behavior are simulated. No cloud resources are created.')}</p>
    <a class="clKit" download href="infra/${lang?'en/':''}P10.zip">${t('Baixar dados, consultas e verificador','Get data, queries and verifier')} · P10.zip ↓</a>
    <p>${t('Para aprofundar','Further reading')} · <a href="https://www.finops.org/framework/capabilities/allocation/">FinOps · Allocation</a> · <a href="https://www.finops.org/framework/capabilities/unit-economics/">Unit economics</a> · <a href="https://docs.aws.amazon.com/vpc/latest/privatelink/privatelink-access-aws-services.html">AWS · PrivateLink</a></p>
   </details><div class="saved">${saved?t('Rascunhos e decisões salvos neste navegador.','Drafts and decisions saved in this browser.'):t('Rascunhos temporários nesta aba.','Temporary drafts in this tab.')}</div></article></div>`
 }
 function guide(d){
  return `<details class="skillGuide"><summary>${t('Antes de começar · sem conta de nuvem','Before you start · no cloud account needed')}</summary><p>${t('A Farol é uma rede de lojas fictícia. Você pode resolver o projeto pelos controles visuais. As tarifas são inventadas e todos os valores estão em reais. Para rever processamento e acesso, consulte','Farol is a fictional retail chain. You can complete the project with visual controls. Prices are fictional and expressed in US dollars. For processing and access, review')} ${relatedUnit('P06')} · ${relatedUnit('P09')}.</p><p>${t('Os exercícios com código são opcionais. Se precisar, comece por','The coding exercises are optional. For a refresher, see')} ${relatedUnit('02.01')} · ${relatedUnit('03.01')}.</p></details>`
 }
 const num=(x,n=0)=>x.toLocaleString(lang?'en-US':'pt-BR',{minimumFractionDigits:n,maximumFractionDigits:n})
 const cash=(x,n=2)=>CaseFormat.money(x,lang,n)
 const sel=(s,k,label,options)=>`<div class="clSel"><b>${label}</b>${pick(s,k,options)}</div>`
 const tile=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`
 const stats=(...arr)=>`<div class="clStats">${arr.map(v=>tile(...v)).join('')}</div>`
 const yn=()=>[t('Não','No'),t('Sim','Yes')]
 const scenario=i=>CloudLab.scenarios[i]
 const status=(valid,good,bad)=>note(valid?'✓ '+good:bad)
 const point=()=>[t('Resolver o nome','Resolve name'),t('Alcançar o endpoint','Reach endpoint'),t('Autorizar leitura','Authorize read'),t('Receber o arquivo','Receive file')]
 const layouts=()=>[t('120 misturados','120 mixed'),t('12 misturados','12 mixed'),t('Um por dia','One per day')]
 const setupName=()=>t('Configuração','Setup')
 function route(s){
  const nodes=point(),end=s.shift
  return `<div class="clRoute">${nodes.map((x,i)=>`<div class="${i<end?'done':i===end?'stop':''}"><span>${i<end?'✓':i===end?'×':i+1}</span>${x}</div>`).join('')}</div>`
 }
 function network(k,s){
  if(k==='path'){
   const labels=point(),ok=s.path.every((x,i)=>x===i)
   return `<div class="clHead"><b>svc_cost → runs.csv</b>${b('clear',t('Recomeçar','Start over'))}</div>`+
    `<div class="clRoute">${[0,1,2,3].map(i=>`<div class="${s.path[i]==null?'':s.path[i]===i?'done':'stop'}"><span>${i+1}</span>${labels[s.path[i]]||'…'}</div>`).join('')}</div>`+
    group([2,0,3,1].map(i=>b('node-'+i,labels[i],s.path.includes(i),false)).join('')+b('back',t('Desfazer','Undo'),!s.path.length))+
    note(!ok?t('A sequência se perdeu. Volte até o primeiro passo em destaque e confira o que precisa acontecer antes.','Steps are out of order. Undo through the first mismatch and check its prerequisites.'):s.path.length===4?t('✓ O serviço entregou o objeto. Agora veja em que ponto a leitura pode parar.','✓ Object delivered. Now see where a read can stop.'):t('Escolha o próximo passo. O job já tem uma identidade de serviço.','Choose the next step. The job already has a service identity.'))
  }
  if(k==='trace'){
   const logs=['06:01  DNS  NXDOMAIN · files.farol.test','06:02  DNS  OK · 10.0.0.8\n06:02  ROUTE  NO_MATCH\n06:03  CLIENT  TIMEOUT','06:04  DNS  OK · 10.0.0.8\n06:04  ROUTE  OK\n06:04  STORAGE  403 · DENY svc_cost read runs.csv']
   return sel(s,'shift',t('Plantão','Shift'),['I','II','III'])+route(s)+`<pre>${logs[s.shift]}</pre>`+sel(s,'answer',t('Qual evidência pedir?','Which evidence next?'),[t('Permissões do serviço','Service grants'),t('Registro de DNS privado','Private DNS record'),t('Rotas da rede do job','Job network routes')])+
   (s.answer<0?'':status(s.answer===[1,2,0][s.shift],[t('O nome não foi encontrado. Confira a zona privada associada à rede.','Name not found. Check private zone association.'),t('O endereço existe. A tabela não tem uma rota correspondente neste caso.','The name resolved. Here the route table has no matching entry.'),t('O log confirma a recusa da identidade para esse arquivo. Confira a política efetiva.','Storage recorded a denial for this identity and file. Check effective policy.')][s.shift],t('Volte ao primeiro registro que falhou. Os passos seguintes chegaram a acontecer?','Find the first failed record. Did later steps run?')))
  }
  if(k==='repair'){
   const result=!s.route?'TIMEOUT':s.grant?'200 OK':'403 DENY'
   return sel(s,'route',t('Rota privada','Private route'),[t('Ausente','Missing'),t('Ativa','Active')])+sel(s,'grant','svc_cost · read',[t('Nenhum arquivo','No files'),'runs.csv',t('Pasta inteira','Entire folder')])+group(b('probe',t('Testar duas leituras','Test both reads')))+(!s.probe?'':table(['GET',t('Resposta','Response')],[['runs.csv',result],['contacts.csv',s.route&&s.grant===2?'200 OK':!s.route?'TIMEOUT':'403 DENY']])+status(s.route&&s.grant===1,t('Relatório liberado. Contatos protegidos.','Report available. Contacts protected.'),!s.route?t('Sem rota, a identidade ainda não foi avaliada.','With no route the identity was not evaluated.'):s.grant?t('A pasta toda inclui contatos. Restrinja o recurso.','The folder includes contacts. Narrow the grant.'):t('Já há conexão. Falta autorizar runs.csv.','Connected. Access to runs.csv is missing.')))
  }
  const rate=[0,0.1,0.3][s.rate],raw=2400*rate,near=60*rate+90
  return sel(s,'rate',t('Tarifa por GB transferido','Transfer fee per GB'),[0,.1,.3].map(x=>cash(x)))+
   table([t('Cálculo','Compute'),t('Tráfego','Traffic'),t('Extra','Extra'),t('Total mensal','Monthly total')],[[t('Na filial','At branch'),num(2400)+' GB',cash(0),cash(raw)],[t('Na origem','At source'),'60 GB',cash(90),cash(near)]])+
   note(t('O compute na origem acrescenta R$ 90 por mês. Menor gasto neste cenário','Source compute adds $90 a month. Lower cost here')+' · '+(near<raw?t('origem','source'):t('filial','branch'))+' · Δ '+cash(Math.abs(near-raw)))
 }
 function consumption(k,s){
  if(k==='workers'){
   const r=C.measure()[s.run]
   return sel(s,'run',t('Execução','Run'),C.runs.map(x=>x.setup+x.run))+
    `<div class="clBars">${Array.from({length:r.workers},(_,i)=>`<div><b>W${i+1}</b><span><i style="width:${r.seconds/2}%"></i></span>${r.seconds} s</div>`).join('')}</div>`+
    stats([t('Segundos de worker','Worker-seconds'),r.workers+' × '+r.seconds+' = '+r.workers*r.seconds],[t('Custo','Cost'),cash(r.cost,4)])+note(num(r.workers*r.seconds)+' × '+cash(r.rate)+' ÷ '+num(3600)+' ≈ '+cash(r.cost,4))
  }
  if(k==='unit')return sel(s,'unit',t('Por milhão de linhas','Per million rows'),[t('Recebidas','Received'),t('Úteis','Useful')])+sel(s,'fail',t('Falha em B3','B3 failure'),yn())+
   table([setupName(),t('Linhas','Rows'),t('Gasto','Spend'),t('Por milhão','Per million')],C.compare().map(r=>{
    const count=s.unit?r.output-(s.fail&&r.setup==='B'?C.runs[5].output:0):r.input
    return [r.setup,num(count),cash(r.cost),cash(r.cost*1e6/count,4)]
   }))+note(s.unit?t('O denominador acompanha a entrega. O gasto inclui todas as tentativas.','The denominator follows delivery. Spend includes every attempt.'):t('Mesmo que a saída caia, o volume recebido permanece igual.','Input volume stays constant even if delivered volume falls.'))
  if(k==='median')return table([setupName(),t('Mínimo','Min'),t('Mediana','Median'),t('Máximo','Max')],C.compare().map(r=>[r.setup,r.min+' s',r.median+' s',r.max+' s']))+sel(s,'answer',t('Tempo central de B','Middle time for B'),['120 s','130 s','140 s'])+(s.answer<0?'':status(s.answer===1,t('O valor central está 60 s abaixo do de A.','The middle value is 60 s below A’s.'),t('Você escolheu um extremo. Qual valor tem um vizinho de cada lado?','That is an extreme. Which value has one neighbor on each side?')))
  if(k==='pairs'){
   const pairs=C.runs.slice(0,3).map((r,i)=>{
    const swap=s.order===1||s.order===2&&i%2===1,a=r.seconds-(s.cache&&swap?30:0),bb=C.runs[i+3].seconds-(s.cache&&!swap?30:0)
    return [swap?'B → A':'A → B',a+' s',bb+' s',a-bb+' s']
   })
   return sel(s,'order',t('Ordem','Order'),['AB','BA',t('Alternar','Alternate')])+sel(s,'cache',t('Reutilizar cache no par','Reuse cache within each pair'),yn())+table([t('Par','Pair'),'A','B','A − B'],pairs)+note(s.cache?t('A diferença muda quando a ordem muda. Com três pares, uma das configurações ainda roda em segundo mais vezes.','The gap changes with order. With three pairs one setup still runs second more often.'):t('Sem reaproveitar dados, B economiza um minuto em cada par.','Without reuse, B saves one minute in each pair.'))
  }
  const qs=[t('B foi mais rápido nos três pares.','B was faster in all three pairs.'),t('B sempre termina em até 130 s.','B always finishes within 130 s.'),t('A e B entregaram conteúdo idêntico.','A and B returned identical contents.')]
  return qs.map((q,i)=>sel(s,'claim'+i,q,[t('Comprovado','Supported'),t('Contradito','Contradicted'),t('Falta evidência','Unknown')])).join('')+note([0,1,2].every(i=>s['claim'+i]===i)?t('✓ B3 levou 140 s. As contagens coincidem, mas faltam as saídas completas.','✓ B3 took 140 s. Counts match, but full output data is missing.'):t('A levou 180, 190 e 200 s. B levou 120, 130 e 140 s. Há contagens, mas nenhum pedido no arquivo.','A took 180, 190 and 200 s. B took 120, 130 and 140 s. The file lists counts without order details.'))
 }

 function storage(k,s){
  const days=[1,3,6,12][s.days],scan=C.scan(s.layout,days,false)
  const filter=sel(s,'days',t('Dias no filtro','Days selected'),[1,3,6,12])
  const choose=sel(s,'layout',t('Organização','Layout'),layouts())
  if(k==='layout')return choose+filter+`<div class="clFiles ${s.layout===0?'small':''}" aria-hidden="true">${Array.from({length:s.layout===0?120:12},(_,i)=>`<span class="${i<scan.files?'read':''}"></span>`).join('')}</div>`+
    stats([t('Arquivos abertos','Files opened'),scan.files],[t('Leitura remota','Remote read'),scan.mb+' MB'],[t('Dados do filtro','Selected data'),days*40+' MB'])+note(s.layout===2?t('Cada dia solicitado abre apenas um arquivo de 40 MB.','Each selected day opens just one 40 MB file.'):t('Todos os arquivos misturam datas. Um único dia já exige abrir todos eles.','Dates are mixed in every file. Even one day requires opening all of them.'))
  if(k==='cache')return choose+group(b('scan',t('Ler um dia','Read one day'))+b('evict',t('Esvaziar todos os caches','Clear all caches'),!s.hot.length)+b('wipe',t('Reiniciar','Reset')))+
    note((s.hot.includes(s.layout)?t('Próxima leitura local','Next read is local'):t('Próxima leitura remota','Next read is remote'))+' · '+t('Últimas seis leituras','Last six reads'))+
    (s.history.length?table(['Layout',t('Cache inicial','Initial cache'),t('Aberturas remotas','Remote opens'),t('MB remotos','Remote MB')],s.history.map(([layout,hot,x])=>[layouts()[layout],hot?t('Quente','Warm'):t('Frio','Cold'),x.remote,x.read])):'')
  const reads=[1,3,4,5,7,12,30][s.reads],r=C.payoff(s.layout,days,reads,s.warm)
  return sel({layout:s.layout-1},'target',t('Após a reescrita','After rewrite'),layouts().slice(1))+filter+sel(s,'reads',t('Consultas','Queries'),[1,3,4,5,7,12,30])+sel(s,'warm',t('Manter cache depois da primeira','Keep cache after first read'),yn())+
   stats([t('Layout original','Original layout'),cash(r.base/10000,4)],[t('Com reescrita','With rewrite'),cash(r.total/10000,4)],[r.net>=0?t('Economia','Savings'):t('Gasto extra','Extra cost'),cash(Math.abs(r.net)/10000,4)])+
   note(t('Economia por leitura fria','Saving per cold read')+' · '+cash(r.saving/10000,4)+' · '+t('Leituras frias para recuperar o gasto','Cold reads for payback')+' · '+r.threshold+(s.warm?t('. Com cache persistente, só há uma.','. Persistent caching gives you only one.'):''))
 }
 function timeline(start,queue,limit,onlyB=false){
  const rs=C.measure(start,true,queue).filter(r=>!onlyB||r.setup==='B'),pct=x=>x/260*100+'%'
  return `<div class="clBars"><div class="clKey"><small><i class="wait"></i>${t('Fila','Queue')} ${queue} s</small><small><i class="boot"></i>${t('Partida','Startup')} ${start} s</small><small><i></i>${t('Processamento','Compute')}</small><b>${t('Prazo','Deadline')} ${limit} s</b></div>${rs.map(r=>`<div><b>${r.setup}${r.run}</b><span><i class="wait" style="width:${pct(queue)}"></i><i class="boot" style="width:${pct(start)}"></i><i style="width:${pct(r.seconds)}"></i><em style="left:${pct(limit)}"></em></span><strong class="${r.elapsed>limit?'late':''}">${r.elapsed} s ${r.elapsed>limit?'×':'✓'}</strong></div>`).join('')}</div>`
 }
 function time(k,s){
  const start=s.start*25,queue=s.queue*10,limit=s.limit?210:150
  const controls=sel(s,'limit',t('Prazo','Deadline'),['150 s','210 s'])+sel(s,'start',t('Partida','Startup'),['0 s','25 s'])+sel(s,'queue',t('Fila','Queue'),['0 s','10 s','20 s'])
  const rows=C.compare(start,s.bill,queue,limit)
  if(k==='clock')return controls+timeline(start,queue,limit)+stats(...rows.map(x=>[x.setup+' · '+t('no prazo','on time'),x.met+' / 3']))
  if(k==='billing')return controls+sel(s,'bill',t('Cobrar partida','Bill startup'),yn())+table([setupName(),t('Tempo mediano','Median time'),t('Gasto','Spend'),t('No prazo','On time')],rows.map(x=>[x.setup,x.median+' s',cash(x.cost,4),x.met+'/3']))
  const idle=[0,15,25,60,300][s.idle],cold=C.compare(25)[1],hot=C.runs.slice(3).map((r,i)=>r.seconds+(i?0:25)),billed=hot.reduce((a,v)=>a+v)+2*idle
  return sel(s,'idle',t('Cada pausa','Each gap'),[0,15,25,60,300].map(x=>x+' s'))+table([t('Estratégia','Strategy'),t('Segundos faturados por worker','Billed seconds per worker'),t('Gasto','Spend'),'≤ 150 s'],[
   [t('Desligar','Stop'),465,cash(cold.cost,4),cold.met+'/3'],[t('Manter','Keep'),billed,cash(billed*4*3/3600,4),hot.filter(x=>x<=150).length+'/3']])+
   note(t('Com B ligado, cada lote leva','With B kept running, batches take')+' '+hot.join(' / ')+' s. '+t('Aos 25 segundos de pausa, os custos empatam.','At 25 seconds per gap, costs match.'))
 }
 function finops(k,s){
  if(k==='allocation'){
   const shares=[[150,150,40],[60,240,40],[68,272,0]][s.allocation]
   return sel(s,'allocation',t('Proposta','Proposal'),[t('Dividir 300 ao meio','Split 300 evenly'),t('Ratear 300 pelo uso','Split 300 by usage'),t('Ratear 340 pelo uso','Split 340 by usage')])+
    (!shares?note(t('Escolha uma proposta e compare com o consumo de 20% e 80%.','Choose a proposal and compare it with 20% and 80% consumption.')):`<div class="clShares" aria-hidden="true">${shares.map(x=>`<i style="width:${x/340*100}%"></i>`).join('')}</div>`+stats(...shares.map((x,i)=>[[t('Vendas','Sales'),t('Entregas','Delivery'),t('Pendente','Pending')][i],cash(x)]))+note([t('A soma fecha. Dividir ao meio ignora o consumo medido.','It adds up, but an even split ignores metered usage.'),t('✓ Soma conferida. A pendência permanece visível para investigação.','✓ Reconciled. The pending amount is visible for investigation.'),t('Os R$ 40 entraram no rateio sem aprovação.','The $40 was allocated without approval.')][s.allocation]))
  }
  if(k==='budget'){
   const budget=[150,300,400,500][s.budget],threshold=[50,80,100][s.threshold],cut=budget*threshold/100
   return sel(s,'budget',t('Orçamento mensal','Monthly budget'),[150,300,400,500].map(x=>cash(x,0)))+sel(s,'threshold','Threshold',['50%','80%','100%'])+stats([t('Alerta a partir de','Alert at'),cash(cut)],[t('Ritmo diário','Daily rate'),cash(12)])+
    table([t('Janela','Window'),t('Valor','Amount'),t('Orçamento usado','Budget used'),t('Alerta','Alert')],[120,360].map((v,i)=>[i?t('Projeção','Forecast'):t('Realizado','Actual'),cash(v),num(v/budget*100,1)+'%',yn()[Number(v>=cut)]]))
  }
  return sel(s,'owner',t('Responsável pela investigação','Investigator'),[t('Plataforma','Platform'),t('Primeira loja da lista','First store listed')])+sel(s,'proof',t('Evidência','Evidence'),[t('Estimativa de vendas','Sales estimate'),t('Fatura e logs de uso','Bill and usage logs')])+sel(s,'pending',t('Até a revisão','Until review'),[t('Manter pendente','Keep pending'),t('Ignorar os R$ 40','Ignore $40')])+
   status(s.owner===0&&s.proof===1&&s.pending===0,t('A plataforma confere os recursos e preserva a pendência. Registre quando vai cobrar a resposta.','Platform checks usage and keeps the pending amount. Record a follow-up date.'),t('Escolha alguém com acesso às evidências. Preserve a conta inteira até esclarecer o consumo.','Choose someone who can inspect the evidence. Keep the bill intact until usage is understood.'))
 }
 const choice=()=>['A','B',t('Nenhuma','Neither')]
 const name=i=>(i%2?t('Expedição','Dispatch'):t('Financeiro','Finance'))+' · '+scenario(i).start+' s'
 function project(k,s,p,memo){
  if(k==='criteria')return table([setupName(),'Workers',t('Tempos em segundos','Times in seconds'),t('Saída por execução','Output per run')],['A','B'].map(x=>{const rows=C.runs.filter(r=>r.setup===x);return [x,rows[0].workers,rows.map(r=>r.seconds).join(' / '),num(rows[0].output)]}))+
    sel({criterion:p.check?1:s.answer},'criterion',t('Regra de aceite','Acceptance rule'),[t('Menor mediana','Lowest median'),t('3 de 3 no prazo, depois menor custo','3 of 3 on time, then lowest cost'),t('Menor tarifa horária','Lowest hourly rate')])+
    note(p.check?t('✓ Agora faça a escolha para os quatro casos.','✓ Now make a choice for all four cases.'):t('Cada worker custa R$ 3 por hora. O prazo vale para cada entrega.','Each worker costs $3 per hour. The deadline applies to every delivery.'))
  if(k==='decide'){
   const x=scenario(s.case),selected=p.answers[s.case],index=['A','B','none'].indexOf(selected),valid=selected===x.best
   return sel(s,'case',t('Equipe e partida','Team and startup'),C.scenarios.map((v,i)=>(p.answers[i]===v.best?'✓ ':'')+name(i)))+timeline(x.start,0,x.limit)+
    table([setupName(),'Total',t('Por milhão','Per million'),'≤ '+x.limit+' s'],x.rows.map(r=>[r.setup,cash(r.cost,4),cash(r.unit,4),r.met+'/3']))+
    sel({decision:index},'decision',t('Minha recomendação','My recommendation'),choice())+
    note(!selected?t('Escolha uma opção para esta equipe e esta partida.','Choose an option for this team and startup.'):valid?t('✓ Decisão compatível com o prazo e o custo.','✓ Decision matches the deadline and cost.'):index===2?t('Revise a coluna de pontualidade. Há uma opção com 3/3.','Check the deadline column. One option has 3/3.'):x.rows[index].met===3?t('O prazo foi cumprido. Compare os gastos das duas opções.','Deadline met. Compare both costs.'):t('Uma entrega atrasou. Verifique se a outra configuração cumpre o prazo em todas.','At least one delivery was late. Check whether the other setup always meets the deadline.'))
  }
  if(k==='experiment'){
   const extra=[0,5,10,11,25][s.margin]
   return sel(s,'margin',t('Partida, sem fila','Startup, no queue'),[0,5,10,11,25].map(x=>x+' s'))+timeline(extra,0,150,true)+
    sel(p,'experiment',t('Plano de validação','Validation plan'),[t('Repetir só o melhor caso','Repeat the best case only'),t('Alternar A e B, medir fila e partida, conferir conteúdo','Alternate A and B, measure queue and startup, verify contents'),t('Publicar o p99 das três medições','Publish p99 from three observations')])+
    note(p.experiment===1?t('✓ Use a mesma versão de dados. Varie a concorrência em rodadas separadas.','✓ Use the same data version. Vary concurrency in separate trials.'):t('Inclua os horários de pico e confiabilidade do resultado.','Include peak periods and output correctness.'))
  }
  const allowed=C.ready(p)&&memo.trim().length>0
  return `<ul>${[[p.check,t('Critério','Criteria')],...C.scenarios.map((x,i)=>[p.answers[i]===x.best,name(i)+' · '+(choice()[['A','B','none'].indexOf(p.answers[i])]||'—')]),[p.experiment===1,t('Próximo teste','Next test')],[memo.trim(),t('Nota para revisão','Review note')]].map(([ok,label])=>`<li>${ok?'✓':'○'} ${label}</li>`).join('')}</ul>`+group(b('csv',t('Cálculos','Calculations')+' · CSV ↓',!allowed)+b('json',t('Decisões','Decisions')+' · JSON ↓',!allowed))+note(allowed?t('✓ Confira a justificativa antes de compartilhar.','✓ Review your reasoning before sharing.'):t('Complete os itens em aberto para gerar os arquivos.','Complete the open items to generate the files.'))
 }
 function panel(d,get){
  const k=d.item.panel,s=d.state
  if(d.n===0)return network(k,s)
  if(d.n<3)return consumption(k,s)
  if(d.n===3)return storage(k,s)
  if(d.n===4)return time(k,s)
  if(d.n===5)return finops(k,s)
  return project(k,s,C.plan(get),get('p10-note'+lang))
 }
 function mount(d,get,set,refresh){
  const host=document.querySelector('.clCourse .igPanel'),s=d.state
  if(!host)return
  host.onclick=e=>{
   const act=e.target.closest('[data-cloud]')?.dataset.cloud
   if(!act)return
   const [k,v]=act.split('-'),i=+v,p=C.plan(get)
   if(k==='node')s.path.push(i)
   else if(k==='back')s.path.pop()
   else if(k==='clear')s.path=[]
   else if(k==='probe')s.probe=true
   else if(k==='target')s.layout=i+1
   else if(k==='scan'){
    const hot=s.hot.includes(s.layout)
    s.history=[...s.history,[s.layout,hot,C.scan(s.layout,1,hot)]].slice(-6)
    if(!hot)s.hot.push(s.layout)
   }else if(k==='wipe'||k==='evict'){s.hot=[];if(k==='wipe')s.history=[]}
   else if(d.n===6){
    if(k==='criterion'){s.answer=i;p.check=Number(i===1)}
    else if(k==='decision')p.answers[s.case]=['A','B','none'][i]
    else if(k==='experiment')p.experiment=i
    else if(k==='csv'||k==='json'){
     const memo=get('p10-note'+lang)
     if(!C.ready(p)||!memo.trim())return
     const link=document.createElement('a'),csv=k==='csv'
     link.download='P10-'+(csv?'runs.csv':'review.json')
     link.href=URL.createObjectURL(new Blob([csv?C.report():JSON.stringify(C.brief(p,memo,CaseFormat.currency(lang)),null,2)],{type:csv?'text/csv':'application/json'}))
     link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
     return
    }else s[k]=i
    set('p10-choices',JSON.stringify(p))
   }else{
    s[k]=i
    if(k==='shift')s.answer=-1
    if(['grant','route'].includes(k))s.probe=false
   }
   refresh()
   host.querySelector(`[data-cloud="${act}"]:not(:disabled)`)?.focus({preventScroll:true})
  }
 }
 function hub(){
  return `<section class="sqFurther"><h2>${t('Quanto vale um minuto?','What is a minute worth?')}</h2><p>${t('Investigue uma leitura que falhou e descubra quando vale pagar por mais capacidade.','Diagnose a failed read and decide when extra capacity is worth paying for.')}</p><div class="sqLabs">${['10.01','10.03','10.04','10.05','P10'].map((k,i)=>`<a href="${courseLink(k)}">${[t('Rede privada','Private network'),'Benchmark','Cache',t('Prazos','Deadlines'),t('Recomendar capacidade','Recommend capacity')][i]} →</a>`).join('')}</div></section>`
 }
 return {data,page,panel,mount,files:C.files,hub}
})()
