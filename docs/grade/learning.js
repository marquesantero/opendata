const Learning=(()=>{
 let book=null,observer
 const extension=id=>Edition.extensions.includes(id)
 const label=stage=>[t('Ainda não comecei','Not started'),t('Comecei','Started'),t('Pratiquei','Practiced'),t('Concluí','Completed')][stage||0]
 const name=()=>t('Meu aprendizado','My learning')
 function labNotice(available){
  if(!available)return t('Baixe o que quiser guardar antes de recarregar.','Download anything you want to keep before reloading.')
  return book?t('Os rascunhos ficam nesta aba. Baixe os arquivos que quiser guardar.','Drafts stay in this tab. Download any files you want to keep.'):
   t('Como visitante, você pode praticar à vontade. Seu progresso não fica salvo.','You can practice as a guest. Your progress won’t be saved.')
 }
 function init(){
  // Workshops replace their article when moving between steps.
  observer=new MutationObserver(()=>{if(!main.querySelector('.recordStudy'))mountLesson()})
  observer.observe(main,{childList:true,subtree:true})
  document.addEventListener('academy-account',()=>{
   const box=main.querySelector('.recordStudy')
   if(book&&box)update(box)
  })
  main.addEventListener('click',e=>{
   const key=location.hash.split('/')[3],btn=e.target.closest('button')
   if(!book||id!=='grade'||!findUnit(key)||!btn?.closest('article'))return
   if(btn.dataset.record){
    const box=btn.closest('.recordStudy')
    book.mark(key,Number(btn.dataset.record)).then(()=>{
     if(box?.isConnected)box.querySelector('[role=status]').focus({preventScroll:true})
    })
    return
   }
   if(btn.matches('[data-stage],[data-py-step],[data-sql-step],[data-ig-step]'))book.mark(key,1)
   const action=['proc','ops','dq','cloud','sec','arch','product','ing'].map(k=>btn.dataset[k]).find(Boolean)
   if(action&&/^(?:run-|test|attempt|apply|simulate|check|publish|deploy|commit|write|approve|verify|db-all|db-replay|finish|replay|advance|recover|rollback|task-|prediction-|answer-)/.test(action))book.mark(key,2)
   if(btn.matches('[data-run],[data-set],[data-checknow],[data-sample],[data-sql="run"],[data-tool="run"],[data-ing="run"],[data-ing="db-commit"],[data-verify],[data-check-outage],[data-pick]'))book.mark(key,2)
  },true)
 }
 function selectProfile(next=null){
  if(book&&book!==next)book.close()
  book=next
  if(typeof IngestCourse!=='undefined')IngestCourse.switchProfile()
  for(const note of main.querySelectorAll('.saved'))note.textContent=labNotice(true)
  refresh()
  // Drop any pending import from the previous profile.
  // Switching from the header must keep the current lab and unsaved editor intact.
  const transfer=document.querySelector('.foot .transfer')
  if(transfer){
   const footer=transfer.parentElement
   transfer.remove()
   Progress.mount(footer)
  }
 }
 function refresh(){
  if(typeof Profile!=='undefined')Profile.refresh()
  if(id==='learning'){
   const expanded=[...main.querySelectorAll('details[open]')].map(el=>el.id)
   const focus=main.contains(document.activeElement)?document.activeElement.id:null
   main.innerHTML=page()
   for(const key of expanded)if(key&&document.getElementById(key))document.getElementById(key).open=true
   main.querySelector('[data-backup]')?.addEventListener('click',openBackup)
   if(focus)document.getElementById(focus)?.focus({preventScroll:true})
  }
  const box=main.querySelector('.recordStudy')
  if(box&&book)update(box)
  else if(box)box.remove()
  else mountLesson()
  if(id==='home'){
   const {units,resume}=summary()
   const started=Object.keys(units).length>0
   const link=main.querySelector('.entryLesson a')
   if(!link)return
   if(!resume){
    link.href=url('learning')
    link.textContent=name()+' →'
    main.querySelector('.entryLesson span').textContent=t('Percurso essencial concluído','Core path completed')
    return
   }
   link.href=courseLink(resume.id)
   link.textContent=(started?resume.id+' · '+unitText(resume)[0]:t('Comece com duas compras na loja Farol','Start with two purchases at Farol'))+' →'
   main.querySelector('.entryLesson span').textContent=started?t('Continuar de onde parei','Pick up where I left off'):t('É sua primeira aula?','First lesson?')
  }
 }
 function update(box){
  const stage=book.snapshot().units[box.dataset.unit]||0
  const account=customElements.get('academy-enrollment')?.profile?.()
  const local=book.unsynced().includes(box.dataset.unit)
  const status=box.querySelector('[role=status]'),send=box.querySelector('[data-lesson-sync]')
  const temporary=book.temporary()
  const saved=temporary?t('Só nesta aba. Baixe uma cópia antes de sair.','Only in this tab. Download a copy before leaving.'):
    local?t('Salvo neste aparelho','Saved on this device'):t('Sincronizado','Synced')
  status.textContent=[label(stage),stage&&saved].filter(Boolean).join(' · ')
  send.hidden=!local||!account?.sync||temporary
  send.onclick=async()=>{
   const current=book
   await account.sync()
   if(current===book&&box.isConnected)status.focus({preventScroll:true})
  }
  const note=box.querySelector('.lessonSyncNote')
  note.hidden=!local||!account?.syncNote||['ready','pending','synced','empty'].includes(account.syncState)
  note.textContent=note.hidden?'':t(...account.syncNote)
  for(const b of box.querySelectorAll('[data-record]')){
   b.hidden=stage>=+b.dataset.record
  }
  box.querySelector('details').hidden=stage===3
 }
 function mountLesson(){
  if(!book||id!=='grade')return
  const u=findUnit(location.hash.split('/')[3]),article=main.querySelector('.study article')
  if(!article||!u||article.querySelector('.recordStudy'))return
  const box=document.createElement('section')
  box.className='recordStudy'
  box.dataset.unit=u.id
  const next=sequence[sequence.indexOf(u)+1]
  const suggested=u.recommended?.map(relatedUnit).join(' · ')
  const skip=next&&extension(next.id)&&!extension(u.id)?sequence.slice(sequence.indexOf(u)+1).find(v=>!extension(v.id)):null
  box.innerHTML=`<div><a href="${url('learning')}">${name()} ↗</a><span role="status" tabindex="-1"></span></div>
   <button type="button" data-lesson-sync hidden>${t('Sincronizar progresso','Sync progress')}</button>
   <p class="lessonSyncNote" role="status" hidden></p>
   <button data-record="1">${t('Marcar como iniciada','Mark as started')}</button>
   <button data-record="2">${t('Já fiz uma tentativa','I tried the exercise')}</button>
   <details><summary>${t('Posso concluir esta etapa?','Am I ready to finish?')}</summary><p>${unitText(u)[4]}</p>
   <button data-record="3">${t('Conferi e concluí','I checked my work. Mark complete')}</button></details>
   ${skip?' <p>'+t('A seguir há conteúdo opcional. Para seguir pelo essencial, vá a ','The next section is optional. To stay on the core path, go to ')+relatedUnit(skip.id)+'.</p>':''}`
  if(suggested)box.insertAdjacentHTML('beforeend','<p>'+t('Para se aprofundar','Optional reading')+' · '+suggested+'</p>')
  const travel=article.querySelector('.travel')
  if(travel)travel.after(box);else article.append(box)
  update(box)
 }
 function summary(preview=null){
  const {units,last}=preview||book?.snapshot()||{units:{},last:null}
  const goal=sequence.find(u=>!extension(u.id)&&units[u.id]!==3)
  // A restored device has stages, but no remote browsing history.
  const unfinished=last?null:sequence.find(u=>units[u.id]&&units[u.id]<3)
  const resume=last&&units[last]!==3?findUnit(last):unfinished||goal
  return {units,last,resume,done:sequence.filter(u=>units[u.id]===3).length,total:sequence.length}
 }
 function page(preview=null){
  if(!preview&&!book){
   const pilot=customElements.get('academy-enrollment')
   return `<div class="journal"><section class="logHead"><div>
    <h1>${name()}</h1>
    <p>${pilot?t('Você pode fazer todas as aulas sem cadastro. Entre para salvar seu progresso e continuar em outro aparelho.','You can take every lesson without signing up. Sign in to save your progress and pick up on another device.'):t('Todas as aulas e atividades estão abertas. Nesta prévia, você estuda como visitante e o progresso não fica salvo.','All lessons and activities are open. In this preview you study as a guest and your progress is not saved.')}</p>
    <a class="btn" href="${url('grade')}">${t('Ver as aulas','View lessons')} ${arrow}</a>
   </div><div class="logCoast">${coast()}</div></section>
   ${pilot?'<academy-enrollment></academy-enrollment>':''}</div>`
  }
  const {units,resume}=summary(preview)
  const counts=list=>list.filter(u=>units[u.id]===3).length+' / '+list.length
  const groups=[[t('Aulas essenciais','Core lessons'),sequence.filter(u=>!extension(u.id)&&!u.id.startsWith('P'))],
   [t('Projetos','Projects'),sequence.filter(u=>u.id.startsWith('P'))],
   [t('Extensões','Extensions'),sequence.filter(u=>extension(u.id))]]
  const links=outline.map(a=>{
   const num=a.units[0].id.slice(0,2)
   return `<details id="learn-${num}" ${a.units.some(u=>u===resume)?'open':''}><summary id="summary-${num}"><span>${num}</span>${fields[a.index][lang+1]}<b>${counts(a.units)}</b></summary>
   ${a.units.map(u=>`<a href="${courseLink(u.id)}"><span>${u.id}</span><span>${unitText(u)[0]}${extension(u.id)?' · '+t('opcional','optional'):''}</span><small data-level="${units[u.id]||0}">${units[u.id]===3?'✓ ':''}${label(units[u.id])}</small></a>`).join('')}</details>`
  }).join('')
  if(preview)return `<section class="journal"><h2>${name()}</h2>
   <div class="logCounts">${groups.map(([title,list])=>`<div>${title}<strong>${counts(list)}</strong></div>`).join('')}</div>
   <div class="logBody"><section>${links}</section><aside>${t('Exemplo fictício. Abrir uma aula leva ao modo visitante.','Test data. Opening a lesson takes you to guest mode.')}</aside></div></section>`
  return `<div class="crumb"><a href="${url('home')}">${t('Início','Home')}</a> / <a href="${url('grade')}">${t('Grade curricular','Curriculum')}</a></div>
  <div class="journal"><section class="logHead"><div><h1>${name()}</h1>
  <p>${resume?(units[resume.id]?t('Continue de onde parou','Pick up where you left off'):Object.keys(units).length?t('Próxima etapa do percurso essencial','Next on the core path'):t('Para começar, acompanhe duas compras na loja Farol.','Start by following two purchases at Farol.')):t('Você concluiu o percurso essencial. Escolha uma extensão ou reveja um projeto.','You finished the core path. Try an extension or revisit a project.')}</p>
  ${resume?`<a class="btn" href="${courseLink(resume.id)}">${resume.id} · ${unitText(resume)[0]} ${arrow}</a>`:''}</div><div class="logCoast">${coast()}</div></section>
  ${customElements.get('academy-enrollment')?'<academy-enrollment></academy-enrollment>':''}
  <div class="logCounts">${groups.map(([title,list])=>`<div>${title}<strong>${counts(list)}</strong><progress aria-label="${title}" max="${list.length}" value="${list.filter(u=>units[u.id]===3).length}"></progress></div>`).join('')}</div>
  <div class="logBody"><section><h2>${t('Suas 12 áreas','Your 12 areas')}</h2><p>${t('Os totais contam as etapas que você marcou como concluídas. As extensões entram no total da área e podem ficar para depois.','Totals count the steps you marked complete. Area totals include optional extensions, which you can save for later.')}</p>${links}</section>
  <aside><h2>${t('Para rever','For review')}</h2>${Review.agenda()}
  <h2>${t('Onde fica salvo?','Where is this saved?')}</h2>
  <p role="status">${book.temporary()?t('Só nesta aba. Baixe uma cópia agora para guardar seu avanço.','Only in this tab. Download a backup now to keep your progress.'):t('As marcações ficam nesta conta, neste aparelho. Use “Sincronizar progresso” para levar as aulas a outro aparelho. Baixe seus arquivos antes de fechar a aba.','Your lesson marks stay with this account on this device. Use “Sync progress” to take them to another device. Download your files before closing the tab.')}</p>
  <button class="btn" id="manage-copies" data-backup>${t('Gerenciar cópias','Manage backups')}</button>
  <p>${t('Edição','Edition')} ${Edition.version}</p></aside></div></div>`
 }
 function mount(){
  if(id==='learning')main.querySelector('[data-backup]')?.addEventListener('click',openBackup)
  if(id==='home')refresh()
  mountLesson()
 }
 function openBackup(){
  const panel=document.querySelector('.transfer')
  panel.open=true
  panel.querySelector('summary').focus()
  panel.scrollIntoView({block:'center'})
 }
 return {init,page,mount,labNotice,summary,openBackup,selectProfile,refresh,get book(){return book}}
})()
