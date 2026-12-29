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
 // Only validated outcomes can complete a graded unit. An open-ended activity
 // uses the learner's review on the final step instead.
 const requirements=Notebook.criteria
 const currentKey=()=>id==='grade'&&location.hash.split('/')[3]
 const readOnly=()=>customElements.get('academy-enrollment')?.profile?.().restore
 function mark(key,level){
  if(!book||!key||currentKey()!==key||readOnly()||!findUnit(key))return
  const {units,last}=book.snapshot()
  if(units[key]===3||last===key&&units[key]>=level)return
  return book.mark(key,level)
 }
 // Capture the account and route before an async runner starts.
 function assess(key,part){
  const owner=book,route=location.hash
  if(!owner||currentKey()!==key||readOnly())return ()=>{}
  const required=requirements(key)
  if(!required.includes(part))return ()=>{}
  return passed=>{
   if(owner!==book||route!==location.hash||owner.snapshot().units[key]===3)return
   if(owner.passed(key)[part]===!!passed)return
   return owner.assess(key,part,!!passed,required)
  }
 }
 function init(){
  observer=new MutationObserver(()=>{if(!main.querySelector('.recordStudy'))mountLesson()})
  observer.observe(main,{childList:true,subtree:true})
  document.addEventListener('academy-account',()=>{
   const box=main.querySelector('.recordStudy')
   if(book&&box)update(box)
  })
  // Reading can start before an exercise. Ignore route scrolls and editor scrolling.
  function reading(e){
   if(!book||!currentKey()||!e.target.closest?.('.study article')||
      e.target.closest('input,textarea,select,.cm-editor,pre,[contenteditable]'))return
   if(e.type==='keydown'&&!['PageDown','ArrowDown',' '].includes(e.key))return
   if(e.type==='wheel'&&e.deltaY<=0)return
   mark(currentKey(),1)
  }
  for(const type of ['wheel','touchmove','keydown'])main.addEventListener(type,reading,{passive:true})
  main.addEventListener('input',e=>{
   if(e.target.closest('.study article'))mark(currentKey(),1)
  },true)
  main.addEventListener('click',e=>{
   const key=currentKey(),btn=e.target.closest('button')
   if(!book||!key||!btn?.closest('article')||btn.closest('.recordStudy'))return
   const practice=btn.matches('[data-run],[data-set],[data-checknow],[data-sample],[data-sql="run"],[data-tool="run"],[data-tool="gitStep"],[data-ing="run"],[data-ing="db-commit"],[data-verify],[data-check-outage],[data-pick],[data-proc],[data-ops],[data-dq],[data-cloud],[data-sec],[data-arch],[data-product]')
   if(practice||btn.matches('[data-stage],[data-py-step],[data-sql-step],[data-ig-step]'))mark(key,practice?2:1)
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
    main.querySelector('.entryLesson span').textContent=t('Trilha essencial concluída','Core path completed')
    return
   }
   link.href=courseLink(resume.id)
   link.textContent=(started?resume.id+' · '+unitText(resume)[0]:t('Comece com duas compras na loja Farol','Start with two purchases at Farol'))+' →'
   main.querySelector('.entryLesson span').textContent=started?t('Continue de onde parou','Pick up where you left off'):t('É sua primeira aula?','First lesson?')
  }
 }
 function update(box){
  const stage=book.snapshot().units[box.dataset.unit]||0
  const account=customElements.get('academy-enrollment')?.profile?.()
  const local=book.unsynced().includes(box.dataset.unit)
  const status=box.querySelector('[role=status]'),send=box.querySelector('[data-lesson-sync]')
  const temporary=book.temporary()
  const saved=temporary?t('Só nesta aba. Baixe uma cópia antes de sair.','Only in this tab. Download a copy before leaving.'):
    account?.automatic&&account.syncState==='sync'?t('Salvando…','Saving…'):
    local?t('Salvo neste aparelho','Saved on this device'):account?.automatic?t('Progresso salvo','Progress saved'):t('Sincronizado','Synced')
  const key=box.dataset.unit,required=requirements(key),passed=book.passed(key)
  const count=required.filter(k=>passed[k]).length
  const countText=required.length>1&&stage!==3?t(count+' de '+required.length+' verificações',count+' of '+required.length+' checks'):''
  status.textContent=[label(stage),countText,stage&&saved].filter(Boolean).join(' · ')
  send.hidden=!account?.sync||temporary||(!account.automatic&&!local)
  send.textContent=account?.automatic?t('Tentar novamente','Try again'):t('Sincronizar progresso','Sync progress')
  send.onclick=()=>account?.sync?.()
  const note=box.querySelector('.lessonSyncNote')
  note.hidden=!account?.syncNote||['ready','pending','synced','empty','sync'].includes(account.syncState)||!account.automatic&&!local
  note.textContent=note.hidden?'':t(...account.syncNote)
  const guide=box.querySelector('.finishGuide')
  guide.hidden=stage===3
  const missing=required.filter(k=>!passed[k])
  // Offer a shortcut without replacing the editor or jumping on a background sync.
  const jump=box.querySelector('[data-continue-step]')
  const first=missing[0]
  const index=typeof first==='number'?first:first==='groupCheck'?2:
    /^q\d\d$/.test(first)?Math.min(3,Number(first.at(-1))):null
  const target=index===null?null:main.querySelectorAll('.study article .pathway button')[index]
  jump.hidden=!count||stage===3||!target||target.hasAttribute('aria-current')
  if(!jump.hidden){
   jump.textContent=t('Continuar na etapa ','Continue at step ')+(index+1)+' →'
   jump.onclick=()=>{
    target.click()
    main.querySelector('.study article .pathway [aria-current="step"]')?.focus()
   }
  }
  const steps=missing.filter(k=>typeof k==='number').map(k=>String(k+1))
  const numbers=new Intl.ListFormat(lang?'en-US':'pt-BR').format(steps)
  guide.textContent=!required.length?t('Ao terminar, confira sua resposta antes de avançar.','When you finish, review your answer before moving on.'):
    key==='P04'?t('Use “Verificar projeto” na última etapa para conferir a entrega.','Use “Check project” on the last step to check your work.'):
    steps.length===1?t('Confira sua resposta na etapa ','Check your answer in step ')+numbers+'.':
    steps.length?t('Confira suas respostas nas etapas ','Check your answers in steps ')+numbers+'.':
    missing.includes('notes')?t('Preencha as duas análises do projeto.','Fill in both project notes.'):
    key.startsWith('P')?t('A conclusão é automática quando a entrega atende aos critérios. Revise os textos por conta própria.','The project is complete when all delivery checks pass. Review your writing yourself.'):
    t('Responda às perguntas da aula. Você mantém os acertos das tentativas anteriores.','Answer the lesson questions. You keep credit for earlier correct answers.')
  const finish=box.querySelector('[data-finish]')
  const final=main.querySelector('.study [aria-current="step"]')
  finish.hidden=stage===3||required.length>0||!final?.matches('[data-ig-step="3"]')||!!final.closest('[hidden]')||stage<1
 }
 function mountLesson(){
  if(!book||id!=='grade'||readOnly())return
  const u=findUnit(currentKey()),article=main.querySelector('.study article')
  if(!article||!u||article.querySelector('.recordStudy'))return
  const box=document.createElement('section')
  box.className='recordStudy'
  box.dataset.unit=u.id
  const next=sequence[sequence.indexOf(u)+1]
  const suggested=u.recommended?.map(relatedUnit).join(' · ')
  const skip=next&&extension(next.id)&&!extension(u.id)?sequence.slice(sequence.indexOf(u)+1).find(v=>!extension(v.id)):null
  box.innerHTML=`<div><a href="${url('learning')}">${name()} ↗</a><span role="status" tabindex="-1"></span></div>
   <button type="button" data-lesson-sync hidden></button>
   <p class="lessonSyncNote" role="status" hidden></p>
   <p class="finishGuide"></p>
   <button type="button" data-continue-step hidden></button>
   <details><summary>${t('O que você deve saber','What you should know')}</summary><p>${unitText(u)[4]}</p></details>
   <button type="button" data-finish hidden>${t('Concluir e avançar','Finish and continue')} →</button>
   ${skip?' <p>'+t('A próxima etapa é opcional. Se preferir, siga para ','The next step is optional. To skip it, go to ')+relatedUnit(skip.id)+'.</p>':''}`
  box.querySelector('[data-finish]').onclick=async()=>{
   const owner=book
   if(!owner||currentKey()!==u.id||requirements(u.id).length||box.querySelector('[data-finish]').hidden)return
   await owner.mark(u.id,3)
   if(owner===book&&box.isConnected)location.hash=next?courseLink(next.id):url('learning')
  }
  if(suggested)box.insertAdjacentHTML('beforeend','<p>'+t('Para se aprofundar','Optional reading')+' · '+suggested+'</p>')
  const travel=article.querySelector('.travel')
  if(travel)travel.after(box);else article.append(box)
  update(box)
 }
 function summary(preview=null){
  const {units,last}=preview||book?.snapshot()||{units:{},last:null}
  const goal=sequence.find(u=>!extension(u.id)&&units[u.id]!==3)
  // Older summaries have only stages. Fall back to the first unfinished unit.
  const unfinished=sequence.find(u=>units[u.id]&&units[u.id]<3)
  const resume=last&&units[last]!==3?findUnit(last):unfinished||goal
  const count=list=>({done:list.filter(u=>units[u.id]===3).length,total:list.length})
  const core=sequence.filter(u=>!extension(u.id))
  return {units,last,resume,...count(core),lessons:count(core.filter(u=>!u.id.startsWith('P'))),
   projects:count(core.filter(u=>u.id.startsWith('P'))),optional:count(sequence.filter(u=>extension(u.id)))}
 }
 function page(preview=null){
  if(!preview&&!book){
   const pilot=customElements.get('academy-enrollment')
   return `<div class="journal"><section class="logHead"><div>
    <h1>${name()}</h1>
    <p>${pilot?t('Você pode fazer todas as aulas sem cadastro. Entre para salvar seu progresso e continuar de onde parou.','You can take every lesson without signing up. Sign in to save your progress and pick up on another device.'):t('Você pode fazer todas as aulas e atividades como visitante. Seu progresso não fica salvo.','You can access every lesson and activity. Guest progress isn’t saved.')}</p>
    <a class="btn" href="${url('grade')}">${t('Ver as aulas','View lessons')} ${arrow}</a>
   </div><div class="logCoast">${coast()}</div></section>
   ${pilot?'<academy-enrollment></academy-enrollment>':''}</div>`
  }
  const {units,resume}=summary(preview)
  const area=resume&&outline.find(a=>a.units.includes(resume))
  const counts=list=>list.filter(u=>units[u.id]===3).length+' / '+list.length
  const groups=[[t('Aulas essenciais','Core lessons'),sequence.filter(u=>!extension(u.id)&&!u.id.startsWith('P'))],
   [t('Projetos','Projects'),sequence.filter(u=>u.id.startsWith('P'))],
   [t('Aulas opcionais','Optional lessons'),sequence.filter(u=>extension(u.id))]]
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
  <p>${resume?(units[resume.id]?t('Continue de onde parou','Pick up where you left off'):Object.keys(units).length?t('Próxima etapa da trilha essencial','Next on the core path'):t('Para começar, acompanhe duas compras na loja Farol.','Start by following two purchases at Farol.')):t('Você concluiu a trilha essencial. Escolha uma aula opcional ou reveja um projeto.','You’ve completed the core path. Try an optional lesson or revisit a project.')}</p>
  ${resume?`<h2 class="resumeTitle">${resume.id} · ${unitText(resume)[0]}</h2>
  <div class="resumeArea">${fields[area.index][lang+1]} · ${counts(area.units)}
  <progress aria-label="${t('Progresso na área','Area progress')}" max="${area.units.length}" value="${area.units.filter(u=>units[u.id]===3).length}"></progress></div>
  <a class="btn" href="${courseLink(resume.id)}">${units[resume.id]?t('Continuar','Resume'):t('Começar','Start')} ${arrow}</a>`:''}</div><div class="logCoast">${coast()}</div></section>
  ${customElements.get('academy-enrollment')?'<academy-enrollment></academy-enrollment>':''}
  <div class="logCounts">${groups.map(([title,list])=>`<div>${title}<strong>${counts(list)}</strong><progress aria-label="${title}" max="${list.length}" value="${list.filter(u=>units[u.id]===3).length}"></progress></div>`).join('')}</div>
  <div class="logBody"><section><h2>${t('Progresso por área','Progress by area')}</h2><p>${t('Os números mostram quantas etapas você concluiu em cada área, incluindo as aulas opcionais.','Each total shows how many steps you’ve completed in that area, including optional lessons.')}</p>${links}</section>
  <aside><h2>${t('Revisão','Review')}</h2>${Review.agenda()}
  <h2>${t('Onde meu progresso fica salvo?','Where is my progress saved?')}</h2>
  <p role="status">${book.temporary()?t('Seu progresso só está disponível nesta aba. Baixe um backup antes de sair.','Only in this tab. Download a backup before you leave.'):book.extended?t('Sua conta guarda a última aula em andamento, os acertos e as datas de revisão. Os rascunhos ficam nesta aba. Baixe os arquivos que quiser guardar.','Your account saves the last lesson in progress, passed checks and review dates. Drafts stay in this tab. Download any files you want to keep.'):t('As etapas das aulas ficam salvas neste aparelho. Os rascunhos, arquivos e verificações parciais não vão para a conta. Baixe o que quiser guardar.','Lesson progress is saved on this device. Drafts, files and individual checks don’t sync to your account. Download anything you want to keep.')}</p>
  <button class="btn" id="manage-copies" data-backup>${t('Gerenciar backups','Manage backups')}</button>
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
 return {init,page,mount,mark,assess,labNotice,summary,openBackup,selectProfile,refresh,get book(){return book}}
})()
