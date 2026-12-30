// Only authenticated accounts have a notebook and a personal profile.
export function profileMenu(session){
 const t=(pt,en)=>document.documentElement.lang.startsWith('en')?en:pt
 const url=path=>'#/'+t('pt','en')+'/'+path
 const courseLink=id=>url('data-engineering/2026.12/'+id)
 const main=document.querySelector('main')
 const account=()=>customElements.get('academy-enrollment')?.profile?.()
 const paths={
  edit:'m4 16 12-12 4 4-12 12H4z M13 7l4 4',
  book:'M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 1-2-2z M4 18h15 M9 3v9l3-2 3 2V3',
  account:'M2 8l10-5 10 5-10 5z M6 10v6q6 5 12 0v-6 M22 8v8',
  backup:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
  leave:'M10 4H4v16h6 M10 12h11m-4-4 4 4-4 4',
  sync:'M4 10a8 8 0 0 1 14-3l2 3m0-6v6h-6 M20 14a8 8 0 0 1-14 3l-2-3m0 6v-6h6',
  next:'M4 12h16m-6-6 6 6-6 6'
 }
 const icon=k=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
 const shapes=[
  '<circle cx="24" cy="19" r="8" fill="var(--limewash)" stroke="var(--deep)" stroke-width="2"/><path d="M9 48q0-18 15-18t15 18" fill="var(--limewash)" stroke="var(--deep)" stroke-width="2"/>',
  '<path fill="var(--limewash)" d="M22 7 8 28h14zM24 12v16h14z"/><path fill="var(--logo-accent)" d="M6 30h35l-7 6H13z"/><path d="M23 7v23M6 30h35l-7 6H13z" fill="none" stroke="var(--deep)" stroke-width="1.6"/>',
  '<path fill="var(--rock)" d="M0 39l16-7 14 2 18 12H0z"/><path fill="var(--limewash)" d="M15 34l3-19h9l3 19z"/><path fill="#cd5733" d="M17 21l11-3 1 5-12 3zm-1 9 13-3 1 5-15 2zm-1-19 7-5 8 5z"/><path fill="var(--lamp)" stroke="var(--deep)" stroke-width="1.5" d="M18 11h9v5h-9z"/>'
 ]
 const portrait=i=>`<svg viewBox="0 0 48 48" class="portrait" aria-hidden="true"><path fill="var(--sky)" d="M0 0h48v48H0z"/><circle cx="36" cy="11" r="4" fill="var(--lamp)"/><path fill="var(--sea)" d="M0 30h48v18H0z"/><path stroke="var(--spume)" d="M1 34h10m18 6h17M6 42h10m19-9h8"/>${shapes[i]}</svg>`
 const warnings=()=>({
  unavailable:t('Não foi possível atualizar seu perfil. Verifique a conexão e tente novamente.','We couldn’t update your profile. Check your connection and try again.'),
  conflict:t('Seu perfil mudou em outro aparelho. Cancele para ver as mudanças ou salve novamente para substituí-las.','Your profile changed on another device. Cancel to see those changes or save again to overwrite them.'),
  budget:t('Você atingiu o limite de consultas ou edições do perfil em 24 horas. Tente mais tarde.','You’ve reached the 24-hour limit for profile requests or edits. Try again later.'),
  invalid:t('Use até 32 caracteres em uma única linha.','Enter up to 32 characters on one line.'),
  saving:t('Salvando…','Saving…'),
  loading:t('Carregando perfil…','Loading your profile…')
 })
 const clean=value=>typeof value==='string'?value.trim().slice(0,32):''
 function identity(a){
  const pref=session.book?.appearance()||{}
  const own=!!a?.signed&&!!session.book&&!a.busy
  const nickname=own?clean(pref.nickname):''
  const avatar=own&&Number.isInteger(pref.avatar)&&shapes[pref.avatar]?pref.avatar:a?.signed?-1:0
  const fallback=a?.signed?clean(a.name)||t('Minha conta','My account'):t('Visitante','Guest')
  return {nickname,avatar,fallback,canEdit:own&&!!a.preferences}
 }
 let root,trigger,pop
 function mount(){
  if(root)return root
  root=document.createElement('div')
  root.className='profile'
  root.innerHTML='<button type="button" class="profileToggle" aria-expanded="false" aria-controls="profilePanel"></button><section id="profilePanel" class="profilePanel" hidden></section>'
  trigger=root.firstElementChild
  pop=root.lastElementChild
  pop.ariaLabel=t('Meu perfil','My profile')
  trigger.onclick=()=>{
   if(!pop.hidden)return close()
   const a=account()
   if(a?.loginDialog)return a.login()
   pop.hidden=false;trigger.ariaExpanded='true';refresh();pop.scrollTop=0
  }
  return root
 }
 function close(focus=false){
  if(!pop||pop.hidden)return
  pop.hidden=true
  trigger.ariaExpanded='false'
  pop.replaceChildren()
  if(focus)trigger.focus({preventScroll:true})
 }
 function focusAccount(){
  const panel=document.querySelector('academy-enrollment')
  if(!panel)return false
  panel.tabIndex=-1
  panel.focus({preventScroll:true})
  panel.scrollIntoView({block:'center'})
  return true
 }
 function edit(){
  const a=account(), book=session.book
  const {nickname,avatar,fallback}=identity(a)
  const prefs=a.preferences
  const saveLabel=t('Salvar','Save')
  const opts=[[0,t('Pessoa','Person')],[1,t('Veleiro','Sailboat')],[2,t('Farol','Lighthouse')]]
  opts.unshift([-1,t('Inicial','Initial')])
  pop.innerHTML=`<form class="profileEdit"><h2>${t('Editar perfil','Edit profile')}</h2>
   <label>${t('Nome de exibição','Display name')}<input name="nickname" maxlength="32" autocomplete="off"></label>
   <fieldset><legend>Avatar</legend>${opts.map(([i,n])=>`<label><input type="radio" name="avatar" value="${i}" aria-label="${n}" ${avatar===i?'checked':''}>${i===-1?'<span class="portrait initials"></span>':portrait(i)}</label>`).join('')}</fieldset>
   <p>${t('Seu nome e avatar aparecem em todos os aparelhos em que você entrar no Open Data.','Your name and avatar appear on every device you use to sign in to Open Data.')}</p>
   <p role="status"></p>
   <div><button type="button">${t('Cancelar','Cancel')}</button><button class="profilePrimary">${saveLabel}</button></div></form>`
  const form=pop.firstElementChild
  form.elements.nickname.placeholder=fallback
  form.elements.nickname.value=nickname
  const initial=form.querySelector('.initials')
  if(initial){
   const update=()=>{initial.textContent=Array.from(clean(form.elements.nickname.value)||clean(a.name)||a.hint||'•')[0].toUpperCase()}
   form.elements.nickname.oninput=update
   update()
  }
  form.elements.nickname.focus()
  const finish=()=>{form.remove();refresh();pop.querySelector('[data-profile="edit"]')?.focus()}
  form.querySelector('button').onclick=finish
  const submit=form.querySelector('.profilePrimary'),status=form.querySelector('[role=status]')
  function display(result){
   status.textContent=warnings()[result]||''
   const busy=['saving','loading'].includes(result)
   for(const el of form.elements)el.disabled=busy
   submit.disabled=busy||result==='budget'
   submit.textContent=prefs?.status==='unavailable'?t('Recarregar perfil','Reload profile'):saveLabel
  }
  display(prefs.status)
  form.onsubmit=async e=>{
   e.preventDefault()
   if(book!==session.book||!identity(account()).canEdit)return close(true)
   if(submit.disabled)return
   const nick=clean(form.elements.nickname.value),choice=Number(form.elements.avatar.value)
   const reload=prefs.status==='unavailable'
   let result
   display(reload?'loading':'saving')
   try{result=reload?await prefs.load():await prefs.save(nick,choice)}
   catch{result='unavailable'}
   if(book!==session.book)return
   if(!form.isConnected){refresh();return}
   if(result==='ready')return edit()
   if(result!=='saved'){display(result);return}
   finish()
   pop.querySelector('[role=status]').textContent=t('Perfil salvo.','Profile saved.')
  }
 }
 function refresh(){
  if(!root)return
  const a=account(), signed=a?.signed, local=!session.book
  const {nickname,avatar,fallback,canEdit}=identity(a)
  const name=nickname||fallback
  const label=a?.login?t('Entrar','Sign in'):t('Meu perfil','My profile')
  trigger.classList.toggle('signIn',!!a?.login)
  const pending=session.book?.unsynced?.().length||0
  const hint=pending?t('Sincronização pendente','Sync pending'):''
  if(a?.loginDialog){
   trigger.setAttribute('aria-haspopup','dialog')
   trigger.removeAttribute('aria-expanded')
   trigger.removeAttribute('aria-controls')
  }else{
   trigger.removeAttribute('aria-haspopup')
   trigger.ariaExpanded=String(!pop.hidden)
   trigger.setAttribute('aria-controls','profilePanel')
  }
  trigger.ariaLabel=a?.loginDialog?label:[label,name,hint].filter(Boolean).join(' · ')
  trigger.title=hint||label
  trigger.innerHTML=avatar===-1?'<span class="portrait initials"></span>':portrait(avatar)
  if(pending)trigger.insertAdjacentHTML('beforeend','<svg class="pendingMark" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 11V3m-3.5 3.5L8 3l3.5 3.5M3 11v2h10v-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>')
  if(a?.login)trigger.insertAdjacentHTML('beforeend','<b>'+label+'</b>')
  if(avatar===-1)trigger.firstElementChild.textContent=Array.from(nickname||clean(a.name)||a.hint||'•')[0].toUpperCase()
  if(pop.hidden||pop.querySelector('form')&&canEdit)return
  const active=pop.contains(document.activeElement)?document.activeElement.dataset.profile:null
  const {done,total,resume,units,lessons,projects,optional,title}=session.summary()
  const ongoing=Object.values(units).filter(stage=>stage===1||stage===2).length
  const link=(key,title,href)=>`<a data-profile="${key}" href="${href}">${icon(key)}${title}</a>`
  const action=(key,title)=>`<button type="button" data-profile="${key}">${icon(key)}${title}</button>`
  const caption=session.book?.temporary()?t('Só nesta aba','This tab only'):signed?
   [a.hint,local?t('Progresso desativado','Progress unavailable'):a.restore?t('Somente leitura','Read only'):a.state==='enrolled'?t('Matrícula ativa','Enrolled'):t('Conectado','Signed in')].filter(Boolean).join(' · '):
   t('O progresso não fica salvo.','Progress is not saved.')
  pop.innerHTML=`<div class="profileWho"><div><h2 dir="auto"></h2><p></p></div>${canEdit&&!['saving','loading'].includes(a.preferences.status)?`<button type="button" data-profile="edit" aria-label="${t('Editar perfil','Edit profile')}">${icon('edit')}</button>`:''}</div>
   ${local?'':`<div class="profileStudy">
    <div><strong>${t('Etapas essenciais','Core steps')}</strong><span>${done} / ${total}</span></div>
    <progress aria-label="${t('Etapas essenciais','Core steps')}" value="${done}" max="${total}"></progress>
    <p class="profileBreakdown">${t('Aulas','Lessons')} ${lessons.done}/${lessons.total} · ${t('Projetos','Projects')} ${projects.done}/${projects.total} · ${t('Opcionais','Optional')} ${optional.done}/${optional.total}</p>
    ${ongoing?`<p class="profileOngoing">${ongoing}${ongoing===1?t(' etapa em andamento',' step in progress'):t(' etapas em andamento',' steps in progress')}</p>`:''}
    ${resume?`<a data-profile="resume" href="${resume.path?url(resume.path):courseLink(resume.id)}"><span><b>${units[resume.key??resume.id]?t('Continuar','Resume'):t('Começar','Start')} · ${resume.id}</b><span class="resumeCourse"></span></span>${icon('next')}</a>`:''}
   </div>`}
   <div class="profileRows">
    ${local?link('book',t('Ver as aulas','View lessons'),url('courses/data-engineering/2026.12')):link('book',t('Meu aprendizado','My learning'),url('learning'))}
    ${a&&(signed||a.restore)?link('account',a.restore?t('Recuperar progresso','Restore progress'):a.profileOnly?t('Minha conta','My account'):t('Minha matrícula','My enrollment'),url('learning')+'?account'):''}
    ${a?.sync?action('sync',a.automatic?t('Tentar novamente','Try again'):t('Sincronizar progresso','Sync progress')):''}
    ${action('backup',local?t('Privacidade','Privacy'):t('Backup e privacidade','Backup and privacy'))}
   </div>
   <p role="status"></p><div class="profileActions"></div>`
  const courseName=pop.querySelector('.resumeCourse')
  if(courseName)courseName.textContent=title||t('Engenharia de dados','Data Engineering')
  const who=pop.firstElementChild
  who.prepend(trigger.firstElementChild.cloneNode(true))
  who.querySelector('h2').textContent=name
  who.querySelector('p').textContent=caption
  const note=pop.querySelector('[role=status]'),bar=pop.lastElementChild
  if(a){
   if(a.restore||a.busy||!['guest','available','enrolled'].includes(a.state))note.textContent=a.notice?t(...a.notice):''
   if(a.automatic&&a.syncState)note.textContent=t(...a.syncNote)
   else if(a.syncState==='pending')note.textContent=t('Sincronize antes de continuar em outro aparelho.','Sync before you switch devices.')
   else if(a.syncState==='synced')note.textContent=t('Progresso sincronizado.','Progress synced.')
   else if(a.syncState&&a.syncState!=='ready')note.textContent=t(...a.syncNote)
   if(a.preferences&&a.preferences.status!=='ready')note.textContent=warnings()[a.preferences.status]
   if(a.login){
    if(a.state==='guest')note.textContent=a.profiles?t('Contas de teste','Test accounts'):t(...a.notice)
    for(const [profile,n] of Object.entries(a.profiles||{google:''})){
     const b=document.createElement('button')
     b.type='button'
     b.dataset.profile='login-'+profile
     if(n)b.ariaLabel=t('Entrar como ','Sign in as ')+n
     b.textContent=n||t('Entrar com Google','Sign in with Google')
     if(!n)b.className='profilePrimary'
     b.onclick=()=>a.login(profile)
     bar.append(b)
    }
   }
   if(a.leave){
    bar.innerHTML=action('leave',t('Sair','Sign out'))
    bar.firstElementChild.onclick=a.leave
   }
  }
  const on=(key,fn)=>{const el=pop.querySelector('[data-profile="'+key+'"]');if(el)el.onclick=fn}
  if(pending&&a?.sync){
   const send=pop.querySelector('[data-profile=sync]')
   const count=document.createElement('small')
   count.textContent=pending===1?t('1 etapa pendente','1 step pending'):pending+t(' etapas pendentes',' steps pending')
   const text=document.createElement('span')
   text.append(send.lastChild,count)
   send.append(text)
   send.classList.add('waiting')
  }
  on('edit',edit)
  on('backup',()=>{close();session.openBackup()})
  on('sync',a?.sync)
  pop.querySelectorAll('a').forEach(el=>el.onclick=e=>{
   close(true)
   if(el.hash===location.hash){e.preventDefault();focusAccount();if(el.dataset.profile!=='account')main.focus({preventScroll:true})}
  })
  if(active)([...pop.querySelectorAll('[data-profile]')].find(el=>el.dataset.profile===active)||trigger).focus({preventScroll:true})
 }
 for(const type of ['click','focusin'])document.addEventListener(type,e=>{if(root?.isConnected&&!e.composedPath().includes(root))close()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)})
 document.addEventListener('academy-account',refresh)
 return {mount,refresh,focusAccount}
}
