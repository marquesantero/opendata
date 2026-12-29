import {el,button,feedback} from '../dom.mjs'

// The existing Python runner executes this script in a disposable worker. No expected
// results enter Python. Limit the trace separately from the worker's hard deadline.
const driver=String.raw`
import io, json, sys, traceback, contextlib, reprlib
from pathlib import Path
payload = json.loads(Path('exercise.json').read_text())
class StepLimit(BaseException): pass
class OutputLimit(BaseException): pass
class Buffer(io.StringIO):
    def write(self, s):
        if self.tell() + len(s) > 2048:
            raise OutputLimit()
        return super().write(s)

def run(values):
    scope = dict(zip(payload['names'], values))
    buf = Buffer()
    frames = []
    count = 0
    last = None
    result = {}
    def snapshot(line):
        watch = {}
        for key, val in scope.items():
            if key.startswith('_') or len(watch) >= 10:
                continue
            watch[key[:36]] = [type(val).__name__[:20], reprlib.repr(val)[:90]]
        frames.append([line, watch, buf.getvalue()[-180:]])
    def track(frame, event, arg):
        nonlocal count, last
        if frame.f_code is not code:
            return None
        if event in ('line', 'return'):
            if last and len(frames)<61:
                snapshot(last)
            last = frame.f_lineno
            count += 1
            if count > 1500:
                raise StepLimit()
        return track
    try:
        snapshot(0)
        code = compile(payload['source'], 'exercise.py', 'exec')
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
            try:
                sys.settrace(track)
                exec(code, scope)
            finally:
                sys.settrace(None)
    except BaseException as exc:
        lines = [f.lineno for f in traceback.extract_tb(exc.__traceback__) if f.filename == 'exercise.py']
        result.update(error=type(exc).__name__, detail=str(exc)[:180], line=getattr(exc,'lineno',None) or (lines[-1] if lines else last))
    result.update(output=buf.getvalue().strip(), frames=frames, more=count>61)
    return result

rows = [run(v) for v in payload['cases']]
# Keep multibyte reports below the runner's file limit, even for long loops.
while len(json.dumps(rows,ensure_ascii=False).encode())>90000:
    longest = max(rows,key=lambda r:len(r['frames']))
    if not longest['frames']:
        break
    longest['frames'].pop()
    longest['more'] = True
Path(payload['report']).write_text(json.dumps(rows,ensure_ascii=False))
`
const literal=v=>Array.isArray(v)?'['+v.map(literal).join(', ')+']':v===null?'None':v===true?'True':v===false?'False':JSON.stringify(v)
export const assignments=(b,i)=>b.inputs.map((name,k)=>name+' = '+literal(b.scenarios[i].values[k])).join('\n')

export async function runProgram(b,source,ctx,onCancel){
  const english=ctx.lang==='en'
  const report=english?'accepted.json':'aceitos.json'
  const task={source:driver,english,checks:'',args:[],files:{'exercise.json':JSON.stringify({
    names:b.inputs,source,cases:b.scenarios.map(c=>c.values),report
  })}}
  const reply=await new Promise(done=>onCancel(PythonRunner.launch(task,e=>{if(e.kind!=='ready')done(e)})))
  if(!reply.result?.files?.[report])return {issue:reply.kind}
  const rows=JSON.parse(reply.result.files[report])
  if(!Array.isArray(rows)||rows.length!==b.scenarios.length)throw Error('report')
  return {rows:rows.map((r,i)=>({...r,pass:!r.error&&r.output===b.scenarios[i].expected.trim()}))}
}

function explain(r,t){
  const messages={
    SyntaxError:t('Confira aspas, parênteses e os dois-pontos que abrem um bloco. Confira também a linha anterior.','Check quotes, parentheses and the colon that starts a block. Check the previous line too.'),
    NameError:t('Procure a primeira vez que esse nome recebe um valor. Confira a grafia e as maiúsculas.','Find where this name first gets a value. Check the spelling and capitalization.'),
    IndentationError:t('Alinhe as instruções do mesmo bloco. Use quatro espaços para entrar em um bloco.','Align lines in the same block. Indent by four spaces to start a block.'),
    TypeError:t('Confira os tipos no passo anterior. Há um número entre aspas?','Check the types in the previous step. Is a number in quotes?'),
    ValueError:t('Confira o conteúdo antes de converter. Uma string vazia não representa um inteiro.','Check the contents before converting. An empty string does not represent an integer.'),
    IndexError:t('A primeira posição é 0. A última fica uma unidade antes do tamanho da lista.','The first index is 0. The last is one less than the list length.'),
    StepLimit:t('O programa passou de 1.500 passos. Veja se a condição do laço pode mudar e se todos os caminhos avançam.','The program exceeded 1,500 steps. Can the loop condition change? Check that every path moves forward.'),
    OutputLimit:t('A saída passou de 2.048 caracteres. Veja se o print deveria ficar fora do laço.','Output exceeded 2,048 characters. Check whether print belongs outside the loop.')
  }
  return Object.hasOwn(messages,r.error)?messages[r.error]:t('Confira os valores usados nessa linha.','Check the values used on this line.')
}

export function programPanel(b,{state,t},goTo){
  const picker=el('select'),data=el('pre','programData'),display=el('div','programDisplay')
  b.scenarios.forEach((s,i)=>picker.add(new Option((i+1)+' · '+s.label,String(i))))
  picker.value=String(state.selectedCase??0)
  const top=el('div','programInput',el('label','',t('Dados de entrada','Input data'),picker),data)
  const tools=el('div','programLab',el('p','',b.prompt),top)
  const source=()=>state.source??b.starter
  const download=button(t('Baixar programa','Download program'),()=>{
    const a=el('a')
    a.download=t('programa.py','program.py')
    a.href=URL.createObjectURL(new Blob([data.textContent+'\n\n'+source()+'\n'],{type:'text/plain;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  })
  function draw(){
    const i=picker.selectedIndex
    data.textContent=assignments(b,i)
    display.replaceChildren()
    download.disabled=!source().trim()
    const rows=state.trials
    if(!rows)return
    const row=rows[i]
    const tabs=el('div','options caseTabs')
    rows.forEach((r,j)=>{
      const choice=button((r.pass?'✓ ':'× ')+(j+1),()=>{picker.selectedIndex=j;picker.onchange();display.querySelectorAll('.caseTabs button')[j].focus()})
      choice.setAttribute('aria-label',(r.pass?t('Acertou','Passed'):t('Rever','Review'))+' '+(j+1)+' · '+b.scenarios[j].label)
      choice.setAttribute('aria-pressed',String(j===i))
      tabs.append(choice)
    })
    display.append(tabs,el('strong','',b.scenarios[i].label),el('pre','programData',data.textContent))
    if(row.error){
      const where=row.line?t(' na linha ',' on line ')+row.line:''
      display.append(el('p','fault',row.error+where+(row.detail?' · '+row.detail:'')),el('p','',explain(row,t)))
      if(row.line)display.append(button(t('Ir à linha ','Go to line ')+row.line,()=>goTo(row.line),'jumpLine'))
    }else if(!row.pass)display.append(el('p','',b.scenarios[i].hint))
    const comparison=el('div','programPair')
    for(const [label,value] of [[t('Sua saída','Your output'),row.output||t('Sem saída','No output')],[t('Saída esperada','Expected output'),b.scenarios[i].expected]]){
      comparison.append(el('div','',el('strong','',label),el('pre','',value)))
    }
    display.append(comparison)
    if(row.frames.length<2)return
    const code=source().split('\n'),stage=el('div','programStage'),memory=el('dl','programMemory')
    const slider=el('input'),live=el('div','readout'),printed=el('pre','programPrint')
    live.setAttribute('role','status')
    slider.type='range'
    slider.min=0
    slider.max=row.frames.length-1
    slider.setAttribute('aria-label',t('Passo do programa','Program step'))
    const back=button(t('← Voltar','← Back'),()=>show(+slider.value-1))
    const next=button(t('Avançar →','Next →'),()=>show(+slider.value+1))
    const end=button(t('Ir ao fim','Go to end'),()=>show(row.frames.length-1))
    const changed=t('Valor novo ou alterado','New or changed value')
    function show(n){
      slider.value=n
      const [line,values,out]=row.frames[n]
      const previous=row.frames[n-1]?.[1]??{}
      const label=n?t('Passo ','Step ')+n+' / '+(row.frames.length-1)+t(' · Linha ',' · Line ')+line:t('Antes de começar','Before the first line')
      slider.setAttribute('aria-valuetext',label)
      live.textContent=label
      stage.replaceChildren(el('code','',n?code[line-1]??'':assignments(b,i)))
      memory.replaceChildren()
      for(const [name,[type,value]] of Object.entries(values)){
        const fresh=n>0&&(value!==previous[name]?.[1]||type!==previous[name]?.[0])
        const dt=el('dt','',name,el('small','',type))
        if(fresh){const badge=el('span','','◆ ');badge.title=changed;dt.prepend(badge)}
        memory.append(el('div',fresh?'fresh':'',dt,el('dd','',value)))
      }
      printed.textContent=out||t('Nada impresso até aqui.','Nothing printed yet.')
      back.disabled=n===0
      next.disabled=end.disabled=n>=row.frames.length-1
    }
    slider.oninput=()=>show(+slider.value)
    display.append(el('h3','',t('Linha por linha','Line by line')),live,stage,slider,el('div','options',back,next,end),
      el('small','','◆ '+changed),memory,el('strong','',t('Saída até aqui','Output so far')),printed)
    if(row.more)display.append(el('p','',t('O painel mostra só o início do percurso. Veja a saída da execução acima.','The panel shows only the start of the trace. See the run output above.')))
    show(0)
  }
  picker.onchange=()=>{state.selectedCase=picker.selectedIndex;draw()}
  const help=[['Pergunta','Question',b.question],['Pista','Hint',b.hint],['Outro exemplo','Similar example',b.analogy]]
    .map(([pt,en,body])=>el('details','reveal',el('summary','',t(pt,en)),el('p','',body)))
  function receive(result,message){
    if(result.issue||!result.rows){
      message.textContent=result.issue==='timeout'?t('Tempo esgotado. Confira se o laço consegue terminar.','Time limit reached. Check whether the loop can end.'):t('Não foi possível iniciar o Python. Tente novamente.','Could not start Python. Try again.')
      return false
    }
    state.trials=result.rows
    const failed=result.rows.findIndex(r=>!r.pass)
    if(failed!==-1&&result.rows[picker.selectedIndex].pass)picker.selectedIndex=failed
    state.selectedCase=picker.selectedIndex
    const count=result.rows.filter(r=>r.pass).length
    feedback(message,failed===-1,count+' / '+result.rows.length+' · '+(failed===-1?b.feedback:t('Confira o caso destacado abaixo.','Check the highlighted case below.')),t)
    draw()
    return failed===-1
  }
  draw()
  return {tools,display,help,draw,receive,download}
}
