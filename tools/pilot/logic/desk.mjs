import {modes,transferIds,activities,questions,grade,validate,summary} from './records.mjs'

const el=id=>document.getElementById(id)
const select=(node,values)=>node.replaceChildren(...Object.entries(values).map(([v,label])=>new Option(label,v)))
const notice=msg=>{
  el('notice').textContent=msg
  if(msg)el('notice').scrollIntoView({block:'center'})
}
const code=r=>r.code.slice(0,8)
let record,loaded,tasks,current,running,started,clock,dirty=false
el('edition').textContent='Lógica · '+pilot.edition+' · '+pilot.revision.slice(0,10)
select(el('mode'),modes)
function setup(){
  const real=el('mode').value!=='practice'
  el('permission').hidden=!real
  el('consent').checked=false
  el('begin').disabled=real
  const en=el('lang').value==='en'
  el('script').lang=el('lang').value
  el('script').textContent=en?
    'We’re testing the lesson. You may stop or ask us to delete your record at any time. We keep a code, timings and checklist responses privately for up to 30 days from the first session. We won’t record you or keep your answers. Do you agree to take part?':
    'Estamos testando a aula. Você pode parar ou pedir a exclusão da ficha a qualquer momento. Guardamos em pasta privada um código, os tempos e as marcações da ficha por até 30 dias a partir do primeiro encontro. Não gravamos você nem guardamos suas respostas. Você concorda em participar?'
}
el('mode').onchange=el('lang').onchange=setup
el('consent').onchange=()=>{el('begin').disabled=!el('consent').checked}
el('cancel').onclick=()=>location.reload()
function timer(){
  const now=performance.now()
  if(running)clock[running]+=now-started
  started=now
  for(const k of ['work','wait']){
    const n=Math.floor(clock[k]/1000)
    el(k).textContent=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
  }
}
function tick(key){
  timer()
  running=key
  el('play').disabled=key==='work'
  el('delay').disabled=key==='wait'
  el('pause').disabled=!key
  el('timing').textContent=key==='work'?'Contando tempo ativo.':key?'Contando espera técnica.':'Relógio parado. Pause nos intervalos.'
  if(key){dirty=true;el('activity').disabled=true;el('download').disabled=true}
}
el('play').onclick=()=>tick('work')
el('pause').onclick=()=>tick(null)
el('delay').onclick=()=>tick('wait')
setInterval(()=>{if(running)timer()},250)
function link(label,url){
  const a=document.createElement('a')
  a.href=pilot.portal+url
  a.textContent=label
  a.target='_blank'
  a.rel='noopener noreferrer'
  el('links').append(a)
}
function choose(){
  current=tasks.find(t=>t.id===el('activity').value)
  el('task').hidden=!current
  if(!current)return
  clock={work:0,wait:0}
  tick(null)
  const {lang,mode}=record
  el('answers').open=false
  el('review').hidden=mode!=='review'
  el('title').textContent=current.title
  el('title').lang=current.minutes?lang:'pt'
  el('prompt').lang=lang
  el('prompt').textContent=current[lang]
  el('key').lang=current.minutes?lang:'pt'
  el('key').textContent=current.key
  el('links').replaceChildren()
  if(current.unit)link('Abrir aula','#/'+lang+'/logic/'+pilot.edition+'/'+current.unit+'/step-'+current.step)
  if(!current.minutes)link('Mostrar pedido',lang+'-'+current.id+'.html')
  if(current.change)link('Mostrar mudança depois',lang+'-'+current.id+'-next.html')
  el('fields').replaceChildren()
  for(const [k,[text,options]] of Object.entries(questions(current,mode))){
    const label=document.createElement('label'),input=document.createElement('select')
    label.textContent=text
    select(input,options)
    input.prepend(new Option('Selecione…','',true,true))
    input.name=k
    input.required=true
    label.append(input)
    el('fields').append(label)
  }
}
el('activity').onchange=choose
el('reset').onclick=()=>{
  if(!confirm('Apagar o tempo e as marcações desta atividade? As outras atividades serão mantidas.'))return
  notice('')
  el('activity').disabled=false
  el('download').disabled=!record.rows.length
  choose()
  el('activity').focus()
}
function refresh(){
  const ids=record.rows.map(r=>r.id)
  const eligible=t=>!ids.includes(t.id)&&!(transferIds.includes(t.id)&&ids.some(id=>transferIds.includes(id)))
  const next=tasks.slice(tasks.findIndex(t=>t.id===ids.at(-1))+1).find(eligible)
  const complete=record.rows.filter(r=>r.result==='done'&&plan.units.some(u=>u.id===r.id)).length
  el('tally').textContent='Registros · '+ids.length+' · Aulas e projetos concluídos · '+complete+'/'+plan.units.length
  el('activity').replaceChildren()
  for(const full of [false,true]){
    const group=document.createElement('optgroup')
    group.label=full?'Aulas e projetos completos':'Tarefas pontuais'
    for(const t of tasks.filter(t=>!!t.minutes===full&&eligible(t)))group.append(new Option(t.title,t.id))
    if(group.children.length)el('activity').append(group)
  }
  el('download').disabled=!ids.length
  if(next)el('activity').value=next.id
  el('activity').disabled=!el('activity').options.length
  el('rows').replaceChildren(...record.rows.map(row=>{
    const li=document.createElement('li'),g=grade(row)
    li.textContent=tasks.find(t=>t.id===row.id).title+' · '+row.work+' s ativos · '+row.wait+' s de espera'+(g?' · '+g.total+'/8 · '+(g.ready?'critério atingido':'rever os critérios'):'')
    return li
  }))
  choose()
}
el('begin').onclick=()=>{
  if(el('mode').value!=='practice'&&!el('consent').checked)return
  record=loaded??{format:'logic-1',mode:el('mode').value,lang:el('lang').value,consent:true,
    revision:pilot.revision,edition:pilot.edition,code:crypto.randomUUID().replaceAll('-','').slice(0,24),rows:[]}
  tasks=activities(plan,record.lang)
  el('badge').textContent=modes[record.mode]+' · '+record.lang.toUpperCase()+' · '+code(record)
  el('setup').hidden=true
  el('session').hidden=false
  notice('')
  refresh()
  el('activity').focus()
}
el('observation').oninput=()=>{dirty=true;el('activity').disabled=true;el('download').disabled=true}
el('observation').onsubmit=e=>{
  e.preventDefault()
  tick(null)
  const row={id:current.id,work:Math.floor(clock.work/1000),wait:Math.floor(clock.wait/1000),...Object.fromEntries(new FormData(e.target))}
  try{record=validate({...record,rows:[...record.rows,row]},pilot,plan)}
  catch(err){notice(err.message);return}
  notice('')
  dirty=true
  el('saved').textContent='Registro salvo na memória · '+current.title+'. Baixe a ficha antes de sair.'
  refresh()
  if(el('task').hidden)el('download').focus()
  else el('activity').focus()
}
el('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(record)],{type:'application/json'}))
  a.download='logic-'+record.mode+'-'+record.lang+'-'+code(record)+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  dirty=false
}
el('discard').onclick=()=>{
  if(confirm('Descartar a sessão? Apague também as cópias já baixadas se a pessoa retirou o consentimento.')){
    dirty=false
    location.reload()
  }
}
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true}}
for(const name of ['resume','compare'])el(name).onchange=async e=>{
  const files=[...e.target.files]
  e.target.value=''
  el('summary').textContent=''
  notice('')
  try{
    if(!files.length||files.length>100||files.some(f=>f.size>65536))throw Error('Use até 100 fichas de no máximo 64 KiB cada.')
    const rows=await Promise.all(files.map(async f=>validate(JSON.parse(await f.text()),pilot,plan)))
    if(name==='compare'){el('summary').textContent=summary(rows,pilot,plan);return}
    loaded=rows[0]
    for(const key of ['mode','lang']){
      el(key).value=loaded[key]
      el(key).disabled=true
    }
    setup()
    el('files').hidden=true
    el('cancel').hidden=false
    el('begin').textContent='Retomar ficha '+code(loaded)
    el('permission').hidden?el('begin').focus():el('consent').focus()
  }catch(err){notice(err instanceof SyntaxError?'Não foi possível ler essa ficha.':err.message)}
}
