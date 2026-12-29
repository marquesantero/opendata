import {el,button} from '../dom.mjs'
import {stage} from './learning-ui.mjs'

// Each version gets a fresh interpreter/database. No program is run on mount.
export function mount(b,{state,lang,t,signal}){
  const python=b.language==='python'
  const {node,view,summary,controls}=stage(b,t,reset)
  const run=button(t('Executar as duas','Run both'),()=>execute([0,1]),'btn')
  const stop=button(t('Parar','Stop'),()=>{interrupt();summary.textContent=t('Execução interrompida.','Execution stopped.');run.focus()})
  const labels=['A','B']
  let token=0,cancel
  state.versions??=[...b.versions]
  state.results??=[null,null]
  const inputs=[],outputs=[],buttons=[]
  const title=python?'Python':'SQL · DuckDB'
  node.insertBefore(el('p','benchGuide',b.prompt),controls)
  controls.classList.add('options')
  controls.append(run,stop,el('small','',t('Rascunho temporário, sem nota.','Temporary scratchpad, ungraded.')))
  for(const [i,label] of labels.entries()){
    const input=el('textarea')
    input.value=state.versions[i]
    input.rows=Math.min(14,Math.max(5,...b.versions.map(s=>s.split('\n').length+1)))
    input.spellcheck=false
    input.maxLength=12000
    input.setAttribute('aria-label',title+' · '+label)
    input.oninput=()=>{
      interrupt()
      state.versions[i]=input.value
      state.results[i]=null
      draw()
    }
    const out=el('pre','trialOutput')
    out.tabIndex=0
    out.setAttribute('role','region')
    out.setAttribute('aria-label',t('Saída ','Output ')+label)
    const single=button(t('Executar ','Run ')+label,()=>execute([i]))
    const copy=button(t('Copiar para ','Copy to ')+labels[1-i],()=>{
      const target=inputs[1-i]
      target.value=input.value
      target.oninput()
      target.focus()
    })
    inputs.push(input)
    outputs.push(out)
    buttons.push(single,copy)
    view.append(el('div','trial',el('strong','',label+' · '+title),input,el('div','options',single,copy),out))
  }
  function difference(left,right){
    const a=left.text.split('\n'),b=right.text.split('\n')
    let line=0
    while(line<a.length&&a[line]===b[line])line++
    if(line===a.length&&line===b.length)return t('Confira os tipos dos valores. O texto é igual, mas os resultados diferem.','Check the value types. The text looks the same but the results differ.')
    for(const [i,lines] of [a,b].entries()){
      if(line>=lines.length)continue
      const start=lines.slice(0,line).join('\n')+(line?'\n':'')
      const end=lines.slice(line+1)
      outputs[i].replaceChildren(start,el('mark','',lines[line]),end.length?'\n'+end.join('\n'):'')
    }
    return t('A primeira diferença está na linha ','The first difference is on line ')+(line+1)+'.'
  }
  function draw(){
    const [a,b]=state.results
    outputs.forEach((out,i)=>{
      const r=state.results[i]
      out.hidden=!r
      out.textContent=r?.text||t('Sem saída','No output')
      out.classList.toggle('fault',!!r?.error)
    })
    if(a?.error||b?.error){
      summary.textContent=t('Confira o erro na versão ','Check the error in version ')+labels[a?.error?0:1]+'.'
    }else if(a&&b){
      summary.textContent=a.partial||b.partial?t('A saída foi truncada. Reduza a amostra para comparar.','Output was truncated. Compare a smaller sample.'):
        !a.text&&!b.text?t('Nenhuma versão imprimiu um resultado. Use print para conferir os valores.','Neither version printed a result. Use print to inspect the values.'):
        a.key===b.key?t('As saídas coincidem para esta entrada. Experimente outro caso.','The outputs match for this input. Try another case.'):
        difference(a,b)
    }else summary.textContent=a||b?t('Execute a outra versão para comparar.','Run the other version to compare.'):''
  }
  function busy(active){
    stop.hidden=!active
    for(const btn of [run,...buttons])btn.disabled=active
  }
  function interrupt(){
    token++
    cancel?.()
    cancel=null
    busy(false)
  }
  function reset(){
    interrupt()
    state.versions=[...b.versions]
    state.results=[null,null]
    inputs.forEach((input,i)=>{input.value=b.versions[i]})
    draw()
    summary.textContent=t('Exemplos restaurados.','Examples restored.')
  }
  async function evaluate(source){
    if(!source.trim())return {error:true,text:t('Escreva algo antes de executar.','Enter some code before running.')}
    if(python){
      const reply=await new Promise(done=>{
        cancel=PythonRunner.launch({source,files:{},args:[],checks:'',english:lang==='en'},e=>{if(e.kind!=='ready')done(e)})
      })
      const r=reply.result
      if(!r)throw Error(reply.kind)
      if(r.error)return {error:true,text:[r.error,r.detail].filter(Boolean).join(' · ')}
      return {text:r.out,key:r.out}
    }
    cancel=()=>SqlEngine.stop()
    const reply=await SqlEngine.run({sql:source,setup:'',files:{}})
    if(reply.kind!=='stopped')SqlEngine.stop()
    const r=reply.result
    if(!r){
      if(!reply.message)throw Error(reply.kind)
      return {error:true,text:reply.message}
    }
    const rows=r.rows.slice(0,50)
    const text=[r.columns,...rows].map(row=>row.map(v=>v===null?'NULL':v).join('    ')).join('\n')
    return {text,key:JSON.stringify([r.columns,rows]),partial:r.count>rows.length}
  }
  async function execute(indices){
    if(run.disabled||signal.aborted)return
    const stamp=++token
    const current=()=>!signal.aborted&&token===stamp
    const trigger=document.activeElement
    busy(true)
    stop.focus({preventScroll:true})
    for(const i of indices)state.results[i]=null
    draw()
    summary.textContent=t('Preparando o ambiente…','Preparing the runtime…')
    try{
      const {prepare}=await import('./scripts.mjs')
      if(!current())return
      await prepare(b.language+'/runner.js')
      for(const i of indices){
        if(!current())return
        summary.textContent=t('Executando ','Running ')+labels[i]+'…'
        const result=await evaluate(state.versions[i])
        if(!current())return
        cancel=null
        state.results[i]=result
        draw()
      }
    }catch(e){
      if(current())summary.textContent=e.message==='timeout'?t('Tempo esgotado. Revise o código e tente de novo.','Timed out. Check your code and try again.'):t('Não foi possível executar. Tente novamente.','Could not run the code. Try again.')
    }finally{
      if(current()){
        const returnFocus=document.activeElement===stop
        cancel=null
        busy(false)
        if(returnFocus)trigger?.focus({preventScroll:true})
      }
    }
  }
  signal.addEventListener('abort',()=>{
    interrupt()
    if(python&&typeof PythonRunner!=='undefined')PythonRunner.release()
  },{once:true})
  busy(false)
  draw()
  return node
}
