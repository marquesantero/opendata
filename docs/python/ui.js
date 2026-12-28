const PythonCourse=(()=>{
 const units=syllabus.code.units
 const state=Object.create(null), prefix='open-data.code.v1.'
 const get=(key,initial='')=>{
  if(key in state)return state[key]
  try{return sessionStorage.getItem(prefix+key)??initial}catch{return initial}
 }
 let saved=true
 function set(k,v){state[k]=v;try{sessionStorage.setItem(prefix+k,v)}catch{saved=false}}
 const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const $=s=>document.querySelector('.pythonCourse '+s)
 const gitState={}
 const topics=['terminal caminho arquivo ambiente virtual python shell path variable print variável','git branch merge diff revert commit stage','if else for def função loop return cancelado status','dict dicionário index lista set complexidade','csv json decimal erros exception try except','unittest integração teste assert regressão','validação CLI duplicate replay pedidos validator']
 let active,editor,cancel,generated={},loaded,runId=0
 function data(key){
  const n=units.findIndex(x=>x.id===key),list=Oficina[lang].lessons()[n]
  const i=Math.min(3,Math.max(0,parseInt(get(key),10)||0)),item=list[i]
  const id=key+'-'+i
  const slot=item.shared?(lang?'program-en':'programa'):id+'-'+lang
  const original=item.shared?list[1].code:item.code
  const choice=Number(get('choice'+id))||0
  return {n,i,list,item,key,id,slot,original,source:get(slot,original),choice}
 }
 const btn=(id,label,cls='')=>`<button type="button" data-tool="${id}" class="${cls}">${label}</button>`
 const download=(id,label=id)=>`<button type="button" data-file="${id}">↓ ${label}</button>`
 function localGuide(){
 const {input,script}=Oficina[lang].names,src=t('codigo','src'),out=t('saida','output')
 return `<details class="deeper"><summary>${t('Como executar no terminal','How to run this in a terminal')}</summary>
 <p>${t('Com Python 3.10 ou mais recente instalado, abra uma pasta nova para o projeto. O terminal executa uma linha de cada vez. Escolha o bloco do seu sistema.','Install Python 3.10 or later and open a fresh project folder. Run one line at a time in a terminal. Pick the block for your system.')}</p>
 <h3>macOS / Linux</h3><pre>python3 --version
mkdir ${input} ${src} ${out}
python3 -m venv .venv</pre>
 <h3>Windows PowerShell</h3><pre>py -3 --version
mkdir ${input}, ${src}, ${out}
py -3 -m venv .venv</pre>
 <div class="downloads">${download('source',Oficina[lang].names.script)}${download('orders.csv')}</div>
 <p>${t('Coloque programa.py em codigo e orders.csv em entrada. Dentro da pasta do projeto, execute o bloco abaixo. No Windows, substitua .venv/bin/python por .venv/Scripts/python.exe na primeira linha e faça a mesma troca na última, mantendo ../ no início.','Place program.py in src and orders.csv in input. From the project folder, run these commands. On Windows, replace .venv/bin/python with .venv/Scripts/python.exe in both commands, preserving ../ on the last line.')}</p>
 <pre>.venv/bin/python ${src}/${script} ${input}/orders.csv
cd ${src}
../.venv/bin/python ${script} ../${input}/orders.csv</pre>
 <p>${t('As duas chamadas devem mostrar o mesmo pedido. Os dois pontos sobem uma pasta. O caminho até o interpretador usa o ambiente virtual sem exigir ativação.','Both runs should show the same order. Two dots mean one folder up. Calling the environment’s interpreter directly avoids a separate activation step.')}</p></details>`
 }
 function illustration(item){
  if(item.visual==='basket')return '<div class="basket">'+['book','pencil_case','backpack'].map((name,j)=>`<div>${basketArt(j)}<span>${t(['Livro','Estojo','Mochila'][j],['Book','Pencil case','Backpack'][j])}<b>${CaseFormat.money([70,50,80][j],lang)}</b></span></div>`).join('')+'</div>'
  if(item.visual==='folders')return `<div class="folders"><b>/farol</b><span>└─ ${Oficina[lang].names.input}</span><span>　 ├─ orders.csv</span><span>　 └─ items.csv</span></div>`
  return ''
 }

 function extra(d){
  const {n,i}=d
  if(n===2&&i===1){
   const choices=[2,6,0,3]
   return `<div class="trace"><b>${t('Qual regra decide o resultado?','Which rule decides the result?')}</b>
   <div class="picks">${choices.map((x,j)=>`<button data-trace="status" data-pick="${j}" aria-pressed="${!j}">${farolData.orders[x].order_id}</button>`).join('')}</div><div class="traceResult" aria-live="polite">${trace('status',0)}</div></div>`
  }
  if(n===3&&i===1)return `<div class="trace"><b>${t('Qual código você quer procurar?','Which ID should we look for?')}</b>
   <div class="picks">${[1001,1002,1003,9999].map((x,j)=>`<button data-trace="scan" data-pick="${j}" aria-pressed="${j===2}">${x}</button>`).join('')}</div><div class="traceResult" aria-live="polite">${trace('scan',2)}</div></div>`
  if(n===4&&i===2)return `<div class="trace"><label>${t('Teste a regra de preço da loja','Try the store’s price rule')} <input id="samplePrice" inputmode="decimal" type="text" value="12.505" maxlength="18"></label><div class="traceResult" aria-live="polite">${trace('price','12.505')}</div></div>`
  if(n===5&&i===1)return `<div class="trace"><b>${t('Qual comparação passa nos três casos?','Which comparison works in all three cases?')}</b><div class="picks"><button data-trace="limit" data-pick="0" aria-pressed="true">&lt;</button><button data-trace="limit" data-pick="1" aria-pressed="false">≤</button></div><div class="traceResult" aria-live="polite">${trace('limit',0)}</div></div>`
  return ''
 }
 function trace(kind,k){
  if(kind==='price'){
   if(!/^[0-9]{1,12}(\.[0-9]{1,2})?$/.test(k))return t('Preço recusado. Experimente 12.50, sem o símbolo de moeda.','Invalid price. Try 12.50 without a currency symbol.')
   const [a,b='']=k.split('.')
   return `<b>${Number(a+b.padEnd(2,'0'))} ${t('centavos','cents')}</b>`
  }
  if(kind==='limit'){
   return [3,4,5].map(day=>{
    const onTime=k?day<=4:day<4
    return `<span class="${onTime===(day<=4)?'good':'bad'}">${t('Dia ','Day ')+day} · ${onTime?t('no prazo','on time'):Oficina[lang].names.late} ${onTime===(day<=4)?'✓':'×'}</span>`
   }).join('')+'<small>'+t('O prazo é dia 4. No Python, escreva ≤ como <=.','The due date is the 4th. In Python, write ≤ as <=.').replace('<=','&lt;=')+'</small>'
  }
  if(kind==='scan')return [1001,1002,1003].map((x,j)=>`<span class="${j===k?'good':''}">${x} ${j<k?'×':j===k?'✓':'—'}</span>`).join('')+'<small>'+t('Comparações feitas','Comparisons')+' · '+Math.min(3,k+1)+(k===3?t(' · ausente',' · absent'):'')+'</small>'
  const o=farolData.orders[[2,6,0,3][k]]
  const logic=t(['Cancelado. A data vazia não muda essa decisão.','Sem cancelamento e sem entrega. Está em aberto.','Chegou no dia combinado. Conta como pontual.','Chegou depois do dia combinado. Houve atraso.'],['Canceled. The blank date does not change that.','No cancellation or delivery. Still open.','Received on the due date. Counts as on time.','Received after the due date. Late.'])
  return `<code>status("${o.canceled}", "${o.due_on}", "${o.delivered_on}")</code><small>${logic[k]}</small>`
 }


 function panel(d){
 const {item,choice,n,i}=d
 const file=item.choices?.[choice]?.[1]||item.file||'orders.csv'
 const choices=item.choices?`<label class="runnerArgs">${t('Pasta de trabalho e argumento','Working directory and argument')}<select id="pyArgs">${item.choices.map(([cwd,arg],j)=>`<option value="${j}" ${choice===j?'selected':''}>${cwd}　 ·　 ${arg}</option>`).join('')}</select></label>`:''
 const view=(n>1||i>0)&&Oficina[lang].files[file]?`<details class="fileRead"><summary>${t('Ver dados de','Preview')} ${file}</summary><pre>${safe(Oficina[lang].files[file])}</pre></details>`:''
 const review=item.memo?`<label class="msg">${t('Suas anotações','Your notes')}<textarea id="pyNotes" rows="4" maxlength="3000">${safe(get(item.memo+lang))}</textarea></label>`:''
 const delivery=item.delivery?`<section class="handoff"><h3>${t('Arquivos do projeto','Project files')}</h3><div class="downloads">${download('source',Oficina[lang].names.script)+download('tests',Oficina[lang].names.test)+download(Oficina[lang].names.batch)+download(Oficina[lang].names.corrected)+download(Oficina[lang].names.invalid)+download('report',t('relato.txt','report.txt'))}</div><details><summary>${t('Revisar sua decisão','Review your decision')}</summary><p>${fieldCases[1][2+lang]}</p></details></section>`:''
 return `${choices}${view}
 <div class="workbench">
 <div class="codeHead"><b><span aria-hidden="true">&gt;_</span> ${Oficina[lang].names.script}</b><div>${btn('undo',t('Restaurar código','Reset code'))}${download('source','.py')}</div></div>
 ${CaseFormat.draftNotice(d.source,lang)}<div class="codeMount"><textarea aria-label="Python" autocapitalize="off" spellcheck="false">${safe(d.source)}</textarea></div>
 <div class="runline">${btn('run',`<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="M3 2 16 9 3 16Z"/></svg>${t('Executar','Run')}`,'action')}<span class="shortcut">Ctrl / ⌘ + Enter</span>${btn('hint',t('Dica','Hint'))}</div>
 <div class="terminal"><div class="resultHead"><b>${t('Resultado','Output')}</b>${item.check?`<label><input type="checkbox" id="checkExercise" checked> ${t('Verificar resposta','Check answer')}</label>`:''}</div><div class="pyResult" role="status" aria-live="polite">${t('Execute para ver o que o programa imprime.','Run the program to see its output.')}</div></div>
 </div>
 <div class="recovery" hidden></div><div class="hintBox take" hidden>${item.tip}</div>
 <p class="explain">${item.explain||''}</p>
 ${item.solution?`<details class="deeper"><summary>${t('Ver solução','View solution')}</summary><pre>${safe(item.solution)}</pre>${btn('solution',t('Abrir no editor','Open in editor'))}</details>`:''}
 ${review}${item.local?localGuide():''}${delivery}`
 }
 function page(key,crumbs){
 const d=data(key),{n,i,list,item}=d
 const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${j===n?'aria-current="page"':''}><span>${u.id}</span>${unitText(u)[0]}</a>`).join('')
 const trail=list.map((x,j)=>`<button data-py-step="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${x.label}</button>`).join('')
 const prev=i?`<button data-py-step="${i-1}">← ${list[i-1].label}</button>`:`<a href="${courseLink(n?units[n-1].id:'P01')}">← ${n?t('Anterior','Previous'):'P01'}</a>`
 const next=i<3?`<button class="action" data-py-step="${i+1}">${t('Continuar','Continue')} →</button>`:`<a class="action" href="${n<6?courseLink(units[n+1].id):url('grade')}">${n<6?unitText(units[n+1])[0]:t('Voltar à grade','Back to curriculum')} →</a>`
 return crumbs+`<div class="study farol pythonCourse" data-py="${key}" style="--tone:var(--tone1)">
 <aside>${workshopArt}<div class="sideTitle">${t('Python na loja Farol','Python at Farol')}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-code">${t('Ver no mapa','Show on map')} ↗</a></aside>
 <article><div class="kicker">${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</div><h1 tabindex="-1">${unitText(units[n])[0]}</h1>
 <div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson sections')}">${trail}</div>
 ${skillGuide(key)}<section class="activity">
 <h2>${item.title}</h2><p>${item.body}</p>${illustration(item)}${extra(d)}
 ${n===1?`<div class="gitArea">${GitLab[lang].panel(i,gitState)}</div><p>${item.explain}</p>${GitLab[lang].local(i)}`:panel(d)}
 </section>
 <div class="travel">${prev}${next}</div>
 <details class="deeper"><summary>${t('Como funciona esta aula?','How does this lesson work?')}</summary>
 <p>${t('Reveja o projeto','Review project')} ${relatedUnit('P01')}. ${t('O Python roda só no navegador. A primeira execução carrega cerca de 17 MB. Cada tentativa recebe arquivos novos e até 7 segundos de execução após a inicialização. Use print para mostrar o que descobriu.','Python runs entirely in your browser. The first run loads about 17 MB. Each attempt gets fresh files and up to 7 seconds after startup. Use print to display your results.')}</p>
 <p>${t('Para testar seu próprio código, desmarque “Verificar resposta”. O terminal do computador e o Git são práticas separadas. O editor aceita a biblioteca padrão disponível no Pyodide e não acessa seus arquivos locais. Não cole senhas nem chaves de acesso. Para sair do editor com o teclado, pressione Esc e depois Tab.','Clear “Check answer” to run your own code. The local shell and Git exercises are separate. The editor supports the standard library available in Pyodide and has no access to your local files. Don’t paste passwords or API keys. To leave the editor, press Esc then Tab.')}</p>
 <div class="downloads">${download('orders.csv')+download('items.csv')}<a href="python/NOTICE.txt" target="_blank" rel="noopener">${t('Licenças','Licenses')}</a></div></details>
 <div class="saved">${Learning.labNotice(saved)}</div>
 </article></div>`
 }


 function dispose(){
  runId++
  if(cancel)cancel()
  cancel=null
  editor?.destroy()
  editor=null
  active=null
  generated={}
 }
 function mount(){
  dispose()
  const root=document.querySelector('.pythonCourse')
  if(!root){PythonRunner.release();return}
  const d=active=data(root.dataset.py)
  if(!d.item.code){PythonRunner.release();return}
  const parent=$('.codeMount')
  const changed=source=>{
   d.source=source
   set(d.slot,source)
   if(cancel)cancel()
   if(!saved)$('.saved').textContent=t('Rascunho temporário nesta aba.','Temporary draft in this tab.')
   if(d.hasOutput){
    $('.pyResult').textContent=t('Código alterado. Execute de novo para conferir.','Code changed. Run again to check.')
    d.hasOutput=false
    generated={}
   }
  }
  const plain=parent.querySelector('textarea')
  plain.oninput=()=>changed(plain.value)
  plain.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute()}}
  PythonRunner.load('editor').then(()=>{
   if(active!==d)return
   const focused=document.activeElement===plain
   parent.replaceChildren()
   editor=window.createPythonEditor(parent,d.source,t('Código Python','Python code'),changed,execute)
   if(focused)editor.line(1)
  }).catch(()=>{if(active===d)parent.replaceChildren(plain)})
 }
 function show(response){
  const el=$('.pyResult')
  if(response.kind!=='done'){
   el.textContent=response.kind==='timeout'?t('Interrompido após 7 segundos. Confira se o laço tem uma saída.','Stopped after 7 seconds. Check that your loop can end.'):response.kind==='stopped'?t('Execução interrompida. Seu código continua no editor.','Stopped. Your code is still in the editor.'):t('Não foi possível iniciar o Python. Confira se o pacote foi extraído por inteiro e se o navegador aceita WebAssembly. Tente novamente.','Python could not start. Check that the package was fully extracted and the browser supports WebAssembly. Try again.')
   return
  }
  const r=response.result
  const out=`<pre>${safe(r.out||(!r.error?t('O programa terminou sem imprimir nada.','The program finished without output.') :''))}</pre>`
  if(r.error){
   const help={
    SyntaxError:t('Confira aspas, parênteses e os dois pontos antes de um bloco.','Check quotes, parentheses and the colon before a block.'),
    IndentationError:t('Alinhe os comandos do mesmo bloco. Use quatro espaços para recuar.','Align statements in the same block. Indent by four spaces.'),
    NameError:t('O nome existe antes deste ponto? O Python diferencia maiúsculas e minúsculas.','Was the name defined earlier? Python is case-sensitive.'),
    TypeError:t('Confira os tipos. Texto entre aspas e números têm comportamentos diferentes.','Check the types. Quoted text and numbers behave differently.'),
    FileNotFoundError:t('Confira a pasta de partida e o nome do CSV.','Check the working folder and CSV filename.'),
    ZeroDivisionError:t('Antes de dividir, confira se a quantidade do grupo é zero.','Check for an empty group before dividing.'),
    AssertionError:active.item.tip,
    KeyError:t('Veja se a chave existe e se o nome está escrito como no cabeçalho.','Check the key against the header.'),
    OverflowError:t('A saída tem um limite. Tente imprimir apenas as primeiras linhas.','Output is limited. Try printing only the first few rows.')
   }
   active.line=r.line
   el.innerHTML=out+`<div class="reason retry"><b>${safe(r.error)}</b> ${r.line?btn('line',t('Linha ','Line ')+Number(r.line)):''}<pre>${safe(r.detail)}</pre>${help[r.error]||active.item.tip}</div>`
  }else{
   generated=r.files||{}
   const base=r.pass===false&&active.item.baseline&&r.out.trim()===active.item.baseline
   const msg=base?active.item.baselineText:r.pass===true?t('Todos os testes passaram.','All tests passed.'):r.pass===false?t('O código rodou, mas um teste falhou. ','Your code ran, but a test failed. ')+active.item.tip:t('Execução concluída.','Finished running.')
   el.innerHTML=out+`<div class="reason ${base?'take':r.pass===false?'retry':'yes'}">${msg}${r.hint&&!base?'<pre>'+safe(r.hint)+'</pre>':''}</div>`+
    Object.entries(generated).filter(([name])=>[Oficina[lang].names.accepted,Oficina[lang].names.errors,Oficina[lang].names.ordersFile].includes(name)).map(([name,body])=>`<details class="outFile"><summary>${name}</summary><pre>${safe(body)}</pre>${download(name)}</details>`).join('')
  }
 }
 function execute(){
  if(cancel){cancel();return}
  const d=active
  if(!d?.item.code)return
  const id=++runId,run=$('[data-tool="run"]'),initial=run.innerHTML
  const [cwd,arg]=d.item.choices?.[d.choice]||['/farol','orders.csv']
  run.textContent=t('■ Parar','■ Stop')
  $('.pyResult').textContent=t('Preparando o Python no navegador…','Starting Python in your browser…')
  generated={}
  Learning.mark(d.key,2)
  const checks=$('#checkExercise')?.checked?d.item.check:'',source=d.source
  const record=Learning.assess(d.key,d.i)
  cancel=PythonRunner.launch({source,checks,args:[arg],cwd,files:Oficina[lang].files},response=>{
   if(id!==runId||d!==active)return
   if(response.kind==='ready'){$('.pyResult').textContent=t('Executando…','Running…');return}
   cancel=null
   d.hasOutput=true
   run.innerHTML=initial
   if(checks&&response.kind==='done'&&source===d.source)record(response.result.pass===true&&!response.result.error)
   show(response)
   if(response.kind==='done'&&run.matches(':focus'))$('.terminal').scrollIntoView({block:'nearest'})
  })
 }
 function saveFile(key){
  const content={
    source:[Oficina[lang].names.script,active.source],tests:[Oficina[lang].names.test,Oficina[lang].tests],git:[Oficina[lang].names.script,GitLab[lang].script],ignore:['.gitignore',GitLab[lang].ignore],
    report:[t('relato.txt','report.txt'),[t('Análise do lote','Batch review'),get('review'+lang),fieldCases[1][lang],get('handoff'+lang)].join('\n\n')]
  }
  const [name,body]=content[key]||[key,Oficina[lang].files[key]??generated[key]]
  if(typeof body!=='string')return
  const a=document.createElement('a')
  a.download=name
  a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),4000)
 }
 function switchPart(i){
   set(active.key,String(i))
   render()
   $('.kicker').scrollIntoView({block:'start'})
   $('h1').focus({preventScroll:true})
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('.pythonCourse button')
  if(!active||!b)return
  const {tool,file,pyStep}=b.dataset
  if(b.dataset.trace){
   b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
   $('.traceResult').innerHTML=trace(b.dataset.trace,+b.dataset.pick)
   return
  }
  if(pyStep!==undefined)return switchPart(+pyStep)
  if(file)return saveFile(file)
  if(tool==='run')execute()
  if(tool==='line')editor?.line(active.line)
  if(tool==='hint'){
   const box=$('.hintBox')
   box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden))
   if(!box.hidden)box.scrollIntoView({block:'nearest'})
  }
  if(tool==='undo'||tool==='solution'){
   const value=tool==='undo'?active.original:active.item.solution
   if(active.source!==value){
    const backup=active.source
    const replace=s=>{
     if(editor)editor.replace(s)
     else{const a=$('.codeMount textarea');a.value=s;a.oninput()}
    }
    replace(value)
    const note=$('.recovery')
    note.hidden=false
    note.innerHTML=btn('recover',t('Desfazer alteração','Undo change'))
    note.querySelector('button').onclick=()=>{replace(backup);note.replaceChildren();note.hidden=true}
   }
   $('.workbench').scrollIntoView({block:'nearest'})
  }
  if(tool==='gitStep'||tool==='gitReset'){
   const k='git'+active.i
   gitState[k]=tool==='gitStep'?(gitState[k]||0)+1:0
   if(!active.i&&tool==='gitReset')for(let i=0;i<5;i++)gitState['pick'+i]=false
   $('.gitArea').innerHTML=GitLab[lang].panel(active.i,gitState)
   const next=$('[data-tool="gitStep"]')||$('[data-tool="gitReset"]')
   const ok=active.i?!$('[data-tool="gitStep"]'):!!$('.gitArea .reason.yes')
   Learning.assess(active.key,active.i)(ok)
   next.focus({preventScroll:true})
  }
 })
 document.addEventListener('change',e=>{
   if(!active||!e.target.closest('.pythonCourse'))return
   if(e.target.id==='pyArgs'){
    set('choice'+active.id,e.target.value)
    render()
    $('#pyArgs').focus({preventScroll:true})
   }
   if(e.target.dataset.gitFile!==undefined){
    gitState['pick'+e.target.dataset.gitFile]=e.target.checked
    $('.gitlab .reason')?.remove()
   }
 })
 document.addEventListener('input',e=>{if(active&&e.target.id==='samplePrice')$('.traceResult').innerHTML=trace('price',e.target.value);if(active&&e.target.id==='pyNotes'){
   set(active.item.memo+lang,e.target.value)
   if(active.key==='P02')Learning.assess('P02','notes')(!!(get('review'+lang).trim()&&get('handoff'+lang).trim()))
  }})
 return {page,mount,topics}
})()

