import {button,el,status} from '../dom.mjs'
import {grid,download} from './lab.mjs'

// The offset is lost at the crash, but the target and the quarantine survive.
export function simulate(events,passes,correction=false){
  const source=events.trim().split('\n')
  const rows=new Map(),history=[],rejected=new Map()
  function apply(raw,line_no,attempt){
    const {id,version,op,event_time,amount=null}=JSON.parse(raw)
    const old=rows.get(id)
    let decision
    if(!old||version>old.version){
      rows.set(id,{id,op,version,amount,event_time})
      decision=op==='DELETE'?'deleted':'applied'
    }else if(version<old.version)decision='stale'
    else decision=old.op===op&&old.amount===amount&&old.event_time===event_time?'retry':'conflict'
    const entry={attempt,line_no,id,decision}
    history.push(entry)
    if(decision==='conflict'&&!rejected.has(line_no))rejected.set(line_no,{...entry,raw})
  }
  passes.forEach((n,i)=>source.slice(0,n).forEach((raw,j)=>apply(raw,j+1,i+1)))
  if(correction)apply('{"id":"E02","version":3,"op":"UPSERT","amount":95,"event_time":"10:31"}',9,passes.length+1)
  const state=[...rows.values()]
  return {state,history,quarantine:[...rejected.values()],balance:state.reduce((s,x)=>s+(x.amount??0),0)}
}
// Inspect the first arrival and the latest decision separately. A replay can turn
// an initial application into a retry or a stale event without changing the balance.
function timeline(events,history,cut,t){
  const strip=el('div','eventStrip'),detail=status()
  const labels={
    applied:t('Valor registrado.','Amount recorded.'),
    retry:t('Cópia idêntica. O saldo não muda.','Identical copy. The balance stays the same.'),
    stale:t('Uma versão mais recente já foi gravada.','A newer version is already on file.'),
    conflict:t('A versão é a mesma, mas o valor mudou. A linha fica em quarentena.','Same version, different amount. The row stays in quarantine.'),
    deleted:t('A chave sai do saldo. A versão permanece registrada.','The key leaves the balance. Its version stays on file.')
  }
  function inspect(i){
    Array.from(strip.children).forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
    const event=events[i],steps=history.filter(row=>row.line_no===i+1)
    const result=steps.at(-1)?.decision
    const value=event.amount===undefined?'DELETE':t('R$ ','$')+event.amount
    const record=el('strong','',event.id+' v'+event.version+' · '+value)
    const times=t('Evento às ','Event at ')+event.event_time+t(' · Chegada às ',' · Arrived at ')+event.arrival
    const note=result?labels[result]:t('Aguardando processamento.','Waiting to be processed.')
    detail.replaceChildren(record,el('span','',times),el('code','',steps.map(x=>x.decision).join(' → ')),el('span','',note))
  }
  events.forEach((event,i)=>{
    const node=button('',()=>inspect(i))
    node.append(el('small','',event.batch+' · '+(i+1)),el('b','',event.id))
    const decision=history.filter(x=>x.line_no===i+1).at(-1)?.decision
    if(decision)node.dataset.decision=decision
    if(i+1===cut)node.classList.add('breakpoint')
    strip.append(node)
  })
  inspect(history.length>cut?6:cut-1)
  return el('div','trace',el('strong','',t('Acompanhe uma linha do arquivo','Trace a row in the file')),strip,detail)
}

function light(t,lang,signal){
  const message=status()
  const name='Giro-Porto-'+lang.toUpperCase()+'.zip'
  const kit=button(t('Baixar kit leve','Download lightweight kit'),async()=>{
    kit.disabled=true
    message.textContent=t('Preparando os arquivos…','Preparing the files…')
    try{
      const {kitZip}=await import('../zip.mjs')
      const response=await fetch('content/'+lang+'/light.json',{signal,mode:'same-origin',credentials:'omit',redirect:'error'})
      if(!response.ok)throw Error('kit')
      const files=await response.json()
      if(!signal.aborted)download(name,kitZip(files)).click()
      message.textContent=name
    }catch{message.textContent=t('Não foi possível baixar o kit. Tente novamente.','Could not download the kit. Try again.')}
    finally{kit.disabled=false}
  })
  return el('details','reveal lightKit',el('summary','',t('Em um computador mais simples','On a slower computer')),
    el('p','',t('O simulador acima funciona sem carregar Python ou SQL. Para treinar o replay em outro caso, baixe Giro e Porto. Extraia o ZIP e abra README.md. Você só precisa de Python 3.10 ou superior com SQLite 3.25 ou superior.','The simulator above runs without loading Python or SQL. For another replay exercise, download Giro and Porto. Extract the ZIP and open README.md. You only need Python 3.10 or later with SQLite 3.25 or later.')),
    el('div','options',kit),message)
}
export function incident(b,{state,t,report,lang,signal}){
  const box=el('div','workshop'),panel=el('div','workshop'),info=status()
  const select=el('select')
  const events=b.events.trim().split('\n').map(raw=>JSON.parse(raw))
  events.forEach((r,i)=>select.add(new Option((i+1)+' · '+r.arrival+' · '+r.id+' v'+r.version+' '+r.op,String(i+1))))
  state.cut??=5
  state.phase??=0
  select.value=String(state.cut)
  const next=button('',()=>{state.phase++;draw()},'btn')
  const restart=button(t('Recomeçar','Start over'),()=>{state.phase=0;draw();select.focus()})
  const fix=button(t('Receber E02 v3','Receive E02 v3'),()=>{state.phase=4;draw();restart.focus()})
  const labels=t(['Processar até a queda','Retomar do início','Repetir o lote'],['Run until crash','Restart from the beginning','Replay batch'])
  const log=el('details','reveal')
  function draw(){
    const phase=state.phase
    const passes=[state.cut,8,8].slice(0,phase)
    const r=simulate(b.events,passes,phase===4)
    select.disabled=phase!==0
    next.hidden=phase>=3
    next.textContent=labels[phase]??''
    fix.hidden=phase!==3
    if(phase===3)fix.focus()
    const ok=state.cut===5&&phase>=3&&r.quarantine.length===1
    if(ok)state.evidence=simulate(b.events,[5,8,8])
    report(!!state.evidence)
    const money=n=>t('R$ ','$')+n
    const stats=el('div','meters')
    for(const [name,value] of [[t('Saldo','Balance'),money(r.balance)],[t('Tentativas','Attempts'),r.history.length],[t('Quarentena','Quarantine'),r.quarantine.length]])
      stats.append(el('div','',el('small','',name),el('strong','',value)))
    panel.replaceChildren(stats,timeline(events,r.history,state.cut,t))
    if(phase)panel.append(grid(['ID',t('Versão','Version'),t('Operação','Operation'),t('Valor','Amount')],r.state.map(x=>[x.id,x.version,x.op,x.amount])))
    info.textContent=[
      t('Para reproduzir a queda, pare na linha 5. Depois, experimente outro ponto.','Stop at row 5 to reproduce the crash. Later, try another point.'),
      t('A gravação ficou no destino. O leitor perdeu a posição e vai recomeçar na linha 1.','The target kept the writes. The reader lost its position and will restart at row 1.'),
      t('A linha 6 é antiga. A 7 tenta mudar 90 para 95 sem mudar a versão. Confira o histórico e repita o lote.','Row 6 is stale. Row 7 changes 90 to 95 without a version bump. Check the log and replay the batch.'),
      ok?t('O saldo continua em R$ 140. Foram 5 + 8 + 8 tentativas. A linha 7 ficou isolada uma só vez.','The balance stays at $140. There were 5 + 8 + 8 attempts. Row 7 was quarantined only once.'):t('O saldo se manteve. Recomece na linha 5 para reproduzir o incidente do plantão.','The balance held. Choose row 5 to reproduce the incident.'),
      t('Agora há uma versão nova. O saldo passa para R$ 145. O histórico do conflito continua disponível.','A new version is available. The balance is now $145. The conflict remains in the log.')
    ][phase]
    log.replaceChildren(el('summary','',t('Histórico de decisões','Decision history')+' · '+r.history.length),
      grid(t(['Rodada','Linha','ID','Decisão'],['Pass','Row','ID','Decision']),r.history.map(x=>[x.attempt,x.line_no,x.id,x.decision])))
    if(phase)panel.append(el('div','options',download('report.json',JSON.stringify(r,null,2))))
  }
  select.onchange=()=>{state.cut=Number(select.value);draw()}
  box.append(el('p','',b.body),el('details','reveal',el('summary','',t('Ver os oito eventos','View all eight events')),
    grid(['#','ID','v',t('Operação','Operation'),t('Valor','Amount'),t('Chegada','Arrival')],events.map((x,i)=>[i+1,x.id,x.version,x.op,x.amount,x.arrival]))),
    el('label','argPicker',t('Parar depois da linha','Stop after row'),select),el('div','options',next,fix,restart),panel,info,log,
    el('p','note',b.why),el('div','options',download('events.jsonl',b.events)),light(t,lang,signal))
  draw()
  return box
}
export function handoff(b,{state,records,t,lang,report}){
  const box=el('div','workshop',el('p','',b.body),el('p','note',b.tip))
  const fields=t(['Último ponto confirmado','Saldo e condição para publicar','Como repetir a carga','Quem resolve E02 e como tratar v3'],['Last confirmed write','Balance and release conditions','Replay instructions','Who owns E02 and how to handle v3'])
  const notes=state[lang]??=[]
  const info=status()
  fields.forEach((label,i)=>{
    const input=el('textarea')
    input.rows=3
    input.maxLength=12000
    input.value=notes[i]??''
    input.oninput=()=>{notes[i]=input.value;info.textContent='';report(false)}
    box.append(el('label','argPicker',label,input))
  })
  const evidence=records.get('incident')?.evidence
  const artifact=records.get('replay:'+lang)?.artifact
  const code=records.get('replay:'+lang),query=records.get('audit:'+lang)
  const checklist=el('ul','proof')
  for(const [label,ok] of [[t('Queda e replay','Crash and replay'),evidence],[t('Relatório Python','Python report'),artifact],[t('Auditoria SQL do seu relatório','SQL audit of your report'),artifact&&query?.passed]]){
    checklist.append(el('li','',label+' · '+(ok?t('conferido','checked'):t('pendente','pending'))))
  }
  box.append(checklist)
  const exportButton=download('handoff.json',()=>JSON.stringify({notes:Object.fromEntries(fields.map((k,i)=>[k,notes[i]??''])),
    simulation:evidence??null,python:artifact??null,program:code?.source??null,sql:query?.source??null,
    audited:Boolean(artifact&&query?.passed)},null,2))
  box.append(el('details','reveal',el('summary','',t('Compare com a decisão da Farol','Compare with Farol’s decision')),el('p','',b.why)),
    el('p','note',t('A justificativa pede revisão humana. Baixe o registro antes de fechar a aba.','Your reasoning needs human review. Download your notes before closing this tab.')),
    el('div','options',button(t('Conferir a entrega','Check handoff'),()=>{
      const missing=fields.filter((_,i)=>!notes[i]?.trim())
      if(!artifact)missing.push(t('relatório Python conferido','verified Python report'))
      if(!query?.passed||!artifact)missing.push(t('auditoria do seu relatório','audit of your report'))
      if(!evidence)missing.push(t('simulação com queda na linha 5','simulation interrupted at row 5'))
      report(false,{submit:!missing.length})
      info.textContent=missing.length?t('Falta incluir ','Still needed ')+missing.join(', '):t('Registro preenchido. Confira a decisão com quem assume o plantão.','Notes complete. Review the decision with the next shift.')
    }),exportButton),info)
  return box
}
