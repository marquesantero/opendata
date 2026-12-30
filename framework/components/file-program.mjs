import {el,button,feedback} from '../dom.mjs'
import {mount as editor} from './code.mjs'
import {mount as prose} from './reading.mjs'
import {download} from './lab.mjs'
import {trace} from './python-trace.mjs'

function listing(text){
  const pre=el('pre','tree',text)
  pre.tabIndex=0
  return pre
}

function advice(error,t){
  return {
    SyntaxError:t('Confira aspas, parênteses e os dois pontos antes de um bloco.','Check quotes, parentheses and the colon before a block.'),
    IndentationError:t('Alinhe os comandos do mesmo bloco. Use quatro espaços para recuar.','Align statements in the same block. Indent by four spaces.'),
    NameError:t('O nome existe antes deste ponto? O Python diferencia maiúsculas e minúsculas.','Was the name defined earlier? Python is case-sensitive.'),
    TypeError:t('Confira os tipos. Texto entre aspas e números têm comportamentos diferentes.','Check the types. Quoted text and numbers behave differently.'),
    FileNotFoundError:t('Confira a pasta de trabalho e o nome do arquivo, incluindo a extensão.','Check the working directory and the file name, including the extension.'),
    ZeroDivisionError:t('Antes de dividir, confira se a quantidade do grupo é zero.','Check for an empty group before dividing.'),
    KeyError:t('Confira se a chave existe no registro. Compare a grafia, inclusive as maiúsculas.','Check that the record contains this key. Spelling and capitalization must match.'),
    OverflowError:t('A saída tem um limite. Tente imprimir apenas as primeiras linhas.','Output is limited. Try printing only the first few rows.')
  }[error]
}

export function mount(b,ctx){
  const {t,lang,state}=ctx
  const box=el('div','workshop fileProgram')
  const preview=el('details','reveal'),undo=el('div','options')
  undo.hidden=true
  const current=()=>state.source??b.starter
  const tools=el('div','options',download(b.script,current),el('small','',t('Executar com Ctrl ou ⌘ + Enter','Run with Ctrl or ⌘ + Enter')))
  const check=el('input')
  Object.assign(check,{type:'checkbox',checked:state.verify??true})
  if(b.assessed)tools.prepend(el('label','benchToggle',check,t('Verificar resposta','Check answer')))
  check.onchange=()=>{state.verify=check.checked;state.invalidate()}
  if(b.trace)box.append(trace(b,ctx))
  function file(){
    const name=b.choices?.[state.choice??0]?.[1]??b.preview
    preview.replaceChildren(el('summary','',t('Ver dados de ','Preview ')+name),listing(b.files[name]),download(name,b.files[name]))
  }
  if(b.choices){
    const picker=el('select')
    b.choices.forEach(([cwd,arg],i)=>picker.add(new Option(cwd+' · '+arg,String(i))))
    picker.value=String(state.choice??0)
    picker.onchange=()=>{state.choice=Number(picker.value);file();state.invalidate()}
    box.append(el('label','argPicker',t('Pasta de trabalho e argumento','Working directory and argument'),picker))
  }
  if(b.preview)file()
  const hint=()=>prose({type:'text',body:b.hint})
  const solution=el('details','reveal',el('summary','',t('Ver solução','View solution')))
  const filesUI={
    connect(replace){
      if(b.solution)solution.append(listing(b.solution),button(t('Abrir no editor','Open in editor'),()=>{
        replace(b.solution)
        box.querySelector('.editor').scrollIntoView({block:'nearest'})
      },'btn'))
    },
    remember(restore){
      undo.hidden=false
      undo.replaceChildren(button(t('Desfazer alteração','Undo change'),()=>{
        restore()
        undo.replaceChildren()
        undo.hidden=true
      }))
    },
    async execute(source,cancel){
      const [cwd,arg]=b.choices?.[state.choice??0]??['/farol','orders.csv']
      const graded=b.assessed&&check.checked
      const response=await new Promise(resolve=>cancel(PythonRunner.launch({
        source,files:b.files,args:b.args??[arg],cwd,english:lang==='en',checks:graded?b.check:''
      },event=>{if(event.kind!=='ready')resolve(event)})))
      if(response.kind!=='done')return {error:response.kind==='timeout'?
        t('Interrompido após 7 segundos. Confira se o laço tem uma saída.','Stopped after 7 seconds. Check that your loop can end.'):
        t('Não foi possível iniciar o Python. Confira se o navegador aceita WebAssembly e tente novamente.','Python could not start. Check that your browser supports WebAssembly and try again.')}
      const r=response.result
      return {graded,passed:graded&&r.pass===true&&!r.error,output:r.out||(!r.error?t('O programa terminou sem imprimir nada.','The program finished without output.'):''),
        error:r.error,detail:r.detail,line:r.line,hint:r.hint,files:r.files}
    },
    draw(message,results,goToLine){
      const r=state.runResult
      message.className='response'
      if(!r){
        message.textContent=t('Execute para ver o que o programa imprime.','Run the program to see its output.')
        return
      }
      if(r.error){
        message.append(el('strong','',r.error))
        if(r.line)message.append(button(t('Linha ','Line ')+r.line,()=>goToLine(r.line),'portalLink'))
        if(r.detail)message.append(listing(r.detail))
        if(r.graded!==undefined)message.append(advice(r.error,t)??hint())
        return
      }
      if(r.graded){
        feedback(message,r.passed,r.passed?t('Todos os testes passaram.','All tests passed.'):t('O código rodou, mas um teste falhou.','Your code ran, but a test failed.'),t)
        if(!r.passed)message.append(hint())
        if(r.hint)message.append(listing(r.hint))
      }else message.textContent=t('Execução concluída.','Finished running.')
      for(const name of b.outputs){
        const data=r.files?.[name]
        if(typeof data==='string')results.append(el('details','reveal generatedFile',el('summary','',name),listing(data),download(name,data)))
      }
    }
  }
  box.append(...(b.preview?[preview]:[]),tools,editor({...b,type:'python'},{...ctx,filesUI}),undo,
    el('details','reveal',el('summary','',t('Dica','Hint')),hint()))
  if(b.solution)box.append(solution)
  return box
}
