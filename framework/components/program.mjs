import {fileView,readingLog} from './stream-view.mjs'
import {calls} from './probes.mjs'
import {el,button,feedback,link} from '../dom.mjs'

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
    if payload['entry']:
        scope['__name__'] = '__main__' if values[0] else 'counter'
    buf = Buffer()
    frames = []
    count = 0
    before = json.dumps(values) if payload["preserve"] else None
    result = {}
    active = {}
    refs = []
    def inspect_scope(local):
        watch = {}
        for key, val in local.items():
            if not isinstance(key,str) or key.startswith('_') or len(watch) >= 10:
                continue
            ref = None
            if type(val) in (list, dict, set):
                ref = next((i for i,v in enumerate(refs,1) if val is v), None)
                if ref is None and len(refs)<64:
                    refs.append(val)
                    ref = len(refs)
            text = val.__name__ if type(val) is type(run) else reprlib.repr(val)
            watch[key[:36]] = [type(val).__name__[:20], text[:90], ref]
        return watch
    def snapshot(line, frame=None, event=''):
        stack = []
        while frame and frame.f_code.co_filename=='exercise.py' and len(stack)<6:
            stack.append([frame.f_code.co_name[:36],inspect_scope(frame.f_locals)])
            frame = frame.f_back
        if not stack or stack[-1][0]!='<module>':
            stack.append(['<module>',inspect_scope(scope)])
        frames.append([line,stack,buf.getvalue()[-180:],event])
    def track(frame, event, arg):
        nonlocal count
        if frame.f_code.co_filename!='exercise.py':
            return None
        if event=='call':
            active[frame] = None
            if frame.f_code.co_name!='<module>' and len(frames)<61:
                snapshot(frame.f_lineno,frame,'call')
        elif event=='exception':
            if len(frames)<61:
                snapshot(frame.f_lineno,frame,'!'+arg[0].__name__[:42])
            active[frame] = None
        elif event in ('line','return'):
            prev = active.get(frame)
            if prev and len(frames)<61:
                returned = event=='return' and frame.f_code.co_name!='<module>'
                snapshot(prev,frame,'→ '+reprlib.repr(arg)[:80] if returned else '')
            if event=='return':
                active.pop(frame,None)
            else:
                active[frame] = frame.f_lineno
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
                if payload['probe']:
                    exec(compile(payload['probe'], 'check.py','exec'), scope)
            finally:
                sys.settrace(None)
        if before is not None:
            result['mutated'] = json.dumps(values, default=lambda v:None) != before
    except BaseException as exc:
        trace = [[f.name[:36],f.lineno] for f in traceback.extract_tb(exc.__traceback__) if f.filename == 'exercise.py'][-8:]
        result['trace'] = trace
        result.update(error=type(exc).__name__, detail=str(exc)[:180], line=getattr(exc,'lineno',None) or (trace[-1][1] if trace else None))
    if payload['sample']:
        result['reads'] = len(scope.get('_reads', []))
    result.update(output=buf.getvalue().strip(), frames=frames, more=len(frames)>=61)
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
export function assignments(b,i){
  const lines=b.inputs.map((name,k)=>name+' = '+literal(b.scenarios[i].values[k]))
  // Preserve the selected import/launch simulation in the downloaded exercise too.
  if(b.probe==='entry')lines.push('__name__ = "__main__" if '+b.inputs[0]+' else "counter"')
  return lines.join('\n')
}

export async function runProgram(b,source,ctx,onCancel){
  const english=ctx.lang==='en'
  const report=english?'accepted.json':'aceitos.json'
  const task={source:driver,english,checks:'',args:[],files:{'exercise.json':JSON.stringify({
    names:b.inputs,entry:b.probe==='entry',sample:b.probe==='sample',source,preserve:!!b.preserve,probe:calls(b,ctx.lang),cases:b.scenarios.map(c=>c.values),report
  })}}
  const reply=await new Promise(done=>onCancel(PythonRunner.launch(task,e=>{if(e.kind!=='ready')done(e)})))
  if(!reply.result?.files?.[report])return {issue:reply.kind}
  const rows=JSON.parse(reply.result.files[report])
  if(!Array.isArray(rows)||rows.length!==b.scenarios.length)throw Error('report')
  return {rows:rows.map((r,i)=>({...r,pass:!r.error&&!r.mutated&&r.output===b.scenarios[i].expected.trim()}))}
}

function explain(r,t){
  const messages={
    AssertionError:t('Uma condição do teste não foi atendida. Abra as chamadas do painel e confira o valor e o tipo devolvidos.','A test condition failed. Open the panel checks and inspect the returned value and type.'),
    ReadAhead:t('A amostra já estava completa. Pare assim que aceitar a última venda.','The sample was complete. Stop as soon as you accept the last sale.'),
    FileNotFoundError:t('Confira o caminho e veja se o bloco de escrita chegou a criar o arquivo.','Check the path and whether the writing block created the file.'),
    ModuleNotFoundError:t('Confira a grafia do módulo e o ambiente que está executando o programa.','Check the module spelling and the environment running the program.'),
    StopIteration:t('O iterador acabou. Use next com um valor padrão se o fim for esperado.','The iterator ran out. Use next with a default if the end is expected.'),
    SyntaxError:t('Confira aspas, parênteses e os dois-pontos que abrem um bloco. Confira também a linha anterior.','Check quotes, parentheses and the colon that starts a block. Check the previous line too.'),
    NameError:t('Procure a primeira vez que esse nome recebe um valor. Confira a grafia e as maiúsculas.','Find where this name first gets a value. Check the spelling and capitalization.'),
    IndentationError:t('Alinhe as instruções do mesmo bloco. Use quatro espaços para entrar em um bloco.','Align lines in the same block. Indent by four spaces to start a block.'),
    TypeError:t('Confira os tipos no passo anterior. Há um número entre aspas?','Check the types in the previous step. Is a number in quotes?'),
    ValueError:t('Confira o conteúdo antes de converter. Uma string vazia não representa um inteiro.','Check the contents before converting. An empty string does not represent an integer.'),
    UnboundLocalError:t('Uma atribuição dentro da função torna o nome local. Veja se ele já recebeu um valor nesta chamada.','Assigning a name inside a function makes it local. Has it been assigned on this call?'),
    KeyError:t('A chave existe no dicionário? Compare a grafia e os tipos antes de escolher como tratar a ausência.','Is the key in the dictionary? Compare spelling and types before handling a missing key.'),
    ZeroDivisionError:t('Veja qual valor chegou ao divisor. O que uma divisão por zero significa neste caso?','Check the divisor. What does zero mean in this case?'),
    IndexError:t('A primeira posição é 0. A última fica uma unidade antes do tamanho da lista.','The first index is 0. The last is one less than the list length.'),
    StepLimit:t('O programa passou de 1.500 passos. Veja se a condição do laço pode mudar e se todos os caminhos avançam.','The program exceeded 1,500 steps. Can the loop condition change? Check that every path moves forward.'),
    OutputLimit:t('A saída passou de 2.048 caracteres. Veja se o print deveria ficar fora do laço.','Output exceeded 2,048 characters. Check whether print belongs outside the loop.')
  }
  return Object.hasOwn(messages,r.error)?messages[r.error]:t('Confira os valores usados nessa linha.','Check the values used on this line.')
}

export function programPanel(b,{state,t,lang,signal,course,edition},goTo){
  const picker=el('select'),data=el('pre','programData'),display=el('div','programDisplay')
  b.scenarios.forEach((s,i)=>picker.add(new Option((i+1)+' · '+s.label,String(i))))
  picker.value=String(state.selectedCase??0)
  const top=el('div','programInput',el('label','',t('Dados de entrada','Input data'),picker),data)
  const tools=el('div','programLab',el('p','',b.prompt),top)
  const viewer=['encoding','lines','csvrows','roundtrip'].includes(b.id)&&typeof b.scenarios[0].values[0]==='string'?fileView(t):null
  if(viewer)top.append(viewer.pane)
  if(['sample','imports','entry','environment','versions'].includes(b.probe)){
    const kit=el('a','terminalKit',t('Baixar kit do terminal (.zip)','Download terminal kit (.zip)'))
    kit.href='content/'+lang+'/python-foundations/2026.12/terminal-'+lang+'.zip'
    kit.download='terminal-'+lang+'.zip'
    tools.append(kit)
  }
  const probe=calls(b,lang)
  if(probe)tools.append(el('details','reveal',el('summary','',t('Como o painel testa sua função','How the panel tests your function')),el('pre','programData',probe)))
  const source=()=>state.source??b.starter
  let desk
  const download=button(t('Baixar programa','Download program'),()=>{
    const a=el('a')
    a.download=t('programa.py','program.py')
    a.href=URL.createObjectURL(new Blob([data.textContent+'\n\n'+source()+'\n'+(probe?'\n'+probe+'\n':'')],{type:'text/plain;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  })
  function draw(){
    const i=picker.selectedIndex
    data.textContent=assignments(b,i)
    viewer?.show(b.scenarios[i].values[0])
    desk?.draw(i,b.scenarios[i].values)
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
    if(b.probe==='sample')display.append(readingLog(t,...b.scenarios[i].values,row))
    if(row.error){
      const where=row.line?t(' na linha ',' on line ')+row.line:''
      display.append(el('p','fault',row.error+where+(row.detail?' · '+row.detail:'')),el('p','',explain(row,t)))
      if(row.trace?.length){
        const trace=el('div','programTrace',el('strong','',t('Traceback · comece pela última linha','Traceback · start at the bottom')))
        for(const [name,line] of row.trace)trace.append(button((name==='<module>'?t('Programa','Program'):name)+' · '+t('linha ','line ')+line+' ↗',()=>goTo(line),'jumpLine'))
        trace.append(el('code','',row.error))
        display.append(trace)
      }
      if(row.line&&!row.trace?.length)display.append(button(t('Ir à linha ','Go to line ')+row.line,()=>goTo(row.line),'jumpLine'))
    }else if(row.mutated){
      display.append(el('p','fault',t('A entrada mudou durante a execução. Compare as referências antes da primeira alteração.','The input changed during the run. Compare references before the first edit.')))
    }else if(!row.pass)display.append(el('p','',b.scenarios[i].hint))
    if(b.probe==='handoff'&&!row.pass){
      const got=row.output.split('\n'),expected=b.scenarios[i].expected.split('\n')
      const [lesson,topic]=row.error==='ValueError'||!row.error&&got[0]!==expected[0]
        ?['06.03',t('Rever conversões e exceções','Review conversions and exceptions')]
        :row.error==='NameError'||row.error==='SyntaxError'
        ?['05.01',t('Rever funções e argumentos','Review functions and arguments')]
        :got[1]===expected[1]
        ?['P08',t('Rever o ponto de parada da leitura','Review when to stop reading')]
        :['08.03',t('Rever como produzir um valor por vez','Review how to yield one value at a time')]
      display.append(link(topic+' →','#/'+lang+'/python-foundations/2026.12/'+lesson,'terminalKit exitReview'))
    }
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
    const changed=t('Nome, valor ou referência alterados','New or changed name, value or reference')
    const scopes=el('div','options callStack'),objects=el('div','objectMap')
    const program=t('Programa','Program')
    const target=el('select')
    target.setAttribute('aria-label',t('Parar na linha','Stop at line'))
    for(const line of [...new Set(row.frames.map(f=>f[0]).filter(Boolean))].sort((a,b)=>a-b)){
      target.add(new Option(t('Linha ','Line ')+line,line))
    }
    const jump=button(t('Próxima passagem','Next visit'),()=>{
      const hits=row.frames.flatMap(([line],j)=>line===+target.value?[j]:[])
      show(hits.find(j=>j>+slider.value)??hits[0])
    })
    const stops=el('div','options programStops',target,jump)
    const fault=row.frames.findIndex(f=>f[3].startsWith('!'))
    if(!probe&&fault<0&&row.frames.length<10)stops.hidden=true
    if(fault>=0)stops.append(button(t('Ver exceção','View exception'),()=>show(fault)))
    function show(n,depth=0){
      slider.value=n
      const [line,stack,out,event]=row.frames[n]
      const [scope,values]=stack[depth]
      const previous=row.frames[n-1]?.[1].find(([name])=>name===scope)?.[1]??{}
      const label=n?t('Passo ','Step ')+n+' / '+(row.frames.length-1)+t(' · Linha ',' · Line ')+line:t('Antes de começar','Before the first line')
      const note=event==='call'?t('Em chamada de ','Calling ')+stack[0][0]:event.startsWith('!')?event.slice(1):event
      live.textContent=label+(note?' · '+note:'')
      slider.setAttribute('aria-valuetext',live.textContent)
      stage.replaceChildren(el('code','',n?code[line-1]??'':assignments(b,i)))
      scopes.replaceChildren()
      if(stack.length>1){
        scopes.append(el('strong','',t('Escopo','Scope')))
        for(let d=stack.length-1;d>=0;d--){
          const name=stack[d][0]
          const tab=button(name==='<module>'?program:name+'()',()=>{
            show(n,d)
            scopes.querySelector('[aria-pressed=true]').focus()
          })
          tab.setAttribute('aria-pressed',String(d===depth))
          scopes.append(tab)
        }
      }
      memory.replaceChildren()
      const groups=new Map()
      for(const [name,[type,value,ref]] of Object.entries(values)){
        const fresh=n>0&&(value!==previous[name]?.[1]||type!==previous[name]?.[0]||ref!==previous[name]?.[2])
        const dt=el('dt','',name,el('small','',type+(ref?' #'+ref:'')))
        if(fresh){const badge=el('span','','◆ ');badge.title=changed;dt.prepend(badge)}
        memory.append(el('div',fresh?'fresh':'',dt,el('dd','',value)))
        if(ref){
          if(!groups.has(ref))groups.set(ref,[])
          groups.get(ref).push(name)
        }
      }
      objects.replaceChildren()
      if(groups.size&&Object.keys(values).length>1){
        objects.append(el('strong','',t('Mesmo número, mesmo objeto','Same number, same object')))
        for(const [ref,names] of groups)objects.append(el('code','',names.join(', ')+' → #'+ref))
      }
      printed.textContent=out||t('Nada impresso até aqui.','Nothing printed yet.')
      back.disabled=n===0
      next.disabled=end.disabled=n>=row.frames.length-1
    }
    slider.oninput=()=>show(+slider.value)
    display.append(el('h3','',t('Linha por linha','Line by line')),live,stage,slider,el('div','options',back,next,end),
      stops,scopes,objects,el('small','','◆ '+changed),memory,el('strong','',t('Saída até aqui','Output so far')),printed)
    if(row.more)display.append(el('p','',t('O painel mostra só o início do percurso. Veja a saída da execução acima.','The panel shows only the start of the trace. See the run output above.')))
    show(row.error&&fault>=0?fault:0)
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
  if(course==='applied-python-data'&&edition==='2026.12'&&b.id.startsWith('bike-')){
    const kit=link(t('Baixar kit da rede de bicicletas (.zip)','Download the bike network kit (.zip)'),
      'content/'+lang+'/applied-python-data/2026.12/bikes.zip','terminalKit')
    kit.download='bikes-'+lang+'.zip'
    tools.append(kit)
    if(b.id==='bike-sql')tools.append(link(t('Revisar SQL','Review SQL'),'#/'+lang+'/data-engineering/2026.12/03.01','terminalKit'))
    if(['bike-stock','bike-alert','bike-gaps','bike-report','bike-pages','bike-commit'].includes(b.id)){
      import('./bike-station.mjs').then(({station})=>{
        if(signal.aborted)return
        desk=station(t,b.id)
        top.append(desk.pane)
        desk.draw(picker.selectedIndex,b.scenarios[picker.selectedIndex].values)
      }).catch(()=>top.append(el('p','',t('Recarregue para ver a estação.','Reload to view the station.'))))
    }
  }
  if(b.probe==='loans'){
    const slot=el('div')
    help.unshift(slot)
    import('./loan-desk.mjs').then(({loanDesk})=>{
      if(signal.aborted)return
      desk=loanDesk({lang,t,signal},source)
      top.append(desk.pane)
      slot.append(desk.files)
      desk.draw(picker.selectedIndex,b.scenarios[picker.selectedIndex].values)
    }).catch(()=>{slot.textContent=t('Recarregue a página para abrir a simulação e os arquivos.','Reload the page to open the simulation and files.')})
  }
  return {tools,display,help,draw,receive,download}
}
