import {el,button,status} from '../dom.mjs'
import {sqlFiles} from '../sql-data.mjs'
import {CaseFormat} from '../join.mjs'
import {prepare} from './scripts.mjs'
import {download} from './lab.mjs'
import {tabs,setupFor,sources,external,visual} from './sql-inputs.mjs'
import {details,listing,prose,preview,result,compare,matches,errorText} from './query-results.mjs'

const columns=`SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'main'
ORDER BY table_name, ordinal_position;`

export function mount(b,ctx){
  const {t,lang,state,signal,report,mode,source}=ctx
  const free=mode==='lab',timed=!!b.actions,stress=b.scenario==='report'
  const box=el('div','workshop queryDesk')
  const input=el('textarea'),surface=el('div','codeSurface',input)
  const message=status(),output=el('div','queryOutput'),options=el('div','options')
  const check=Object.assign(el('input'),{type:'checkbox',checked:state.verify??true})
  const run=button('',()=>busy?cancel():execute(),'btn')
  run.dataset.sql='run'
  const timeline=el('ol','queryTimeline')
  const history=details(t('Consultas desta etapa','Queries in this step'))
  const plain=button(t('Editor simples','Plain editor'),toggle)
  plain.hidden=true
  let editor,busy=false,job=0,controller,live=false,turn=0,session='A',previous,upload,conn
  let inserting=false
  let sql=timed?b.starter:state.source??b.starter
  const balances=[],recent=[]
  const label=()=>timed?(b.actions[turn]?.[0]??t('Recomeçar','Restart')):stress&&check.checked?
    t('Testar nos três cenários','Test all three scenarios'):t('Executar','Run')
  function lock(value){
    busy=value
    ctx.onBusy?.(busy)
    run.textContent=busy?t('Parar','Stop'):label()
    for(const field of [check,upload,conn])if(field)field.disabled=busy
    for(const btn of box.querySelectorAll('button:not([data-sql=run])')){
      if(!busy&&btn.hasAttribute('data-locked')){btn.disabled=false;delete btn.dataset.locked}
      if(busy&&!btn.disabled){btn.disabled=true;btn.dataset.locked=''}
    }
  }
  function clear(){
    output.replaceChildren()
    message.className='response'
    message.textContent=t('Execute a consulta para ver o resultado aqui.','Run the query to see the result here.')
  }
  function cancel(){
    job++
    controller?.abort()
    if(typeof SqlEngine!=='undefined')SqlEngine.stop()
    live=false
    if(signal.aborted)return
    clear()
    if(timed)restart()
    lock(false)
    message.textContent=errorText({kind:'stopped'},b,t)
  }
  signal.addEventListener('abort',()=>{editor?.destroy();cancel()},{once:true})
  function change(value){
    if(value===sql)return
    if(busy&&!inserting)cancel()
    sql=value
    if(!timed)state.source=sql
    clear()
    if(!timed)report(false)
  }
  function replace(value,remember=true,alternative=false){
    if(value===sql){
      state.alternative=alternative
      return
    }
    if(remember){
      previous=[sql,state.alternative]
      restore.hidden=false
    }
    state.alternative=alternative
    inserting=true
    try{
      if(editor)editor.replace(value)
      else{input.value=value;change(value)}
    }finally{inserting=false}
  }
  function open(value,alternative){
    replace(value,true,alternative)
    surface.scrollIntoView({block:'nearest'})
  }
  const restore=button(t('Recuperar consulta anterior','Restore previous query'),()=>open(...previous))
  restore.hidden=true
  const reset=button(timed?t('Reiniciar sessões','Reset sessions'):t('Restaurar consulta','Reset query'),()=>timed?restart():replace(b.starter))
  Object.assign(input,{value:sql,rows:Math.max(5,sql.split('\n').length+1),spellcheck:false})
  input.setAttribute('aria-label','SQL')
  input.oninput=()=>change(input.value)
  input.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();execute()}
  }
  async function toggle(){
    if(editor){
      editor.destroy()
      editor=null
      input.value=sql
      surface.replaceChildren(input)
      input.focus()
      plain.textContent=t('Realçar código','Highlight code')
      return
    }
    try{
      await prepare('sql/editor.js')
      if(signal.aborted||editor)return
      const node=el('div')
      editor=window.createSqlEditor(node,sql,'SQL',change,execute)
      const scroller=node.querySelector(".cm-scroller")
      if(scroller){
        scroller.tabIndex=0
        scroller.setAttribute("role","region")
        scroller.setAttribute("aria-label",t("Área de rolagem da consulta","Scrollable SQL editor"))
      }
      surface.replaceChildren(node)
      plain.hidden=false
      plain.textContent=t('Editor simples','Plain editor')
    }catch{plain.hidden=true}
  }
  function drawTurns(){
    timeline.replaceChildren(...b.actions.map(([title],i)=>{
      const line=el('li','',el('b','',(i+1)+' · '+title),el('span','',balances[i]?.join(' / ')??'—'))
      if(turn===i)line.setAttribute('aria-current','step')
      return line
    }))
  }
  function restart(){
    if(typeof SqlEngine!=='undefined')SqlEngine.stop()
    live=false
    if(timed){
      turn=0
      balances.length=0
      drawTurns()
      replace(b.actions[0][2],false)
    }
    clear()
    run.textContent=label()
    message.textContent=t('Base reiniciada. Você pode começar de novo.','Database reset. You can start again.')
  }
  function remember(text,r,alternative){
    const entry=details(text.trim().split('\n')[0].slice(0,56)+' · '+r.count,listing(text),
      button(t('Abrir no editor','Open in editor'),()=>open(text,alternative),'portalLink'),
      preview({columns:r.columns,rows:r.rows.slice(0,12)},t))
    recent.unshift(entry)
    if(recent.length>8)recent.pop()
    history.replaceChildren(history.firstChild,...recent)
    history.hidden=false
  }
  async function execute(file){
    if(busy||signal.aborted)return
    if(timed&&turn===b.actions.length){restart();return}
    if(!sql.trim()&&!file){message.textContent=t('Escreva uma consulta antes de executar.','Enter a query first.');return}
    clear()
    lock(true)
    const request=++job
    const active=()=>request===job&&!signal.aborted
    controller=new AbortController()
    let timer,phase='unsupported'
    message.textContent=t('Preparando o banco de dados…','Setting up the database…')
    try{
      const dataset=ctx.dataset?.()
      if(dataset?.error){
        message.className='response retry'
        message.textContent=dataset.error
        return
      }
      await prepare('sql/runner.js')
      if(!active())return
      if(b.loader&&!source.pack){
        phase='api'
        message.textContent=t('Buscando as duas listas…','Fetching both lists…')
        timer=setTimeout(()=>controller.abort(),25000)
        const pack=await b.loader(controller.signal,!!source.local)
        clearTimeout(timer)
        if(!active())return
        pack.time=source.local?t('Cópia de 27/12/2026','Dec 27, 2026 snapshot'):CaseFormat.timestamp(new Date(),Number(lang==='en'))
        source.pack=pack
        inputs.refresh()
      }
      phase='file'
      const imported=file?await ctx.fileData(file):null
      if(!active())return
      phase='error'
      const pack=source?.pack
      const apiExpected=pack&&[[[pack.states,pack.cities]],[[pack.cities,pack.cities]],pack.expected,pack.review][ctx.step]
      const submitted=imported?imported.sql+'\nSELECT * FROM imported LIMIT 20;':sql
      const alternative=!!b.moreSQL&&(state.alternative||sql.trim()===b.moreSQL.trim())
      const verify=check.checked&&sql!==b.inspect&&!free
      const testing=stress&&verify
      const scenarios=testing?b.scenariosSQL:[['','',null]]
      let passed=true
      for(const [name,extra,expected] of scenarios){
        const connection=timed?b.actions[turn][1]:session
        const resume=timed?turn>0:free&&live
        const response=await SqlEngine.run({session:connection,resume,playground:free,
          sql:submitted,setup:dataset?.setup??[setupFor(b,state.intact),pack?.sql,extra].filter(Boolean).join('\n'),
          files:dataset?.files??(resume?imported?.files:{...sqlFiles,...pack?.files,...imported?.files})},
          ()=>{if(active())message.textContent=t('Executando…','Running…')+' '+name})
        if(!active())return
        if(response.kind!=='result'){
          if(response.kind!=='error')restart()
          else if(free)live=true
          message.className='response retry'
          message.replaceChildren(prose((name?name+' · ':'')+errorText(response,b,t)))
          if(response.message)output.append(listing(response.message))
          return
        }
        const r=response.result
        live=true
        if(testing){
          const ok=matches(expected,r,submitted,b)
          passed=passed&&ok
          const total=ok?' · '+CaseFormat.money(r.rows.reduce((sum,row)=>sum+row[2],0),Number(lang==='en')):''
          const view=details((ok?'✓ ':'△ ')+name+total,result(r,ctx))
          view.classList.add('queryScenario')
          if(!ok){view.open=true;view.append(compare(b,r,submitted,expected,t))}
          output.append(view)
        }else if(timed){
          const ok=matches(b.actions[turn][3],r,submitted,b)
          if(ok){
            balances.push(r.rows[0])
            turn++
            drawTurns()
            if(turn<b.actions.length)replace(b.actions[turn][2],false)
          }
          const done=turn===b.actions.length
          message.replaceChildren(el('strong','',t('Sessão ','Session ')+connection+' · '),ok?(done?
            t('As duas sessões já veem o depósito.','Both sessions can see the deposit now.'):
            t('O próximo comando já está no editor.','The next command is ready in the editor.')):prose(b.hint))
          message.className='response'+(done?' right':ok?'':' retry')
          output.append(result(r,ctx))
          report(done)
        }else{
          if(imported)replace('SELECT * FROM imported LIMIT 20;')
          output.append(result(r,ctx))
          remember(submitted,r,alternative)
          if(verify){
            const target=state.intact?[]:alternative?b.moreExpected:dataset?.expected??apiExpected??b.expected
            const feedback=compare(b,r,submitted,target,t)
            message.replaceChildren(feedback)
            if(!mode&&!state.intact&&!alternative)report(matches(target,r,submitted,b))
          }else message.textContent=imported?t('Arquivo importado para a tabela imported.','File loaded into the imported table.'):t('Consulta concluída.','Query complete.')
        }
      }
      if(testing){
        message.className='response '+(passed?'right':'retry')
        message.textContent=passed?t('A consulta passou nos três cenários.','Your query passed all three scenarios.'):
          t('Confira os cenários marcados para revisão.','Review the flagged scenarios.')
        report(passed)
      }
    }catch(error){
      if(active()){
        message.className='response retry'
        message.textContent=errorText({kind:phase},b,t)
        if(phase==='error')output.append(listing(error.message))
      }
    }finally{
      clearTimeout(timer)
      if(active())lock(false)
    }
  }
  if(b.visual)box.append(visual(b,ctx))
  if(ctx.dataset)ctx.resetResult=()=>busy?cancel():clear()
  const inputs=ctx.dataset?{node:details(t('Ver SQL de preparação','View setup SQL'),listing(b.extra))}:b.loader?external(b,ctx,()=>busy?cancel():clear()):sources(b,ctx,state.intact)
  box.append(inputs.node)
  if(free){
    conn=el('select')
    for(const s of ['A','B'])conn.add(new Option(s))
    conn.onchange=()=>{session=conn.value;clear()}
    upload=Object.assign(el('input'),{id:'sqlFile',type:'file',accept:'.csv,.json,.parquet'})
    upload.onchange=()=>{
      const file=upload.files[0]
      upload.value=''
      if(file)execute(file)
    }
    box.append(el('div','bench',el('label','benchField',t('Importar CSV, JSON ou Parquet na tabela imported','Import CSV, JSON or Parquet into imported'),upload),
      el('small','',t('Limite de 16 MB. Cada importação substitui os dados da tabela imported. Os dados ficam no navegador.',
        'Maximum file size is 16 MB. Each import replaces the data in the imported table. Your data stays in this browser.')),
      el('div','options',el('label','benchField',t('Sessão','Session'),conn),
        button(t('Listar colunas','List columns'),()=>open(columns)),
        button(t('Restaurar banco de dados','Reset database'),restart))))
  }
  if(timed){
    drawTurns()
    box.append(el('div','bench',el('small','',t('Saldo / lançamentos','Balance / entries')),timeline))
  }
  if(b.scenario==='audit')box.append(tabs([t('Pedido 1006 sem itens','Order 1006 without items'),t('Dados originais','Original data')],Number(!!state.intact),i=>{
    state.intact=!!i
    inputs.script.textContent=setupFor(b,state.intact)
    execute()
  }))
  if(stress)box.append(details(t('O que muda em cada teste?','What changes in each test?'),...b.scenariosSQL.slice(1).flatMap(([title,q])=>[el('b','',title),listing(q)])))
  const controls=el('div','options',run,reset,download(b.script??(mode||b.test.split('-')[0])+'.sql',()=>sql))
  if(!timed&&!free){
    check.onchange=()=>{state.verify=check.checked;clear();run.textContent=label()}
    controls.append(el('label','benchToggle',check,t('Verificar resposta','Check answer')))
  }
  box.append(el('section','editor',el('div','editorTools',el('strong','','DuckDB SQL'),plain),surface,controls,
    el('small','',t('Executar com Ctrl ou ⌘ + Enter','Run with Ctrl or ⌘ + Enter')),message,output))
  if(b.moreSQL)options.append(button(b.moreLabel||t('Outro exemplo','Another example'),()=>open(b.moreSQL,true)))
  if(b.switchLabel)options.append(button(b.switchLabel,()=>open(b.answer)))
  if(b.inspect)options.append(button(t('Investigar as chaves','Inspect keys'),()=>open(b.inspect)))
  options.append(restore)
  history.hidden=true
  box.append(options,history)
  if(b.hint)box.append(details(t('Dica','Hint'),prose(b.hint)))
  if(b.answer)box.append(details(t('Ver solução','View solution'),listing(b.answer),
    button(t('Abrir no editor','Open in editor'),()=>open(b.answer),'btn')))
  clear()
  run.textContent=label()
  toggle()
  return box
}
