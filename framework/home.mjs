import {icon} from './illustrations.mjs'
import {el,button,link,styleSheet} from './dom.mjs'
import {ferry} from './ferry.mjs'
import {waterfront} from './bikes.mjs'
import {ticketOffice} from './ticket-office.mjs'

function experiments(t){
  const money=n=>t('R$ ','$')+n
  return [
    {id:'data-engineering',name:t('Loja Farol','Farol store'),art:coast,unit:'01.01',
      title:t('Como R$ 200 viraram R$ 320?','How did $200 become $320?'),
      prompt:t('Ana comprou dois produtos e Pedro, um. Selecione “Por produto” e veja o que acontece com o pedido da Ana.','Ana bought two items and Pedro bought one. Select “By item” and watch what happens to Ana’s order.'),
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
  const topics={
    'data-engineering':t('Vendas','Sales'),logic:t('Lógica','Logic'),'python-foundations':'Python',
    'applied-python-data':t('Sensores','Sensors'),'python-for-data':t('Listas','Lists')
  }
  const answers=new Map()
  const shortcuts=el('div','caseTopics')
  shortcuts.setAttribute('role','group')
  shortcuts.setAttribute('aria-label',t('Escolha um desafio','Choose a challenge'))
  let index=0
  cases.forEach((item,i)=>{
    const b=button(topics[item.id]??item.name,()=>{index=i;draw()})
    b.setAttribute('aria-label',(topics[item.id]??item.name)+' · '+item.name)
    shortcuts.append(b)
  })
  const label=el('span'),picture=el('div','caseScene'),body=el('div','caseBody')
  label.setAttribute('aria-live','polite')
  const turn=delta=>{index=(index+delta+cases.length)%cases.length;draw()}
  const nav=el('div','caseNav',label)
  for(const d of [-1,1]){
    const b=button(d<0?'←':'→',()=>turn(d))
    b.setAttribute('aria-label',d<0?t('Desafio anterior','Previous challenge'):t('Próximo desafio','Next challenge'))
    if(cases.length>1)nav.append(b)
  }
  const box=el('section','showcase',picture,nav,shortcuts,body)
  box.setAttribute('aria-label',t('Desafios rápidos','Quick challenges'))
  function draw(){
    const c=cases[index]
    for(const [i,b] of [...shortcuts.children].entries())b.setAttribute('aria-pressed',String(index===i))
    label.textContent=t('Desafio ','Challenge ')+(index+1)+t(' de ',' of ')+cases.length+' · '+c.name
    const paint=i=>picture.replaceChildren(scene(c.art?c.art(i):artwork(byId.get(c.id))))
    paint(answers.get(c.id))
    const clues=el('div',c.sql?'caseClues sales':'caseClues'),answer=el('p','caseAnswer'),options=el('div','caseOptions')
    const prompt=el('p','casePrompt',c.prompt)
    const choices=el('div',c.sql?'caseButtons':'caseButtons quizChoices')
    choices.setAttribute('role','group')
    choices.setAttribute('aria-label',c.sql?t('Agrupar vendas','Group sales'):t('Escolha uma resposta','Choose an answer'))
    const next=link(c.action+' →',lesson(c.id,c.unit),'caseLink')
    answer.setAttribute('role','status')
    const data=i=>{
      if(c.code)clues.replaceChildren(el('code','',c.code))
      else clues.replaceChildren(...c.values(i).map(v=>el('span','',...(Array.isArray(v)?v:[v]))))
    }
    function select(i){
      const chosen=i??(c.sql?0:null)
      for(const [n,b] of [...choices.children].entries())b.setAttribute('aria-pressed',String(n===chosen))
      data(chosen)
      if(c.sql)prompt.textContent=chosen?
        t('Ana fez um único pedido. Quantas vezes o valor dele aparece aqui? Volte a “Por pedido” para conferir.',
          'Ana placed one order. How many times does its total appear here? Switch back to “By order” to check.'):c.prompt
      if(i===undefined)return
      answer.textContent=c.notes[i]
      if(c.sql)answer.append(' ',link(t('Testar em SQL →','Try it in SQL →'),lesson(c.id,'03.04'),'caseLink'))
    }
    c.labels.forEach((text,i)=>{
      const pick=button(text,()=>{
        answers.set(c.id,i)
        if(c.id==='logic'||c.id==='applied-python-data')paint(i)
        select(i)
      })
      choices.append(pick)
    })
    select(answers.get(c.id))
    options.append(choices,next)
    body.replaceChildren(el('h2','',c.title),prompt,clues,options,answer)
  }
  draw()
  return box
}

function pythonChooser({a,t,byId,page,detail,scene,artwork,duration,signal,load}){
  const situations=[
    ['python-for-data',t('Já entendo decisões e repetições. Quero experimentar Python numa oficina curta.','I understand decisions and loops. I’d like to try a short Python workshop.')],
    ['python-foundations',t('Quero aprender a escrever e testar meus próprios programas em Python.','I want to learn to write and test my own Python programs.')],
    ['applied-python-data',t('Já escrevo funções em Python e quero analisar dados.','I can write Python functions and want to analyze data.')]]
  let dialog
  a.setAttribute('aria-haspopup','dialog')
  a.onclick=async e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    if(a.hasAttribute('aria-busy'))return
    a.setAttribute('aria-busy','true')
    try{
      if(!dialog){
        const [{courseGuide},meta]=await Promise.all([import('./browse.mjs'),load('browse',true),styleSheet('framework/browse.css',signal)])
        if(signal.aborted)return
        const guide=situations.filter(([id])=>byId.has(id)).map(([id,situation])=>{
          const c=byId.get(id)
          return {c,situation,prerequisites:meta[id+'/'+c.edition].prerequisites}
        })
        dialog=courseGuide({t,guide,detail,illustration:c=>scene(artwork(c)),description:duration,
          question:t('Por onde começar com Python?','Where should I start with Python?')})
        page.append(dialog.modal)
      }
      dialog.choose()
    }catch{
      if(!signal.aborted)location.href=a.href
    }finally{a.removeAttribute('aria-busy')}
  }
}

export function landing({page,t,root,courses,recent,detail,scene,artwork,duration,signal,lang,catalog,load,suggested}){
  const byId=new Map(courses.filter(c=>!c.demo).map(c=>[c.id,c]))
  const lesson=(id,unit='01.01')=>byId.has(id)?root+id+'/'+byId.get(id).edition+'/'+unit:root+'courses'
  const outline=id=>byId.has(id)?detail(byId.get(id)):root+'courses'
  if(!recent.length){
    const actions=el('div','heroActions',link(t('Começar do zero','Start from scratch'),lesson('logic'),'btn'),
      link(t('Ver cursos →','Browse courses →'),root+'courses','caseLink'))
    const intro=el('div','intro',
      el('h1','',t('Programação e engenharia de dados na prática','Hands-on coding and data engineering')),
      el('p','',t('Quem embarca na última balsa? Por que o relatório mostra vendas a mais? Resolva esses problemas com lógica, Python e SQL no navegador.',
        'Who gets on the last ferry? Why are sales too high in the report? Solve problems like these with logic, Python and SQL in your browser.')),
      actions,el('small','freeStudy',t('Cursos gratuitos, sem cadastro.','Free courses. No account required.')))
    page.append(el('div','welcome',intro,showcase({t,scene,artwork,lesson,byId})))
    const guide=el('section','startGuide',el('h2','',t('Por onde começar?','Where should I start?')))
    const pythonPath=root+'courses?topic=python'
    const entries=[
      [t('Nunca programei','I’m new to coding'),t('Lógica com blocos visuais','Logic with visual blocks'),outline('logic')],
      [t('Quero aprender Python','I want to learn Python'),t('Escolha entre três cursos','Choose from three courses'),pythonPath],
      [t('Já trabalho com dados','I work with data'),t('Engenharia de dados','Data Engineering'),outline('data-engineering')],
      [t('Quero praticar','I want to practice'),t('Exercícios no laboratório','Exercises in the lab'),root+'lab']]
    entries.forEach(([title,subtitle,path],i)=>{
      const a=link('',path)
      a.append(icon(i),el('span','',el('b','',title),el('small','',subtitle)),el('span','direction','→'))
      if(path===pythonPath)pythonChooser({a,t,byId,page,detail,scene,artwork,duration,signal,load})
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
    .filter(c=>c&&c!==suggested&&!recent.some(r=>r.entry.id===c.id)).slice(0,5)
  if(featured.length){
    const heading=recent.length?t('Outros cursos','More courses'):t('Conheça os cursos','Browse our courses')
    page.append(el('div','subheading',el('h2','',heading),link(t('Comparar e filtrar →','Compare and filter →'),root+'courses','returnLink')))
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
  page.append(playground({t,lang,signal,lesson}))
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

function playground({t,lang,signal,lesson}){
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
  const history={python:[],sql:[]}
  const previous=el('pre','tryPrevious'),caption=el('strong')
  const before=el('div','',el('strong','',t('Anterior','Previous run')),previous)
  const results=el('div','tryResults',before,el('div','',caption,out))
  const message=el('div','tryMessage'),follow=el('div','tryFollow'),download=el('small')
  results.setAttribute('aria-live','polite')
  results.setAttribute('aria-atomic','true')
  message.setAttribute('role','status')
  function compare(){
    const [last,prior]=history[language]
    results.hidden=!last
    before.hidden=!prior
    for(const [node,entry] of [[previous,prior],[out,last]]){
      const text=entry?.text??''
      if(node.textContent!==text)node.textContent=text
    }
    const edited=last&&last.source!==input.value
    const label=edited?t('Última execução · código alterado','Last run · code edited'):t('Resultado','Result')
    if(caption.textContent!==label)caption.textContent=label
    follow.replaceChildren()
    if(!last||edited)return
    const python=language==='python'
    const example=initial[language]
    const change=python?example.replace('None','0'):example.replace('80','90')
    if(last.source===change&&prior?.source===example){
      follow.append(el('p','',python?
        t('A contagem passou de 1 para 2. Ao trocar None por 0, você contou uma leitura que faltou como se a estação estivesse vazia.',
          'The count went from 1 to 2. Replacing None with 0 made a missing reading count as an empty station.'):
        t('O total passou de R$ 200 para R$ 210. Só o preço da mochila mudou, então a diferença é de R$ 10.',
          'The total went from $200 to $210. Only the backpack price changed, so the difference is $10.')))
    }
    follow.append(python?link(t('Investigar os dados da estação →','Investigate the station data →'),lesson('applied-python-data'),'caseLink'):
      link(t('Conferir as vendas em SQL →','Check the sales figures in SQL →'),lesson('data-engineering','03.04'),'caseLink'))
  }
  const modes=el('div','caseButtons')
  const run=button(t('Executar','Run'),execute,'btn')
  const stop=button(t('Parar','Stop'),()=>{interrupt();message.textContent=t('Execução interrompida.','Execution stopped.');run.focus()})
  const reset=button(t('Restaurar exemplo','Reset example'),()=>{
    history[language]=[]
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
    message.textContent=''
  }
  function select(id){
    interrupt()
    language=id
    for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===id))
    input.value=drafts[id]
    input.setAttribute('aria-label',t('Editar código em ','Edit code in ')+(id==='python'?'Python':'SQL'))
    hint.textContent=hints[id]
    const mb=id==='python'?t('7,5','7.5'):t('8,9','8.9')
    download.textContent=t('Na primeira execução, o download é de cerca de '+mb+' MB com compressão.',
      'The first download is about '+mb+' MB with compression.')
    compare()
  }
  input.oninput=()=>{interrupt();drafts[language]=input.value;compare()}
  input.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing){
      e.preventDefault()
      execute()
    }
  }
  run.setAttribute('aria-keyshortcuts','Control+Enter Meta+Enter')
  for(const id of Object.keys(initial)){
    const b=button(id==='python'?'Python':'SQL',()=>{if(language!==id)select(id)})
    b.dataset.mode=id
    modes.append(b)
  }
  async function execute(){
    if(run.disabled||signal.aborted)return
    if(!input.value.trim()){message.textContent=t('Escreva algo antes de executar.','Enter some code before running.');return}
    const rev=++revision
    const current=()=>!signal.aborted&&revision===rev
    busy(true)
    message.textContent=t('Preparando o ambiente…','Preparing the runtime…')
    try{
      const [{prepare},{evaluate}]=await Promise.all([import('./components/scripts.mjs'),import('./components/scratch.mjs')])
      if(!current())return
      await prepare(language+'/runner.js')
      if(!current())return
      const result=await evaluate(input.value,language==='python',lang,t,fn=>{cancel=fn})
      if(!current())return
      if(result.error){message.textContent=result.text;return}
      message.textContent=''
      const text=(result.text||t('O programa terminou sem mostrar valores.','The program finished without printing a value.'))+
        (result.partial?t('\nMostrando as primeiras 50 linhas.','\nShowing the first 50 rows.'):'')
      history[language]=[{text,source:input.value},...history[language].slice(0,1)]
      compare()
    }catch(error){
      if(current())message.textContent=error.message==='timeout'?t('Tempo esgotado. Confira o código e tente de novo.','Timed out. Check your code and try again.'):t('Não foi possível executar. Verifique a conexão e tente de novo.','Could not run the code. Check your connection and try again.')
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
      download),
    el('div','tryEditor',input,el('div','tryTools',run,el('kbd','','Ctrl / ⌘ + Enter'),stop,reset),message,results,follow))
}
