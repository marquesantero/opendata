import {el,button,status,feedback} from '../dom.mjs'
import {validProgram,validRow,variables,expressions,conditions,lines,execute,expected,check,maxSteps,maxDepth,maxLines} from './algorithm-model.mjs'

function restore(source,b){
  try{
    const {row,need,program,cursor}=JSON.parse(source)
    if(validRow(row)&&validProgram(program)&&Number.isInteger(need)&&need>=1&&need<=(b.task==='group'?4:1)
      &&Number.isInteger(cursor)&&cursor>=0&&cursor<=maxSteps+1)return {row,need,program,cursor}
  }catch{ /* A new or discarded draft starts with the lesson example. */ }
  return {row:b.row,need:b.need,program:structuredClone(b.program),cursor:0}
}
const initial=op=>({set:['set','pos','one'],if:['if','free',[],[]],while:['while','inside',[]],return:['return','zero']})[op]
export function mount(b,{t,state,report,signal}){
  const names={
    pos:t('posição','position'),run:t('contagem','count'),zero:'0',one:'1',
    next:t('posição + 1','position + 1'),more:t('contagem + 1','count + 1'),
    start:t('posição − contagem + 1','position − count + 1'),
    inside:t('a posição existe','position is in range'),free:t('está livre','it is free'),
    taken:t('está ocupado','it is taken'),enough:t('contagem ≥ pedido','count ≥ request'),
    set:t('Atribuir','Assign'),if:t('Se','If'),while:t('Enquanto','While'),return:t('Devolver','Return')
  }
  const goals={
    inspect:t('Devolva 1 se o primeiro armário estiver livre ou 0 se estiver ocupado.','Return 1 if the first locker is free or 0 if it is taken.'),
    count:t('Conte os armários livres. Devolva o total, mesmo que seja zero.','Count the free lockers. Return the total, even if it is zero.'),
    first:t('Devolva o número do primeiro armário livre. Se todos estiverem ocupados, devolva 0.','Return the number of the first free locker. Return 0 if all are taken.'),
    group:t('Encontre o primeiro trecho de armários livres lado a lado que atenda ao pedido. Devolva o número do primeiro armário desse trecho ou 0 se não houver espaço.','Find the first stretch of adjacent free lockers that fits the request. Return its starting number, or 0 if no stretch fits.')
  }
  let {row,need,program,cursor}=restore(state.source,b)
  const group=b.task==='group'
  let frames,nodes,timer=null
  const undo=[],redo=[]
  const root=el('section','algorithm')
  if(b.title)root.append(el('h3','',b.title))
  root.append(el('p','',goals[b.task]))
  const deck=el('div','lockerDeck'),memory=el('dl','algoMemory'),explain=el('div','algoExplain')
  explain.setAttribute('role','status')
  const stage=el('div','lockerRoom')
  function select(keys,value,label,onchange){
    const input=el('select')
    input.setAttribute('aria-label',label)
    for(const k of keys)input.add(new Option(names[k]??k,k))
    input.value=value
    input.onchange=()=>onchange(input.value)
    return input
  }
  const size=select(['1','2','3','4','5','6','7','8'],row.length,t('Armários','Lockers'),v=>{
    row=row.padEnd(Number(v),'.').slice(0,Number(v))
    inputChanged()
  })
  const request=select(['1','2','3','4'],need,t('Pedido','Request'),v=>{need=Number(v);inputChanged()})
  const config=el('div','lockerConfig',el('label','',t('Armários','Lockers'),size))
  if(group)config.append(el('label','',t('Pedido','Request'),request))
  config.append(button(t('Fileira original','Original row'),()=>{row=b.row;need=b.need;inputChanged()}))
  const help=el('p','algoTip',t('Clique em uma porta para alternar entre livre e ocupada. O cadeado indica ocupação.','Click a door to switch between free and taken. A padlock means the locker is taken.'))
  const range=el('input'),position=el('span')
  range.type='range'
  range.min=0
  range.setAttribute('aria-label',t('Passo da execução','Execution step'))
  range.oninput=()=>go(Number(range.value))
  const watch=el('select','watchLine')
  const follow=button(t('Próxima passagem','Next visit'),()=>{
    const hit=nextVisit()
    if(hit>=0)go(hit)
  },'nextVisit')
  const watchInfo=el('span','watchInfo')
  watchInfo.setAttribute('role','status')
  const monitor=el('details','watchPanel',el('summary','',t('Acompanhar uma linha','Follow a line')),
    el('p','algoTip',t('Escolha uma linha para pausar a reprodução sempre que ela for executada. Você também pode ir direto à próxima passagem.','Choose a line to pause playback each time it runs. You can also jump directly to its next visit.')),
    el('div','watchTools',el('label','',t('Pausar após','Pause after'),watch),follow,watchInfo))
  watch.onchange=()=>{pause();updateWatch()}
  function observed(f){
    return watch.value!==''&&f.line===Number(watch.value)&&f.kind!=='limit'&&f.kind!=='cycle'
  }
  function nextVisit(){
    return frames.findIndex((f,i)=>i>cursor&&observed(f))
  }
  function updateWatch(){
    const selected=Number(watch.value)
    follow.disabled=nextVisit()<0
    const matched=frames.filter(observed)
    const visits=frames.slice(0,cursor+1).filter(observed).length
    watchInfo.textContent=!selected?'':!matched.length?t('Esta linha não é alcançada nesta execução.','This line is never reached in this run.'):
      t('Passagens','Visits')+' · '+visits+' / '+matched.length
  }
  function instruction([op,a,b]){
    return op==='set'?names[a]+' ← '+names[b]:names[op]+' '+names[a]
  }
  function pseudocode(items,indent=''){
    const rows=[]
    for(const node of items){
      const [op,,yes,no]=node
      rows.push(indent+instruction(node))
      if(op!=='while'&&op!=='if')continue
      const nested=indent+'    '
      rows.push(...pseudocode(yes,nested))
      if(op==='if'&&no.length){
        rows.push(indent+t('Senão','Else'))
        rows.push(...pseudocode(no,nested))
      }
      rows.push(indent+(op==='if'?t('Fim do Se','End If'):t('Fim do Enquanto','End While')))
    }
    return rows.length?rows:[indent+t('(sem instruções)','(no instructions)')]
  }
  function loadWatch(){
    const previous=watch.value
    watch.replaceChildren(new Option(t('Sem pausa automática','No automatic pause'),''))
    nodes.forEach((node,i)=>watch.add(new Option((i+1)+' · '+instruction(node),String(i+1))))
    watch.value=Number(previous)<=nodes.length?previous:''
    monitor.hidden=!nodes.length
  }
  const back=button(t('Voltar','Back'),()=>go(cursor-1),'algoBack')
  const step=button(t('Avançar','Step'),()=>go(cursor+1),'btn algoStep')
  const end=button(t('Ir ao fim','Go to end'),()=>go(frames.length-1),'algoEnd')
  const reset=button(t('Reiniciar','Restart'),()=>go(0),'algoReset')
  const play=button('',()=>{
    if(timer!==null){pause();save();return}
    if(cursor===frames.length-1)seek(0)
    timer=setInterval(()=>{
      if(signal.aborted||!root.isConnected){pause();return}
      seek(cursor+1)
      if(cursor===frames.length-1||observed(frames[cursor]))pause()
      save()
    },950)
    play.textContent=t('Pausar','Pause')
  },'algoPlay')
  function pause(){
    clearInterval(timer)
    timer=null
    play.textContent=t('Reproduzir','Play')
  }
  pause()
  signal.addEventListener('abort',pause,{once:true})
  const occupy=button(t('Reservar o trecho','Reserve this stretch'),()=>{
    const first=frames[cursor].value-1
    row=row.slice(0,first)+'#'.repeat(need)+row.slice(first+need)
    inputChanged()
  },'reserve')
  stage.append(config,deck,help,memory,explain,occupy,el('div','algoScrub',range,position),
    el('div','algoTransport',back,step,play,end,reset),monitor)
  const trace=el('tbody')
  const history=el('details','algoHistory',el('summary','',t('Histórico da execução','Execution history')),
    el('div','scrollTable',el('table','',el('thead','',el('tr','',...[t('Passo','Step'),t('Instrução','Instruction'),t('Posição','Position'),t('Contagem','Count')].map(h=>el('th','',h)))),trace)))
  const code=el('div','algoCode')
  const revert=button(t('Desfazer','Undo'),()=>travel(undo,redo),'algoUndo')
  const repeat=button(t('Refazer','Redo'),()=>travel(redo,undo),'algoRedo')
  const original=button(t('Restaurar exemplo','Restore starter'),()=>edit(()=>{program=structuredClone(b.program)}))
  if(!b.program.length)original.textContent=t('Limpar programa','Clear program')
  const tryRow=button(t('Executar nesta fileira','Run on this row'),()=>{
    go(0)
    stage.scrollIntoView({block:'start'})
    play.focus({preventScroll:true})
    play.click()
  },'tryRow')
  const preview=el('pre','algoText')
  const download=button(t('Baixar pseudocódigo (.txt)','Download pseudocode (.txt)'),()=>{
    const file=el('a')
    file.download=t('armarios.txt','lockers.txt')
    const content=goals[b.task]+'\n\n'+preview.textContent+'\n'
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
    file.href=url
    file.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  },'algoDownload')
  const listing=el('details','algoListing',el('summary','',t('Ler como pseudocódigo','Read as pseudocode')),
    el('p','algoTip',t('O recuo indica quais instruções fazem parte de cada caminho ou repetição. O arquivo inclui o enunciado e o programa atual.','Indentation shows which instructions belong to each branch or loop. The file contains the task and your current program.')),preview,download)
  const verify=button(t('Testar algoritmo','Test algorithm'),grade,'btn algoVerify')
  const result=status(),tests=el('div','algoTests')
  const guide=el('details','algoGuide',el('summary','',t('Como montar o programa','How to build a program')))
  for(const line of [
    t('Escolha + Instrução no ponto em que quer acrescentar um passo. As setas movem uma linha dentro do mesmo trecho. Excluir uma condição remove também as linhas dentro dela. Desfazer recupera a edição.','Choose + Instruction where you want to add a step. Arrows move a line within its section. Deleting a condition also removes its contents. Undo restores your edit.'),
    t('Atribuir (←) guarda o valor da direita no nome à esquerda. A posição começa sem valor. O primeiro armário é o de número 1.','Assign (←) stores the value on the right in the name on the left. Position starts unset. The first locker is number 1.'),
    t('Se escolhe um dos dois caminhos. Enquanto volta à pergunta depois de executar as linhas dentro dele. Devolver encerra o programa inteiro com a resposta escolhida.','If chooses one of two paths. While repeats the test after its body runs. Return ends the entire program with the selected answer.'),
    t('Você pode usar até 24 linhas e três níveis de condições. A execução para após 120 instruções ou ao repetir a mesma linha com a mesma memória.','Use up to 24 lines and three levels of conditions. Execution stops after 120 instructions or on revisiting the same line with the same memory.')
  ])guide.append(el('p','',line))
  root.append(stage,history,el('div','algoTools',el('h3','',t('Seu programa','Your program')),revert,repeat,original),guide,code,
    el('div','algoCheck',el('div','algoActions',tryRow,verify),result,tests),listing)
  function save(pass=state.passed??false){
    state.source=JSON.stringify({program,row,need,cursor})
    report(pass)
  }
  function describe(f){
    const n=nodes[f.line-1],prefix=f.line?t('Linha ','Line ')+f.line+' · ':''
    const ok=t('sim','yes'),no=t('não','no')
    switch(f.kind){
      case 'begin':return program.length?t('Avance para executar a primeira linha. Um traço indica que o valor ainda não foi definido.','Step forward to run line one. A dash means the value has not been set yet.'):t('Seu programa está vazio. Comece em + Instrução.','Your program is empty. Start with + Instruction.')
      case 'set':return prefix+names[n[1]]+' ← '+names[n[2]]+'  ·  '+t('Novo valor','New value')+' '+f.value
      case 'while':case 'if':return prefix+names[n[1]]+'? '+(f.value?ok:no)+(f.kind==='while'&&!f.value?t('. A repetição terminou.','. The loop is over.'):'')
      case 'return':return prefix+t('Resposta','Answer')+' '+f.value+'. '+(f.value===expected(b.task,row,need)?t('Confere nesta fila.','Correct for this row.'):t('Nesta fila, esperávamos ','For this row we expected ')+expected(b.task,row,need)+'.')
      case 'bounds':return prefix+t('Não há armário na posição ','No locker at position ')+f.value+t('. Confira se a posição existe antes de olhar a porta.','. Check that the position is in range before looking at a door.')
      case 'unset':return prefix+t('Falta definir ','Set ')+names[f.value]+t('. Coloque uma atribuição antes desta linha.',' before this line using Assign.')
      case 'cycle':return prefix+t('A memória é a mesma do passo ','Memory is unchanged since step ')+f.value+t('. O programa voltaria sempre aqui. Qual valor deveria mudar?','. The program would keep coming back here. Which value should change?')
      case 'limit':return prefix+t('Pausa de segurança após 120 instruções. Confira o que muda a condição de parada.','Stopped after 120 instructions. Check what changes the stopping condition.')
      case 'missing':return t('O programa terminou sem resposta. Inclua Devolver no caminho que ficou sem saída.','The program ended without an answer. Add Return to the path that has no result.')
    }
  }
  function drawRow(){
    size.value=row.length
    request.value=need
    deck.replaceChildren(...Array.from(row,(ch,i)=>{
      const door=button('',()=>{
        row=row.slice(0,i)+(ch==='.'?'#':'.')+row.slice(i+1)
        inputChanged()
        deck.children[i].focus({preventScroll:true})
      },'locker '+(ch==='.'?'vacant':'taken'))
      door.setAttribute('aria-label',t('Armário ','Locker ')+(i+1)+' · '+(ch==='.'?t('livre','free'):t('ocupado','taken')))
      door.setAttribute('aria-pressed',String(ch==='#'))
      door.append(el('b','',String(i+1)),el('span','handle'))
      return door
    }))
  }
  function seek(index){
    cursor=Math.min(frames.length-1,Math.max(index,0))
    const f=frames[cursor],before=frames[cursor-1]??f
    const match=f.kind==='return'&&f.value===expected(b.task,row,need)
    const selected=match&&f.value>0&&['first','group'].includes(b.task)
    occupy.hidden=!(group&&selected)
    ;[...deck.children].forEach((door,i)=>{
      door.classList.toggle('assigned',selected&&i+1>=f.value&&i+1<f.value+need)
      if(f.pos===i+1)door.setAttribute('aria-current','step')
      else door.removeAttribute('aria-current')
    })
    memory.replaceChildren(...['pos','run','answer'].map(key=>{
      const now=key==='answer'?(f.kind==='return'?f.value:null):f[key]
      const prior=before[key]
      const changed=key!=='answer'&&prior!==now
      const value=el('dd','')
      if(changed)value.append(el('small','',(prior??'—')+' → '))
      value.append(String(now??'—'))
      return el('div',changed?'changed':'',el('dt','',key==='answer'?t('Resposta','Answer'):names[key]),value)
    }))
    explain.textContent=describe(f)
    explain.classList.toggle('problemStep',cursor===frames.length-1&&!match)
    position.textContent=Math.min(cursor,maxSteps)+' / '+Math.min(frames.length-1,maxSteps)
    range.setAttribute('aria-valuetext',position.textContent)
    range.value=cursor
    step.disabled=end.disabled=cursor===frames.length-1
    back.disabled=reset.disabled=cursor===0
    for(const item of code.querySelectorAll('[data-line]'))item.classList.toggle('executed',Number(item.dataset.line)===f.line)
    updateWatch()
    if(history.open)drawTrace()
  }
  function go(i){pause();seek(i);save()}
  function drawTrace(){
    trace.replaceChildren(...frames.slice(0,cursor+1).map((f,i)=>el('tr','',el('td','',button(f.kind==='limit'?t('Fim','End'):String(i),()=>{go(i);range.focus()})),
      el('td','',describe(f)),el('td','',String(f.pos??'—')),el('td','',String(f.run??'—')))))
  }
  history.ontoggle=()=>{if(history.open)drawTrace()}
  function compute(at=0){
    pause()
    nodes=[...lines(program).keys()]
    listing.hidden=!nodes.length
    preview.textContent=pseudocode(program).join('\n')
    loadWatch()
    frames=execute(program,row,need)
    range.max=frames.length-1
    seek(at)
  }
  function clearResult(){
    result.className='response'
    result.replaceChildren()
    tests.replaceChildren()
  }
  function inputChanged(){
    drawRow()
    compute()
    save()
  }
  function travel(from,to){
    to.push(program)
    program=from.pop()
    changed()
  }
  function remember(){
    undo.push(structuredClone(program))
    if(undo.length>40)undo.shift()
    redo.length=0
  }
  function edit(change,target){
    remember()
    change()
    changed(target)
  }
  function changed(target){
    clearResult()
    drawCode()
    watch.value=''
    compute()
    save(false)
    const line=nodes.indexOf(target)+1
    if(!target&&document.activeElement!==document.body)return
    const focus=code.querySelector('[data-line="'+line+'"] select')??code.querySelector('.algoAdd')
    focus?.focus({preventScroll:true})
    focus?.scrollIntoView({block:'nearest'})
  }
  function drawCode(){
    revert.disabled=!undo.length
    repeat.disabled=!redo.length
    const ids=lines(program)
    function section(items,depth,path){
      const list=el('div','algoSection')
      items.forEach((node,i)=>{
        const [op,a,b,c]=node,line=ids.get(node)
        const label=t('Linha ','Line ')+line
        const row=el('div','algoLine',el('span','lineNo',String(line)))
        row.dataset.line=line
        const fields=el('div','algoFields')
        function field(opts,k,name){
          const picker=select(opts,node[k],label+' · '+name,v=>{
            remember()
            node[k]=v
            revert.disabled=false
            repeat.disabled=true
            clearResult()
            compute()
            save(false)
          })
          fields.append(picker)
        }
        if(op==='set'){
          field(variables,1,t('variável','variable'))
          fields.append(el('strong','','←'))
          field(expressions,2,t('valor','value'))
        }else{
          fields.append(el('strong','',names[op]))
          if(op==='return')field(expressions,1,t('resposta','answer'))
          else field(conditions,1,t('condição','condition'))
        }
        const tools=el('div','lineTools')
        const move=delta=>edit(()=>{items.splice(i,1);items.splice(i+delta,0,node)},node)
        for(const [icon,name,action,disabled] of [
          ['↑',t('Subir','Move up'),()=>move(-1),!i],
          ['↓',t('Descer','Move down'),()=>move(1),i===items.length-1],
          ['×',t('Excluir','Delete'),()=>edit(()=>items.splice(i,1),items[i+1]??items[i-1]),false]
        ]){
          const control=button(icon,action)
          control.title=name+' · '+label
          control.setAttribute('aria-label',control.title)
          control.disabled=disabled
          tools.append(control)
        }
        row.classList.add('op-'+op)
        row.append(fields,tools)
        list.append(row)
        if(op==='while'||op==='if'){
          const body=el('div','algoBody')
          const branch=(name,children)=>{
            body.append(el('strong','branchName',name),section(children,depth+1,label+' · '+name))
          }
          branch(op==='while'?t('Repetir','Repeat'):t('Sim','Yes'),b)
          if(op==='if')branch(t('Não','No'),c)
          list.append(body)
        }
      })
      const add=select(depth===maxDepth?['set','return']:['set','if','while','return'],'',t('Adicionar em ','Add to ')+path,op=>{
        const node=initial(op)
        edit(()=>items.push(node),node)
      })
      add.add(new Option(ids.size===maxLines?t('Limite de linhas','Line limit'):t('+ Instrução','+ Instruction'),''),0)
      add.options[0].disabled=true
      add.value=''
      add.disabled=ids.size===maxLines
      add.className='algoAdd'
      list.append(add)
      return list
    }
    code.replaceChildren(section(program,0,t('programa principal','main program')))
  }
  function grade(){
    pause()
    clearResult()
    if(!program.length){
      feedback(result,false,t('Escolha + Instrução para começar seu programa.','Choose + Instruction to start your program.'),t)
      save(false)
      return
    }
    const outcome=check(program,b.task)
    if(outcome.last){
      const {row:example,need:n,answer,last}=outcome
      const info=Array.from(example,ch=>ch==='.'?t('livre','free'):t('ocupado','taken')).join(', ')
      const issue=last.kind==='return'?t('Seu programa devolveu ','Your program returned ')+last.value+'. ':describe(last)+' '
      feedback(result,false,issue+t('Esperávamos ','We expected ')+answer+'. '+b.hint,t)
      tests.append(el('p','',info+(group?t(' · Pedido ',' · Request ')+n:'')),button(t('Ver onde falhou','Show the failure'),()=>{
        row=example
        need=n
        drawRow()
        compute(maxSteps+1)
        save()
        explain.tabIndex=-1
        stage.scrollIntoView({block:'start'})
        explain.focus({preventScroll:true})
      }))
    }else{
      feedback(result,true,b.feedback+' '+t('Casos verificados','Cases checked')+' · '+outcome.tested+'.',t)
    }
    save(!outcome.last)
  }
  drawRow()
  drawCode()
  compute(cursor)
  return root
}
