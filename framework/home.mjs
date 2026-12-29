import {el,button,link} from './dom.mjs'
import {ferry} from './ferry.mjs'
import {waterfront} from './bikes.mjs'
import {ticketOffice} from './ticket-office.mjs'

function experiments(t){
  const money=n=>t('R$ ','$')+n
  return [
    {id:'data-engineering',name:t('Loja Farol','Farol store'),art:coast,unit:'01.01',
      title:t('Como R$ 200 viraram R$ 320?','How did $200 become $320?'),
      prompt:t('Ana comprou dois produtos e Pedro, um. Compare as duas formas de somar as vendas.','Ana bought two items and Pedro bought one. Compare the two ways of adding up sales.'),
      labels:t(['Por pedido','Por produto'],['By order','By item']),
      values:i=>[['Ana',120],...(i?[['Ana',120]]:[]),['Pedro',80],['Total',i?320:200]]
        .map(([name,value])=>[name+' ',el('b','',money(value))]),
      notes:t(['Cada compra entra uma vez. Os dois produtos da Ana custaram R$ 70 e R$ 50.','O relatório repetiu o total da Ana em cada produto. Os R$ 120 extras vieram daí.'],
        ['Each order counts once. Ana’s two items cost $70 and $50.','The report repeated Ana’s entire order for each item. That’s where the extra $120 came from.']),
      action:t('Conferir os recibos','Check the receipts'),sql:true},
    {id:'logic',name:t('Última travessia','Last ferry'),art:i=>ferry(6,i===1?5:2),unit:'01.01',
      title:t('Quem embarca agora?','Who boards next?'),
      prompt:t('O grupo A já embarcou. Restam quatro lugares. Se um grupo não couber inteiro, a equipe chama o próximo.','Group A is on board. Four seats are left. If a group won’t fit, the crew calls the next one.'),
      labels:t(['Grupo B','Grupo C'],['Group B','Group C']),
      values:()=>t(['A · 2 pessoas','B · 5 pessoas','C · 3 pessoas'],['A · 2 people','B · 5 people','C · 3 people']),
      notes:t(['O grupo B tem cinco pessoas. Para não separar ninguém, a equipe chama o grupo C.','Isso! As três pessoas do grupo C embarcam juntas. Sobra um lugar.'],
        ['Group B needs five seats. The crew calls group C so nobody has to split up.','Yes! All three people in group C board together. One seat is still free.']),
      action:t('Organizar o embarque','Manage the queue')},
    {id:'python-foundations',name:t('Bilheteria da ilha','Island ticket office'),art:()=>ticketOffice,unit:'04.02',
      title:t('O teste mudou a fila?','Did the test booking join the queue?'),
      prompt:t('A e B estão na fila. Depois destas duas linhas de Python, quem aparece na fila original?','A and B are in the queue. After these two lines of Python, who’s in the original queue?'),
      code:t('teste = fila\nteste.append("C")','trial = queue\ntrial.append("C")'),
      labels:t(['Só A e B','A, B e C'],['Only A and B','A, B and C']),
      notes:t(['Para testar sem mudar a fila original, crie uma cópia com teste = fila.copy().','Isso! Os dois nomes apontam para a mesma lista. Ao incluir C no teste, você alterou a fila.'],
        ['To keep the original queue unchanged, make a copy with trial = queue.copy().','Yes! Both names refer to the same list. Adding C to the test changed the queue too.']),
      action:t('Acompanhar a lista na memória','Trace the list in memory')},
    {id:'applied-python-data',name:t('Estação 007','Station 007'),art:i=>waterfront(i===0?0:null),unit:'01.01',
      title:t('Quando a estação estava vazia?','When was the bike station empty?'),
      prompt:t('O painel mostra quantas bicicletas havia a cada 15 minutos. Em qual horário dá para confirmar que não havia nenhuma?','The station reports its bike count every 15 minutes. When can you be sure there were no bikes left?'),
      labels:t(['08h15','08h30'],['8:15 AM','8:30 AM']),
      values:()=>t(['08h00 · 2','08h15 · 0','08h30 · ?'],['8:00 AM · 2','8:15 AM · 0','8:30 AM · ?']),
      notes:t(['Isso! O sensor registrou zero bicicletas às 08h15.','Faltou a leitura das 08h30. A estação poderia até estar cheia.'],
        ['Yes! The sensor recorded zero bikes at 8:15 AM.','The 8:30 AM reading is missing. The station could even have been full.']),
      action:t('Investigar as leituras','Investigate the readings')},
    {id:'python-for-data',name:t('Cesta do Bairro','Neighborhood pantry'),unit:'02.01',
      title:t('Em qual visita chegaram seis caixas?','Which visit brought six boxes?'),
      prompt:t('O caminhão chegou vazio uma vez. A equipe anotou as caixas de cada visita, na ordem de chegada.','The truck arrived empty once. The team logged the box count for each visit in order.'),
      values:()=>['8','0','6','3','2'],labels:t(['Na segunda','Na terceira'],['The second','The third']),
      notes:t(['Na segunda visita o caminhão veio vazio. O zero guarda o lugar dessa visita na lista.','Isso! Mesmo sem caixas, a segunda visita faz parte do registro.'],
        ['The truck arrived empty on its second visit. Zero keeps its place in the list.','Yes! The second visit still counts even though the truck was empty.']),
      action:t('Montar a lista em Python','Build the list in Python')}
  ]
}

function showcase({t,scene,artwork,lesson,byId}){
  const cases=experiments(t).filter(c=>byId.has(c.id))
  if(!cases.length)return el('div','fallbackScene',scene(coast()))
  let index=0
  const label=el('span'),picture=el('div','caseScene'),body=el('div','caseBody')
  label.setAttribute('aria-live','polite')
  const turn=delta=>{index=(index+delta+cases.length)%cases.length;draw()}
  const nav=el('div','caseNav',label)
  for(const d of [-1,1]){
    const b=button(d<0?'←':'→',()=>turn(d))
    b.setAttribute('aria-label',d<0?t('Desafio anterior','Previous challenge'):t('Próximo desafio','Next challenge'))
    if(cases.length>1)nav.append(b)
  }
  const box=el('section','showcase',picture,nav,body)
  box.setAttribute('aria-label',t('Desafios rápidos','Quick challenges'))
  function draw(){
    const c=cases[index]
    label.textContent=t('Desafio ','Challenge ')+(index+1)+t(' de ',' of ')+cases.length+' · '+c.name
    const paint=i=>picture.replaceChildren(scene(c.art?c.art(i):artwork(byId.get(c.id))))
    paint()
    const clues=el('div',c.sql?'caseClues sales':'caseClues'),answer=el('p','caseAnswer'),options=el('div','caseOptions')
    const choices=el('div','caseButtons')
    const next=link(c.action+' →',lesson(c.id,c.unit),'caseLink')
    answer.setAttribute('role','status')
    const data=i=>{
      if(c.code)clues.replaceChildren(el('code','',c.code))
      else clues.replaceChildren(...c.values(i).map(v=>el('span','',...(Array.isArray(v)?v:[v]))))
    }
    data(0)
    c.labels.forEach((text,i)=>{
      const pick=button(text,()=>{
        for(const b of choices.children)b.setAttribute('aria-pressed',String(b===pick))
        if(c.sql)data(i)
        if(c.id==='logic'||c.id==='applied-python-data')paint(i)
        answer.textContent=c.notes[i]
        if(c.sql)answer.append(' ',link(t('Testar em SQL →','Try it in SQL →'),lesson(c.id,'03.04'),'caseLink'))
      })
      pick.setAttribute('aria-pressed',String(!!c.sql&&i===0))
      choices.append(pick)
    })
    options.append(choices,next)
    body.replaceChildren(el('h2','',c.title),el('p','casePrompt',c.prompt),clues,options,answer)
  }
  draw()
  return box
}

// Small illustrations use the same ink, paper and painted wood as the course covers.
const drawings=[
  '<circle cx="26" cy="26" r="21" fill="#ffca76"/><circle cx="26" cy="26" r="16" fill="#fff8dd"/><path d="M14 38l8-16 16-8-8 16Z" fill="#ea7549"/><path d="M14 38l8-16 8 8Z" fill="#69c9be"/>',
  '<rect x="4" y="8" width="44" height="36" rx="5" fill="#8fd2c4"/><path d="M4 18h44M12 13h1m5 0h1"/><path d="m14 25 6 5-6 5m12 0h10" stroke-width="3"/>',
  '<path d="m3 32 23-12 23 12-23 13Z" fill="#ffbd71"/><path d="M3 24 26 12l23 12-23 13Z" fill="#91c9c0"/><path d="M3 16 26 4l23 12-23 13Z" fill="#fff5d4"/><path d="m18 16 8-4 8 4-8 4Z" fill="#e9774a"/>',
  '<path d="M18 5h16v5h-3v10l15 20q2 5-5 5H11q-7 0-5-5l15-20V10h-3Z" fill="#fff6dc"/><path d="M15 28q7-4 12 0t10 0l9 12q2 5-5 5H11q-7 0-5-5Z" fill="#b5a4ea"/><circle cx="22" cy="36" r="2" fill="white"/><path d="M21 10h10"/>'
]
function icon(i){
  return new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 52 52" fill="none" stroke="#16383f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+drawings[i]+'</svg>','image/svg+xml').documentElement
}

export function landing({page,t,root,courses,recent,detail,scene,artwork,duration,signal,lang,catalog}){
  const byId=new Map(courses.filter(c=>!c.demo).map(c=>[c.id,c]))
  const lesson=(id,unit='01.01')=>byId.has(id)?root+id+'/'+byId.get(id).edition+'/'+unit:root+'courses'
  const outline=id=>byId.has(id)?detail(byId.get(id)):root+'courses'
  if(!recent.length){
    const actions=el('div','heroActions',link(t('Começar do zero','Start from scratch'),lesson('logic'),'btn'),
      link(t('Ver cursos →','Browse courses →'),root+'courses','caseLink'))
    const intro=el('div','intro',
      el('h1','',t('Aprenda programação e dados na prática','Learn to code by working with data')),
      el('p','',t('Quem embarca na última balsa? Por que o relatório mostra vendas a mais? Resolva esses problemas com lógica, Python e SQL no navegador.',
        'Who gets on the last ferry? Why are sales too high in the report? Solve problems like these with logic, Python and SQL in your browser.')),
      actions,el('small','freeStudy',t('Cursos gratuitos, sem cadastro.','Free courses. No account required.')))
    page.append(el('div','welcome',intro,showcase({t,scene,artwork,lesson,byId})))
    const guide=el('section','startGuide',el('h2','',t('Por onde começar?','Where should I start?')))
    const entries=[
      [t('Nunca programei','I’m new to coding'),outline('logic')],
      [t('Quero aprender Python','I want to learn Python'),outline('python-for-data')],
      [t('Já trabalho com dados','I work with data'),outline('data-engineering')],
      [t('Quero praticar','I want to practice'),root+'lab']]
    entries.forEach(([title,path],i)=>{
      const a=link('',path)
      a.append(icon(i),el('span','',title),el('span','direction','→'))
      guide.append(a)
    })
    page.append(guide)
  }
  const cards=[
    ['logic',t('Iniciante','Beginner'),t('Algoritmos visuais','Visual algorithms'),t('Organize a fila da balsa e monte uma regra de embarque que funcione em outras viagens.','Manage the ferry queue and build a boarding rule that works on other trips.')],
    ['python-for-data',t('Oficina introdutória','Introductory workshop'),'Python · CSV',t('Nesta oficina opcional, escreva um programa para calcular quantas caixas cada equipe pode distribuir.','In this optional workshop, write a program to work out how many boxes each team can hand out.')],
    ['python-foundations',t('Para quem já conhece lógica','Basic logic required'),'Python',t('Passe da primeira reserva na bilheteria a um sistema de empréstimos com testes automatizados.','Go from booking a ticket to building a loan system with automated tests.')],
    ['applied-python-data',t('Após Fundamentos de Python','After Python Fundamentals'),'Python · SQL · Parquet',t('Investigue falhas nos sensores de uma rede de bicicletas e prepare o relatório diário.','Investigate gaps in bike station readings and build a daily report.')],
    ['data-engineering',t('Do básico ao avançado','Beginner to advanced'),'SQL · Python · Spark',t('Confira as vendas da loja Farol, recupere cargas com falha e investigue incidentes em pipelines.','Reconcile store sales, recover failed data loads and investigate pipeline incidents.')]
  ]
  const featured=[...new Set([...cards.map(([id])=>byId.get(id)),...byId.values()])]
    .filter(c=>c&&!recent.some(r=>r.entry.id===c.id)).slice(0,5)
  if(featured.length){
    const heading=recent.length?t('Outros cursos','More courses'):t('Cursos em destaque','Featured courses')
    page.append(el('div','subheading',el('h2','',heading),link(t('Ver catálogo →','Full catalog →'),root+'courses','returnLink')))
    const grid=el('div','collection picks')
    for(const c of featured){
      const [,level,tools,description]=cards.find(([id])=>id===c.id)??[]
      const a=link('',detail(c),'volume')
      a.append(scene(artwork(c)))
      if(level)a.append(el('div','courseScope',level,' · ',tools))
      a.append(el('div','bookTitle',el('h3','',c.title),el('span','direction','→')),
        el('p','',description??c.goal),el('small','',duration(c)))
      grid.append(a)
    }
    page.append(grid)
  }
  page.append(playground({t,lang,signal}))
  const count=catalog.reduce((n,c)=>n+(c.labs??0),0)
  const links=el('div','homeLinks')
  for(const [title,body,path] of [
    [t('Laboratório','Lab'),count?t('Escolha entre '+count+' exercícios e filtre por curso ou ferramenta.','Choose from '+count+' exercises by course or tool.'):t('Pratique por curso ou ferramenta.','Practice by course or tool.'),'lab'],
    [t('Trilhas curtas','Short paths'),t('Estude um tema por vez ou planeje sua semana de estudos.','Focus on one topic or plan your study week.'),'courses/paths'],
    [t('Biblioteca','Library'),t('Baixe guias e consulte notebooks de SQL e PySpark para Databricks.','Download guides and browse SQL and PySpark notebooks for Databricks.'),'library']
  ]){
    const a=link('',root+path)
    a.append(el('h3','',title,' →'),el('p','',body))
    links.append(a)
  }
  page.append(el('section','moreStudy',el('h2','',t('Mais formas de estudar','More ways to learn')),links))
  return page
}

function playground({t,lang,signal}){
  const initial={
    python:t('leituras = [2, 0, None, 1]\nvazias = leituras.count(0)\nprint(vazias)','readings = [2, 0, None, 1]\nempty = readings.count(0)\nprint(empty)'),
    sql:'SELECT SUM(amount) AS total\nFROM (VALUES (70), (50), (80))\n  AS items(amount);'
  }
  const drafts={...initial}
  const hints={
    python:t('Em quantas leituras a estação estava vazia? Execute o código. Depois, troque None por 0 e compare os resultados.','How many readings show an empty station? Run the code, then replace None with 0 and compare the results.'),
    sql:t('O livro, o estojo e a mochila custaram R$ 70, R$ 50 e R$ 80. Calcule o total. Quanto fica se a mochila custar R$ 90?','The book, pencil case and backpack cost $70, $50 and $80. Find the total. What if the backpack costs $90?')
  }
  const hint=el('p'),input=el('textarea'),out=el('pre','tryOutput')
  input.rows=4
  input.maxLength=12000
  input.spellcheck=false
  out.setAttribute('role','status')
  const modes=el('div','caseButtons')
  const run=button(t('Executar','Run'),execute,'btn')
  const stop=button(t('Parar','Stop'),()=>{interrupt();out.textContent=t('Execução interrompida.','Execution stopped.');run.focus()})
  const reset=button(t('Restaurar exemplo','Reset example'),()=>{
    input.value=initial[language]
    input.oninput()
    input.focus()
  })
  let language='python',revision=0,cancel
  function busy(isRunning){
    stop.hidden=!isRunning
    run.disabled=reset.disabled=isRunning
  }
  function interrupt(){
    revision++
    cancel?.()
    cancel=null
    busy(false)
    out.textContent=''
  }
  function select(id){
    interrupt()
    language=id
    for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===id))
    input.value=drafts[id]
    input.setAttribute('aria-label',t('Editar código em ','Edit code in ')+(id==='python'?'Python':'SQL'))
    hint.textContent=hints[id]
  }
  input.oninput=()=>{interrupt();drafts[language]=input.value}
  for(const id of Object.keys(initial)){
    const b=button(id==='python'?'Python':'SQL',()=>{if(language!==id)select(id)})
    b.dataset.mode=id
    modes.append(b)
  }
  async function execute(){
    if(run.disabled||signal.aborted)return
    if(!input.value.trim()){out.textContent=t('Escreva algo antes de executar.','Enter some code before running.');return}
    const rev=++revision
    const current=()=>!signal.aborted&&revision===rev
    busy(true)
    out.textContent=t('Preparando o ambiente…','Preparing the runtime…')
    try{
      const [{prepare},{evaluate}]=await Promise.all([import('./components/scripts.mjs'),import('./components/scratch.mjs')])
      if(!current())return
      await prepare(language+'/runner.js')
      if(!current())return
      const result=await evaluate(input.value,language==='python',lang,t,fn=>{cancel=fn})
      if(current())out.textContent=(result.text||t('O programa terminou sem mostrar valores.','The program finished without printing a value.'))+
        (result.partial?t('\nMostrando as primeiras 50 linhas.','\nShowing the first 50 rows.'):'')
    }catch(error){
      if(current())out.textContent=error.message==='timeout'?t('Tempo esgotado. Confira o código e tente de novo.','Timed out. Check your code and try again.'):t('Não foi possível executar. Verifique a conexão e tente de novo.','Could not run the code. Check your connection and try again.')
    }finally{
      if(current()){
        cancel=null
        busy(false)
      }
    }
  }
  signal.addEventListener('abort',()=>{
    interrupt()
    if(typeof PythonRunner!=='undefined')PythonRunner.release()
  },{once:true})
  select(language)
  return el('section','tryCode',
    el('div','tryIntro',el('h2','',t('Teste no navegador','Try it in your browser')),modes,hint,
      el('small','',t('Na primeira execução, o navegador baixa o ambiente escolhido.','Your browser downloads the selected runtime the first time you run code.'))),
    el('div','tryEditor',input,el('div','tryTools',run,stop,reset),out))
}
