import {el,button,status,feedback} from '../dom.mjs'

const scripts=new Map()
function prepare(language){
  if(!scripts.has(language))scripts.set(language,new Promise((resolve,reject)=>{
    const script=el('script')
    script.src=language==='sql'?'sql/runner.js':'python/runner.js'
    script.onload=()=>resolve()
    script.onerror=()=>{scripts.delete(language);script.remove();reject(Error('runner'))}
    document.head.append(script)
  }))
  return scripts.get(language)
}
export function mount(b,{t,state,signal,report,lang}){
  const python=b.type==='python'
  const field=el('textarea')
  field.value=state.source??b.starter
  field.spellcheck=false
  field.rows=Math.max(5,b.starter.split('\n').length+1)
  field.setAttribute('aria-label',python?'Python':'SQL')
  const out=el('pre','terminal'),message=status(),hint=el('details','reveal',el('summary','',t('Dica','Hint')),el('p','',b.hint))
  const run=button(t('Executar','Run'),execute,'btn')
  const reset=button(t('Restaurar exemplo','Reset example'),()=>{field.value=b.starter;field.oninput();field.focus()})
  let cancel
  signal.addEventListener('abort',()=>{
    cancel?.()
    if(python&&typeof PythonRunner!=='undefined')PythonRunner.release()
    if(!python&&typeof SqlEngine!=='undefined')SqlEngine.stop()
  },{once:true})
  function draw(){
    out.textContent=state.output??''
    out.hidden=!out.textContent
    message.replaceChildren()
    if(state.output!==undefined)feedback(message,state.passed,state.passed?b.feedback:b.hint,t)
  }
  field.oninput=()=>{
    state.source=field.value
    delete state.output
    report(false)
    draw()
  }
  async function execute(){
    const source=field.value
    run.disabled=reset.disabled=field.readOnly=true
    out.hidden=true
    message.className='response'
    message.textContent=t('Executando no navegador…','Running in your browser…')
    try{
      await prepare(b.type)
      if(signal.aborted)return
      const reply=python?await new Promise(done=>{
        cancel=PythonRunner.launch({source,files:{},args:[],checks:'',english:lang==='en'},event=>{
          if(event.kind!=='ready')done(event)
        })
      }):await SqlEngine.run({sql:source,setup:b.setup,files:{}})
      if(signal.aborted)return
      const r=reply.result
      if(!r&&!reply.message)throw Error('runtime')
      if(!r||r.error){
        state.output=reply.message||[r.error,r.detail].filter(Boolean).join(' · ')
        report(false)
      }else{
        state.output=python?r.out.trim():[r.columns,...r.rows].map(row=>row.join('    ')).join('\n')
        report(python?state.output===b.expected:JSON.stringify(r.rows)===JSON.stringify(b.expected))
      }
      draw()
    }catch{
      if(!signal.aborted)message.textContent=t('A execução foi interrompida. Tente novamente.','Execution was interrupted. Try again.')
    }finally{
      cancel=null
      run.disabled=reset.disabled=field.readOnly=false
    }
  }
  draw()
  return el('section','editor',el('h2','',b.title),field,el('div','options',run,reset),out,message,hint)
}
