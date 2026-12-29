import {el,button,status} from '../dom.mjs'

// The desk is a model of the agreed rules, independent of the student's execution.
export function ledger(events,limit){
  const loans=new Map(),rejected=[]
  return events.map(([id,action],i)=>{
    let reason=''
    if(!id)reason='blank'
    else if(action==='OUT'){
      if(loans.has(id))reason='duplicate'
      else loans.set(id,0)
    }else if(action==='IN'||action==='EXT'){
      if(!loans.has(id))reason='missing'
      else if(action==='IN')loans.delete(id)
      else if(loans.get(id)>=limit)reason='limit'
      else loans.set(id,loans.get(id)+1)
    }else reason='unknown'
    if(reason)rejected.push(i+1)
    return {id,action,reason,active:new Map(loans),rejected:[...rejected]}
  })
}

export function loanDesk({lang,t,signal},source){
  const pane=el('section','loanDesk')
  const heading=el('strong','',t('Livro de empréstimos','Loan register'))
  const select=el('select')
  for(let i=0;i<=2;i++)select.add(new Option(String(i),String(i)))
  const controls=el('label','',t('Limite para simular','Trial limit'),select)
  const strip=el('div','loanSlips'),detail=el('div','loanDetail')
  strip.setAttribute('role','group')
  strip.setAttribute('aria-label',t('Posição, exemplar e ação','Position, copy ID and action'))
  detail.setAttribute('role','status')
  const reasons={
    blank:t('Falta o código do exemplar.','The copy ID is missing.'),
    duplicate:t('Este exemplar já está emprestado.','This copy is already out.'),
    missing:t('Não há empréstimo ativo para esse código.','No active loan exists for this ID.'),
    limit:t('O limite de renovações foi atingido.','The renewal limit has been reached.'),
    unknown:t('A ação não faz parte do contrato.','The action is unknown.')
  }
  const accepted={OUT:t('Retirada registrada.','Checked out.'),IN:t('Exemplar devolvido.','Returned.'),EXT:t('Renovação registrada.','Renewed.')}
  let events=[],step=0,scenario=-1
  const back=button(t('← Voltar','← Back'),()=>show(step-1))
  const next=button(t('Avançar →','Next →'),()=>show(step+1))
  const marker=el('strong')
  function show(n){
    step=n
    const row=ledger(events,+select.value)[step-1]
    marker.textContent=step+' / '+events.length
    back.disabled=!step
    next.disabled=step===events.length
    Array.from(strip.children,(part,i)=>part.setAttribute('aria-pressed',String(i+1===step)))
    const summary=row?(row.reason?t('Recusa · ','Refused · ')+reasons[row.reason]:accepted[row.action]):
      events.length?t('Antes do primeiro registro','Before the first record'):t('Turno sem movimentos','No movements this shift')
    const balance=el('div','loanBalance')
    for(const [code,count] of row?.active??[])balance.append(el('code','',code+' · '+count))
    if(!balance.children.length)balance.textContent=t('Nenhum exemplar emprestado','No copies out')
    const refused=row?.rejected.join(', ')||t('nenhuma','none')
    detail.replaceChildren(el('strong','',summary),
      el('small','',t('Empréstimos ativos · renovações','Active loans · renewals')),balance,
      el('span','',t('Posições recusadas: ','Refused positions: ')+refused))
  }
  select.onchange=()=>show(step)
  const message=status()
  async function download(full){
    const code=source()
    message.textContent=t('Preparando os arquivos…','Preparing files…')
    try{
      const [{kitZip},response]=await Promise.all([import('../zip.mjs'),fetch('content/'+lang+'/python-foundations/2026.12/loans.json',
        {signal,credentials:'omit',mode:'same-origin',redirect:'error'})])
      if(!response.ok)throw Error('kit')
      const {base,support}=await response.json()
      if(signal.aborted)return
      const files=full?{...base,...support,'rules.py':code+'\n'}:base
      const a=el('a')
      a.download='P12-'+(full?t('projeto','project'):t('inicio','starter'))+'-'+lang+'.zip'
      a.href=URL.createObjectURL(kitZip(files))
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),3000)
      message.textContent=a.download
    }catch{if(!signal.aborted)message.textContent=t('Falha no download. Tente de novo.','Download failed. Try again.')}
  }
  const starter=button(t('Arquivos de partida (.zip)','Starter files (.zip)'),()=>download(false))
  const project=button(t('Baixar meu projeto (.zip)','Download my project (.zip)'),()=>download(true))
  pane.append(el('div','loanTitle',heading,controls),strip,detail,el('div','loanPaging',back,marker,next),
    el('small','',t('A simulação segue o contrato. Execute seu código para comparar.','This preview follows the contract. Run your code to compare.')))
  const files=el('div','loanDownloads',el('div','options',starter,project),message)
  return {pane,files,draw(i,values){
    project.disabled=!source().trim()
    if(scenario===i)return
    scenario=i
    events=values[0]
    select.value=String(values[1])
    strip.replaceChildren()
    events.forEach(([id,action],index)=>{
      const ticket=button('',()=>show(index+1))
      ticket.append(el('small','',String(index+1).padStart(2,'0')),el('strong','',id||t('vazio','empty')),el('code','',action))
      strip.append(ticket)
    })
    show(0)
  }}
}
