import {el,button,status,feedback} from '../dom.mjs'
import {actions,tests,validRule,limit,trace,diagnose} from './logic-model.mjs'
import {ferry} from '../ferry.mjs'

const letter=i=>String.fromCharCode(65+i)
function restored(source,fallback,allowed){
  try{
    const rules=JSON.parse(source)
    if(Array.isArray(rules)&&rules.length<=limit&&rules.every(r=>validRule(r)&&allowed.includes(r[0])))return rules
  }catch{ /* First visit or discarded draft. */ }
  return structuredClone(fallback)
}
export function mount(b,{t,state,report}){
  const edit=b.assessed
  const names={
    fits:t('Se couber','If they fit'),small:t('Se ainda sobrar lugar','If seats remain after boarding'),
    large:t('Se faltar lugar','If they don’t fit'),valid:t('Se tiver bilhete','If ticketed'),
    missing:t('Se faltar bilhete','If no ticket'),both:t('Se couber E tiver bilhete','If they fit AND have a ticket'),
    either:t('Se couber OU tiver bilhete','If they fit OR have a ticket'),always:t('Sempre','Always'),
    board:t('Embarcar','Board'),wait:t('Deixar em espera','Wait'),close:t('Encerrar a fila','Close the line')
  }
  const mission={
    space:t('Embarque cada grupo que couber. Se faltar lugar, passe ao próximo.','Board every group that fits. If a group is too large, try the next one.'),
    tickets:t('Só embarque quem tiver bilhete e couber. Tente o próximo grupo em seguida.','A group can board if it has tickets and everyone fits. Then check the next group.'),
    queue:t('Pule quem estiver sem bilhete. Quando o primeiro grupo com bilhete não couber, encerre a fila.','Skip groups without tickets. Close the line at the first ticketed group that cannot fit.')
  }
  const tickets=b.policy!=='space'
  const root=el('section','crossing')
  if(b.title)root.append(el('h3','',b.title))
  root.append(el('p','mission',mission[b.policy]))
  const list=tickets?tests:['fits','small','large','always']
  const rules=restored(edit?state.source:null,b.rules,list)
  const sample=state.sample??structuredClone(b.sample)
  const sea=el('div','harbor'),memory=el('dl','registers'),queue=el('div','jetty')
  const log=el('div','logline')
  log.setAttribute('role','status')
  const listing=el('ol','instructions'),answer=status(),checks=el('div','runs')
  const range=el('input'),position=el('span')
  range.type='range'
  range.min=0
  range.setAttribute('aria-label',t('Passo da execução','Execution step'))
  const first=button(t('Reiniciar','Restart'),()=>seek(0))
  const prev=button(t('← Voltar','← Back'),()=>seek(cursor-1))
  const next=button(t('Avançar →','Step →'),()=>seek(cursor+1),'btn')
  const finish=button(t('Ir ao fim','Go to end'),()=>seek(frames.length-1))
  range.oninput=()=>seek(Number(range.value))
  const table=el('tbody')
  const history=el('details','logbook',el('summary','',t('Teste de mesa','Trace table')),
    el('div','scrollTable',el('table','',el('thead','',el('tr','',...[t('Passo','Step'),t('Grupo','Group'),t('Ação','Action'),t('Livres','Free')].map(v=>el('th','',v)))),table)))
  const program=el('div','rulebook',el('strong','',t('Para cada grupo, em ordem','For each group in order')),listing)
  const add=button(t('+ Adicionar regra','+ Add rule'),()=>{
    rules.push(['always','wait'])
    change(rules.length-1)
  },'addRule')
  const reset=button(t('Restaurar regras','Reset rules'),()=>{
    rules.splice(0,rules.length,...structuredClone(b.rules))
    drawRules()
    change()
  })
  if(edit)program.append(el('div','ruleTools',add,reset))
  program.append(el('p','ruleHelp',t('Vale a primeira regra verdadeira. Sem uma regra aplicável, o grupo espera.','The first matching rule wins. If none matches, the group waits.')))
  const settings=el('details','queueSettings',el('summary','',t('Experimentar outra fila','Try a different line')))
  const controls=el('div','customLine')
  settings.append(controls)
  const buttons=el('div','walk',prev,next,finish,first)
  root.append(el('div','voyage',sea,memory,queue,log,el('div','scrub',range,position),buttons),program)
  if(edit)root.append(el('p','ruleHelp',t('O teste usa as filas da aula. Para conferir uma fila que você criou, use Avançar ou Ir ao fim.','Tests use the lesson’s lines. For a custom line, use Step or Go to end.')),button(t('Testar minhas regras','Test my rules'),verify,'btn validateRules'),answer,checks)
  const clue=el('details','reveal',el('summary','',t('Dica','Hint')),el('p','',b.hint))
  if(!edit)root.append(clue)
  root.append(history,settings)
  let frames,mismatch,cursor=0
  function describe(f){
    const g=sample.groups[f.i],n=g?.[0],id=letter(f.i),valid=g?.[1]
    const prefix=t('Grupo ','Group ')+id+' · '
    if(f.kind==='start')return t('O barco está vazio. Avance para ler a fila.','The boat is empty. Step forward to read the line.')
    if(f.kind==='end'&&f.decisions.length<sample.groups.length)return t('Fila encerrada antes do grupo ','Line closed before group ')+letter(f.decisions.length)+t('. A bordo, ','. On board, ')+(sample.capacity-f.free)+' / '+sample.capacity+'.'
    if(f.kind==='end')return t('Fim do embarque. A bordo, ','Boarding complete. On board, ')+(sample.capacity-f.free)+' / '+sample.capacity+'.'
    if(f.kind==='read')return prefix+n+t(n===1?' pessoa':' pessoas',n===1?' person':' people')+(tickets?(valid?t(' com bilhete',' with a ticket'):t(' sem bilhete',' without a ticket')):'')+'.'
    if(f.kind==='test'){
      const k=rules[f.rule][0]
      const terms={fits:n+' ≤ '+f.free,small:n+' < '+f.free,large:n+' > '+f.free,
        valid:names.valid,missing:names.missing,always:names.always}
      const expr=terms[k]??n+' ≤ '+f.free+(k==='both'?t(' E ',' AND '):t(' OU ',' OR '))+(valid?t('tem bilhete (sim)','ticket present (yes)'):t('tem bilhete (não)','ticket present (no)'))
      return prefix+t('regra ','rule ')+(f.rule+1)+' · '+expr+' → '+(f.result?t('sim','yes'):t('não','no'))
    }
    if(f.kind==='board')return prefix+t('embarcou. Lugares livres','boarded. Free seats')+' · '+(f.free+n)+' − '+n+' = '+f.free
    if(f.kind==='overflow')return prefix+t('a regra tentou embarcar ','the rule tried to board ')+n+t(' com apenas ',' with only ')+f.free+t(f.free===1?' lugar livre.':' lugares livres.',f.free===1?' free seat.':' free seats.')+t(' Execução interrompida.',' Execution stopped.')
    if(f.kind==='close')return prefix+t('fica em espera. A fila foi encerrada.','waits. The line is closed.')
    return prefix+(f.rule<0?t('nenhuma regra se aplicou. O grupo espera.','no rule matched. This group waits.'):t('aguarda a próxima viagem.','waits for the next crossing.'))
  }
  function seek(i){
    cursor=state.cursor=Math.min(frames.length-1,Math.max(0,i))
    const f=frames[cursor],occupied=sample.capacity-f.free
    sea.replaceChildren(new DOMParser().parseFromString(ferry(sample.capacity,occupied),'image/svg+xml').documentElement)
    memory.replaceChildren(...[[t('Capacidade','Capacity'),sample.capacity],[t('A bordo','On board'),occupied],[t('Livres','Free'),f.free]].map(([k,v])=>el('div','',el('dt','',k),el('dd','',String(v)))))
    queue.replaceChildren(...sample.groups.map(([n,ok],j)=>{
      const action=f.decisions[j],chip=el('span',action||'',letter(j)+' · '+n+(tickets?(ok?' ✓':' ×'):''))
      if(j===f.i)chip.setAttribute('aria-current','step')
      if(action)chip.append(el('small','',action==='board'?t('A bordo','On board'):t('Espera','Waiting')))
      return chip
    }))
    if(!sample.groups.length)queue.append(t('Fila vazia','Empty line'))
    for(const [j,item] of [...listing.children].entries())item.classList.toggle('current',j===f.rule)
    log.textContent=describe(f)
    if(!edit&&f.kind==='end'&&!clue.hidden)log.append(el('p','ruleHelp',b.feedback))
    if(cursor===mismatch?.at){
      const why=!sample.groups[f.i][1] ? t('Falta o bilhete.','The ticket is missing.')
        :mismatch.wanted==='board' ? t('O grupo cabe.','The group fits.')
        :t('O grupo inteiro não cabe.','The whole group cannot fit.')
      log.append(el('div','difference',t('Confira a decisão. ','Check this decision. ')+why+' '+t('Ação esperada','Expected action')+' · '+names[mismatch.wanted]))
    }
    position.textContent=cursor+' / '+(frames.length-1)
    range.value=cursor
    range.setAttribute('aria-valuetext',t('Passo ','Step ')+cursor+t(' de ',' of ')+(frames.length-1)
      +t('. A bordo, ','. On board, ')+occupied+t('. Lugares livres, ','. Free seats, ')+f.free+'.')
    prev.disabled=first.disabled=cursor===0
    next.disabled=finish.disabled=cursor===frames.length-1
    table.replaceChildren(...frames.slice(0,cursor+1).map((r,j)=>el('tr','',el('td','',String(j)),el('td','',sample.groups[r.i]?letter(r.i):'—'),el('td','',describe(r)),el('td','',String(r.free)))))
  }
  function update(i=0){
    // The guided explanation refers to specific groups in the original line.
    clue.hidden=sample.capacity!==b.sample.capacity||sample.groups.length!==b.sample.groups.length||
      sample.groups.some(([n,valid],j)=>n!==b.sample.groups[j][0]||valid!==b.sample.groups[j][1])
    state.sample=sample
    frames=trace(sample,rules)
    mismatch=edit?diagnose(sample,rules,b.policy):null
    range.max=frames.length-1
    seek(i)
  }
  function picker(list,value,label,onchange){
    const select=el('select')
    select.setAttribute('aria-label',label)
    for(const key of list)select.add(new Option(names[key]??key,key))
    select.value=value
    select.onchange=()=>onchange(select.value)
    return select
  }
  function change(index){
    state.source=JSON.stringify(rules)
    answer.className='response'
    answer.replaceChildren()
    checks.replaceChildren()
    report(false)
    if(index!==undefined){
      drawRules()
      const control=listing.children[index]?.querySelector('select')??add
      control.focus()
    }
    update()
  }
  function drawRules(){
    listing.replaceChildren()
    if(!rules.length)listing.append(el('li','emptyRule',t('A fila ainda não tem regras. Adicione a primeira.','No rules yet. Add the first one.')))
    rules.forEach(([condition,action],i)=>{
      const li=el('li','',el('b','',String(i+1)))
      if(edit){
        const label=t('Regra ','Rule ')+(i+1)
        const remove=button('×',()=>{rules.splice(i,1);change(i)})
        remove.setAttribute('aria-label',t('Excluir regra ','Delete rule ')+(i+1))
        li.append(picker(list,condition,label+t(' · condição',' · condition'),k=>{rules[i][0]=k;change()}),
          picker(actions,action,label+t(' · ação',' · action'),k=>{rules[i][1]=k;change()}),remove)
      }else li.append(el('span','',names[condition]+' → '+names[action]))
      listing.append(li)
    })
    add.disabled=rules.length>=limit
  }
  function swap(input,at=0){
    Object.assign(sample,structuredClone(input))
    drawSettings()
    update(at)
  }
  function drawSettings(focusIndex){
    const counts=Array.from({length:9},(_,i)=>String(i+1))
    const capacity=t('Lugares','Seats')
    controls.replaceChildren(el('label','',capacity,picker(counts.slice(0,8),sample.capacity,capacity,v=>{sample.capacity=Number(v);update()})))
    sample.groups.forEach(([n,ok],i)=>{
      const label=t('Grupo ','Group ')+letter(i)
      const row=el('div','',el('label','',label,picker(counts,n,label,v=>{sample.groups[i][0]=Number(v);update()})))
      if(tickets){
        const pass=el('input')
        pass.type='checkbox'
        pass.checked=ok
        pass.setAttribute('aria-label',t('Bilhete','Ticket')+' · '+label)
        pass.onchange=()=>{sample.groups[i][1]=pass.checked;update()}
        row.append(el('label','',pass,t('Bilhete','Ticket')))
      }
      const remove=button('×',()=>{sample.groups.splice(i,1);drawSettings(i);update()})
      remove.setAttribute('aria-label',t('Excluir grupo ','Delete group ')+letter(i))
      row.append(remove)
      controls.append(row)
    })
    const append=button(t('+ Grupo','+ Group'),()=>{sample.groups.push([1,true]);drawSettings(sample.groups.length-1);update()})
    append.disabled=sample.groups.length>=8
    const original=button(t('Fila original','Original line'),()=>{swap(b.sample);controls.lastElementChild.focus()})
    controls.append(append,original)
    if(focusIndex!==undefined)(controls.querySelectorAll(':scope > div select')[focusIndex]??append).focus()
  }
  function verify(){
    checks.replaceChildren()
    if(!rules.length){feedback(answer,false,t('Adicione uma regra antes de testar.','Add a rule before testing.'),t);return}
    const inputs=[b.sample,...b.cases]
    let failures=0
    for(const [i,input] of inputs.entries()){
      const failure=diagnose(input,rules,b.policy)
      if(failure)failures++
      const label=(failure?'× ':'✓ ')+t('Fila ','Line ')+(i+1)+' · '+input.capacity+t(' lugares',' seats')
      const show=button(label,()=>{swap(input,failure?.at??0);log.focus()})
      checks.append(show)
      if(failure){
        const {i:j,wanted,actual,free}=failure
        const action=actual==='overflow'?t('lotação excedida','over capacity'):names[actual]
        checks.append(el('p','',t('Grupo ','Group ')+letter(j)+' · '+input.groups[j][0]+t(input.groups[j][0]===1?' pessoa, ':' pessoas, ',input.groups[j][0]===1?' person, ':' people, ')+free+t(free===1?' lugar livre. Resultado':' lugares livres. Resultado',free===1?' free seat. Result':' free seats. Result')+' “'+action+'”. '+t('Esperado','Expected')+' “'+names[wanted]+'”.'))
        if(failures===1)swap(input,failure.at)
      }
    }
    if(!failures)swap(b.sample,trace(b.sample,rules).length-1)
    feedback(answer,!failures,failures?b.hint:b.feedback,t)
    report(!failures)
  }
  log.tabIndex=-1
  drawRules()
  drawSettings()
  update(state.cursor)
  return root
}
