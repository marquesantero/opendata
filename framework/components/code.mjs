import {programPanel,runProgram} from './program.mjs'
import {el,button,status,feedback} from '../dom.mjs'

import {prepare} from './scripts.mjs'
function advice(error,t){
  if(/NameError/.test(error))return t('Confira o nome da função e das variáveis. Python distingue maiúsculas de minúsculas.','Check the function and variable names. Python is case-sensitive.')
  if(/IndentationError/.test(error))return t('Recue as linhas que pertencem à função.','Indent the lines inside the function.')
  if(/SyntaxError/.test(error))return t('Confira os parênteses e os dois-pontos ao fim da linha def.','Check the parentheses and the colon after the function signature.')
  if(/Catalog Error|Binder Error/.test(error))return t('Confira os nomes da tabela e das colunas.','Check the table and column names.')
  if(/Parser Error/.test(error))return t('Confira as vírgulas e a ordem das cláusulas SQL.','Check commas and the order of your SQL clauses.')
  return t('Leia a mensagem acima e revise o exemplo.','Read the message above and check the example.')
}
function checks(b){
  // Only finite arrays and numbers from the compiler enter the worker harness.
  return (b.cases??[]).map((c,i)=>[
    'try:',
    '    _actual = '+b.function+'('+JSON.stringify(c.input)+')',
    'except Exception as _error:',
    '    raise AssertionError("'+i+'|" + type(_error).__name__)',
    'assert _actual == '+c.expected+', "'+i+'|" + repr(_actual)'
  ].join('\n')).join('\n')
}
export function mount(b,ctx){
  const {t,state,signal,report,lang,filesUI}=ctx
  const python=b.type==='python',title=python?'Python':'SQL'
  const field=el('textarea'),host=el('div','codeSurface')
  const out=el('pre','terminal'),message=status(),results=el('div','testCases')
  out.tabIndex=0
  out.setAttribute('aria-label',t('Resultado','Output'))
  const hint=el('details','reveal',el('summary','',t('Dica','Hint')),el('p','',b.hint))
  const run=button(t('Executar','Run'),execute,'btn')
  const reset=button(b.scenarios&&!b.starter?t('Limpar editor','Clear editor'):t('Restaurar exemplo','Reset example'),()=>{
    if(b.scenarios&&!b.starter&&state.source&&!confirm(t('Apagar o programa que você escreveu?','Clear the program you wrote?')))return
    replace(b.starter)
  })
  let editor,cancel,job=0
  function replace(source,undo=true){
    const old=state.source??b.starter
    if(old===source)return
    if(editor)editor.replace(source)
    else{field.value=source;change(source);field.focus()}
    if(undo)filesUI?.remember(()=>replace(old,false))
  }
  function goToLine(line){
    if(editor)return editor.line(line)
    const start=field.value.split('\n').slice(0,line-1).reduce((n,v)=>n+v.length+1,0)
    field.focus()
    field.setSelectionRange(start,start+(field.value.split('\n')[line-1]?.length??0))
  }
  const panel=b.scenarios?programPanel(b,ctx,goToLine):null
  const stop=button(t('Parar','Stop'),()=>{interrupt();message.textContent=t('Execução interrompida.','Execution stopped.')})
  stop.hidden=true
  function busy(active){
    run.disabled=reset.disabled=active
    stop.hidden=!active
  }
  function interrupt(){
    job++
    cancel?.()
    cancel=null
    busy(false)
  }
  signal.addEventListener('abort',()=>{
    interrupt()
    editor?.destroy()
    if(python&&typeof PythonRunner!=='undefined')PythonRunner.release()
    if(!python&&typeof SqlEngine!=='undefined')SqlEngine.stop()
  },{once:true})
  function draw(){
    out.textContent=state.output??''
    out.hidden=!out.textContent
    results.replaceChildren()
    message.replaceChildren()
    if(panel){
      if(state.trials)panel.receive({rows:state.trials},message)
      else panel.draw()
      return
    }
    if(filesUI){
      filesUI.draw(message,results,goToLine)
      return
    }
    if(b.kind){
      if(state.comment){
        const warmup=state.passed&&b.preset?.includes('-warm-')
        feedback(message,state.passed,warmup?b.feedback:state.comment,t)
      }
      return
    }
    if(!state.cases)return
    const failed=state.cases.findIndex(c=>!c.pass)
    const help=state.error?advice(state.error,t):failed>0?b.cases[failed-1].hint:b.hint
    feedback(message,state.passed,state.passed?b.feedback:help,t)
    state.cases.forEach(({pass,actual},i)=>{
      const example=i?b.cases[i-1]:b
      const label=i?example.label:t('Exemplo da aula','Lesson example')
      const item=el('details',pass?'matched':'missed')
      const input=example.input?b.function+'('+JSON.stringify(example.input)+')':null
      item.open=!pass
      item.append(el('summary','',(pass?'✓ ':'× ')+label+(pass?t(' · confere',' · match'):t(' · revise',' · check again'))))
      if(input)item.append(el('code','',input))
      for(const [name,value] of [[t('Esperado','Expected'),example.expected],[t('Obtido','Actual'),actual]]){
        item.append(el('div','caseRow',el('strong','',name),el('code','',String(typeof value==='object'?JSON.stringify(value):value).slice(0,480))))
      }
      results.append(item)
    })
  }
  function change(value){
    if(value===(state.source??b.starter))return
    state.source=value
    invalidate()
  }
  function invalidate(){
    interrupt()
    if(b.preset==='replay'){
      const audit=ctx.records.get('audit:'+lang)
      if(audit){audit.passed=false;delete audit.comment;delete audit.output}
    }
    delete state.runResult
    delete state.artifact
    delete state.comment
    delete state.output
    delete state.trials
    delete state.cases
    report(false)
    draw()
  }
  state.invalidate=invalidate
  signal.addEventListener('abort',()=>{delete state.invalidate},{once:true})
  field.value=state.source??b.starter
  field.spellcheck=false
  field.rows=Math.max(5,b.starter.split('\n').length+1)
  field.setAttribute('aria-label',title)
  field.oninput=()=>change(field.value)
  field.onkeydown=e=>{
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();execute()}
  }
  host.append(field)
  const mode=button(t('Editor simples','Plain editor'),()=>{
    if(editor){
      editor.destroy()
      editor=null
      field.value=state.source??b.starter
      host.replaceChildren(field)
      field.focus()
      mode.textContent=t('Realçar código','Highlight code')
    }else enhance()
  })
  mode.hidden=true
  async function enhance(){
    try{
      await prepare(b.type+'/editor.js')
      if(signal.aborted)return
      const surface=el('div')
      editor=(python?window.createPythonEditor:window.createSqlEditor)(surface,state.source??b.starter,title,change,execute)
      const scroll=surface.querySelector('.cm-scroller')
      if(scroll){
        scroll.tabIndex=0
        scroll.setAttribute('role','region')
        scroll.setAttribute('aria-label',t('Área de rolagem do editor','Scrollable code editor')+' · '+title)
      }
      host.replaceChildren(surface)
      mode.hidden=false
      mode.textContent=t('Editor simples','Plain editor')
    }catch{mode.hidden=true} // Keep the accessible textarea if enhancement fails.
  }
  async function execute(){
    if(run.disabled||signal.aborted)return
    const token=++job,source=state.source??b.starter
    const active=()=>token===job&&!signal.aborted
    if(panel){
      if(!source.trim()){message.textContent=t('Escreva o programa antes de executar. Os dados de entrada já estão disponíveis.','Write your program before running it. The inputs are already available.');return}
      delete state.trials
      panel.draw()
    }
    busy(true)
    results.replaceChildren()
    out.hidden=true
    message.className='response'
    message.textContent=t('Executando no navegador…','Running in your browser…')
    try{
      await prepare(b.type+'/runner.js')
      if(!active())return
      if(panel){
        const result=await runProgram(b,source,ctx,stop=>{cancel=stop})
        if(active())report(panel.receive(result,message))
        return
      }
      if(filesUI){
        const result=await filesUI.execute(source,stop=>{cancel=stop})
        if(!active())return
        state.runResult=result
        state.output=result.output
        if(result.graded)report(result.passed)
        draw()
        return
      }
      if(b.kind){
        const {evaluate}=await import('./evaluate.mjs')
        if(!active())return
        const result=await evaluate(b,ctx,source,active,stop=>{cancel=stop})
        if(!active())return
        Object.assign(state,result)
        report(result.passed)
        draw()
        return
      }
      const cases=[]
      let output='',error=''
      if(python){
        const reply=await new Promise(done=>{
          cancel=PythonRunner.launch({source,files:{},args:[],checks:checks(b),english:lang==='en'},event=>{
            if(event.kind!=='ready')done(event)
          })
        })
        if(!active())return
        const r=reply.result
        if(!r)throw Error('runtime')
        error=r.error?[r.error,r.detail].filter(Boolean).join(' · '):''
        output=error||r.out.trim()
        cases.push({pass:!error&&output===b.expected,actual:output})
        if(cases[0].pass&&b.cases){
          const failure=/^(\d+)\|([\s\S]*)/.exec(r.hint??'')
          for(const [i,c] of b.cases.entries()){
            const pass=r.pass||!!failure&&i<Number(failure[1])
            cases.push({pass,actual:pass?c.expected:failure?.[2]??r.hint??'—'})
            if(!pass)break
          }
        }
      }else{
        cancel=()=>SqlEngine.stop()
        for(const test of [b,...(b.cases??[])]){
          const reply=await SqlEngine.run({sql:source,setup:test.setup,files:{}})
          if(!active())return
          const r=reply.result
          if(!r&&!reply.message)throw Error('runtime')
          if(!r){
            error=output=reply.message
            cases.push({pass:false,actual:error})
            break
          }
          if(!cases.length)output=[r.columns,...r.rows.slice(0,50)].map(row=>row.join('    ')).join('\n')
          const pass=r.count===test.expected.length&&JSON.stringify(r.rows)===JSON.stringify(test.expected)
          cases.push({pass,actual:r.rows.slice(0,50)})
          if(!pass)break
        }
      }
      Object.assign(state,{cases,output,error})
      report(cases.every(c=>c.pass))
      draw()
    }catch{
      if(active())message.textContent=t('A execução foi interrompida. Tente novamente.','Execution was interrupted. Try again.')
    }finally{
      if(active()){cancel=null;busy(false)}
    }
  }
  filesUI?.connect(replace)
  draw()
  enhance()
  return el('section','editor',...(b.title?[el(panel&&!ctx.solo?'h3':'h2','',b.title)]:[]),...(panel?[panel.tools]:[]),el('div','editorTools',el('strong','',b.script??title),mode),host,el('div','options',run,stop,reset,...(panel?[panel.download]:[])),out,message,results,...(panel?[panel.display,...panel.help]:filesUI?[]:[hint]))
}
