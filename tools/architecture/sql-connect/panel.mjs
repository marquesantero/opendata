import {autosave} from './autosave.mjs'
import {syncMark} from './sync-mark.mjs'
// Distinguish test sessions on shared screens without rendering the full address.
export function maskedAccount(email) {
  const match=/^([^@\s])[^@\s]*@([^@\s]+)$/.exec(email||'')
  return match?match[1]+'•••@'+match[2]:''
}

// Shared UI state survives the portal's locale and progress re-renders, never a reload.
export function mountEnrollment({api,login,logout,profiles,study,choose=false,automatic=true}) {
  const profileOnly=api===null
  if(profileOnly&&(!profiles||!study))throw Error('demo only')
  let state='guest', user=null, row=null, who='', generation=0
  let progress='ready', nextTry=0
  const messages={
    ready:['Sincronize aqui e depois no outro aparelho para continuar de onde parou. Seus arquivos e respostas ficam neste navegador.',
           'Sync here first, then on your other device to pick up where you left off. Files and answers stay in this browser.'],
    pending:['Você tem alterações salvas apenas neste aparelho. Sincronize para salvá-las na sua conta.','Some changes are saved only on this device. Sync to save them to your account.'],
    sync:['Sincronizando progresso…','Syncing progress…'],
    synced:['Progresso sincronizado. Para cada aula, mantivemos a etapa mais avançada.','Progress synced. We kept the furthest step for each lesson.'],
    empty:['Ainda não há progresso salvo nesta conta.','No progress saved to this account yet.'],
    restricted:['A sincronização ainda não está liberada para esta conta. Seu progresso continua salvo neste aparelho.','Sync is unavailable for this account. Your progress stays on this device.'],
    reset:['O progresso na nuvem foi apagado ou substituído em outro aparelho. Baixe um backup do progresso local antes de continuar.','Your cloud backup was deleted or replaced on another device. Download a backup of your local progress before continuing.'],
    budget:['Aguarde 15 minutos entre tentativas. O piloto permite quatro por aparelho em 24 horas.','Wait 15 minutes between attempts. The pilot allows four per device in 24 hours.'],
    storage:['Não foi possível salvar o progresso neste navegador. Baixe um backup antes de sair.','This browser could not store a local copy. Download your progress before leaving.'],
    unavailable:['Não conseguimos confirmar a sincronização. Seu progresso continua aqui. Tente mais tarde.','We couldn’t confirm the sync. Your progress is still here. Try again later.']
  }
  let saver=null
  if(automatic)Object.assign(messages,{
    ready:['O progresso é salvo automaticamente.','Progress saves automatically.'],
    pending:['Salvo neste aparelho. O envio para sua conta é automático.','Saved on this device. Changes will sync automatically.'],
    sync:['Salvando…','Saving…'],
    synced:['Progresso salvo','Progress saved'],
    empty:['Seu progresso será salvo automaticamente.','Your progress will be saved automatically.'],
    retrying:['Alterações salvas neste aparelho. Vamos tentar enviar de novo automaticamente.','Changes saved on this device. We’ll try syncing again automatically.'],
    offline:['Sem conexão. Vamos tentar de novo quando a internet voltar.','You’re offline. We’ll try again when you reconnect.'],
    unavailable:['Não foi possível atualizar o progresso. As alterações ficaram neste aparelho.','Couldn’t sync your progress. Your changes are still on this device.'],
    edition:['Esta versão do curso não é compatível com os dados da conta.','Your account has progress for a different course version.'],
    format:['Não foi possível ler o progresso da conta. A cópia local foi mantida.','We couldn’t read your saved progress. Your local copy is safe.']
  })
  function startSaving(){
    if(!automatic||saver||!study?.active())return
    saver=autosave(study,(key,at=0)=>{
      if(progress===key&&nextTry===at)return
      progress=key
      nextTry=at
      show(state)
    })
    return saver.flush()
  }
  async function changeProgress(fromHeader=false) {
    const turn=generation
    if (progress==='sync') return
    progress='sync'
    show(state)
    try {
      const result=await study.sync()
      if(turn!==generation)return
      progress=result||'ready'
    } catch(e) {
      if(turn!==generation)return
      progress=Object.hasOwn(messages,e.message)?e.message:'unavailable'
      nextTry=e.nextTry||0
    }
    show(state)
    if(!fromHeader)document.querySelector('academy-enrollment .sync-status')?.focus({preventScroll:true})
  }
  const status={
    guest:profiles?['Escolha uma conta fictícia. Ana e Sam têm convite. Entre como Alex para testar o acesso sem convite.',
           'Choose a test account. Ana and Sam have invitations. Try Alex to see what happens without one.']:
          ['Piloto com contas reais. Use apenas a conta combinada para o teste. Ao entrar, seu nome e e-mail ficam registrados no Firebase do Open Data Academy. A matrícula é opcional. Recarregar a página encerra a sessão.',
           'Live pilot. Only use the Google account approved for this test. Signing in registers your name and email with Open Data Academy in Firebase. Enrollment is optional. Reloading signs you out.'],
    signingIn:profiles?['Abrindo a conta de teste…','Opening the test account…']:['Escolha sua conta na janela do Google.','Choose your account in the Google window.'],
    loading:['Consultando sua matrícula…','Checking your enrollment…'],
    saving:['Aguardando confirmação…','Waiting for confirmation…'],
    wrongAccount:['Esta aba é para a outra conta do teste. Escolha outra conta Google.','This tab is for the other test account. Choose a different Google account.'],
    loginError:['Não foi possível entrar. Tente de novo.','Could not sign in. Please try again.'],
    restricted:profiles?['Esta conta de teste está sem convite. Você pode fazer as aulas, mas seu progresso não será salvo.',
                         'This test account has no invitation. You can take lessons, but your progress won’t be saved.']:
                ['Você entrou com o Google. Esta conta está sem convite ativo. Você pode fazer as aulas sem salvar o progresso. Quando o acesso for liberado, clique em “Verificar convite”.',
                'You signed in with Google. This account has no active invitation. You can take lessons without saving progress. Choose “Check invitation” once you have access.'],
    available:['Você pode fazer todas as aulas sem se matricular.',
               'You can take all the lessons without enrolling.'],
    unavailable:['Não foi possível consultar sua matrícula. Tente de novo quando a conexão voltar.',
                 'We couldn’t check your enrollment. Try again when you’re back online.'],
    pending:['Não foi possível confirmar a alteração. Confira sua matrícula antes de tentar novamente.',
             'We couldn’t confirm the change. Check your enrollment before trying again.'],
    confirm:['Cancelar sua matrícula? O progresso salvo neste aparelho será mantido.',
             'Cancel your enrollment? You’ll keep your progress on this device.'],
    leaving:['Saindo…','Signing out…'],
    failedExit:['Não foi possível sair. Tente novamente ou feche esta aba.','Could not sign out. Try again or close this tab.']
  }
  if(profileOnly){
    status.loading=['Conferindo o acesso ao seu perfil…','Checking access to your profile…']
    status.profile=['As matrículas estão pausadas. Seu perfil e o progresso das aulas continuam disponíveis.',
      'Enrollment is paused. Your profile and lesson progress are still available.']
    status.unavailable=['Não conseguimos confirmar o acesso. Tente de novo antes de salvar seu progresso.',
      'We couldn’t verify access. Try again before saving progress.']
    if(!automatic)messages.ready=['Sincronize para atualizar seu progresso neste aparelho e na sua conta.',
      'Sync to update your progress on this device and in your account.']
  }
  const loginLabel=choose?['Entrar','Sign in']:['Entrar com Google','Sign in with Google']
  if(choose){
    status.guest=['Use uma conta de teste. Você não precisa informar seus dados pessoais.',
      'Use a demo account. You won’t need to enter any personal information.']
    status.signingIn=['Aguardando login…','Waiting for sign-in…']
    status.restricted=['E-mail confirmado. Você precisa de um convite para salvar seu progresso.',
      'Email verified. You need an invitation to save your progress.']
  }
  async function act(action,profile) {
    if(profileOnly&&!['login','leave','read'].includes(action))return
    if (action==='confirm') return show('confirm',true)
    if (action==='keep') return show('enrolled',true)
    if (!automatic&&progress==='sync' && action!=='leave') return
    const turn=++generation
    const change=action==='withdraw'||action==='enroll'
    if (action==='leave') {
      if(saver){
        show('leaving')
        await pilotSession.book.ready()
        await saver.flush()
        saver.stop()
        saver=null
      }
      row=null; user=null; who=''
      progress='ready'; nextTry=0
      show('leaving')
      study?.end()
      try { await logout(); show('guest',true) } catch { show('failedExit',true) }
      return
    }
    show(action==='login'?'signingIn':change?'saving':'loading')
    try {
      if (action==='login') {
        user=await login(profile)
        if(!user)return show('guest',true)
        who=profiles?profiles[profile]:maskedAccount(user.email)
        show('loading')
      }
      if(profileOnly){
        await study.start(user)
        if(generation===turn)await startSaving()
        if(generation===turn)show('profile',true)
        return
      }
      const record=change ? await api.change(user,action,row) : await api.read(user)
      if (generation!==turn) return
      if (study && !study.active()) await study.start(user)
      if (generation!==turn) return
      await startSaving()
      if (generation!==turn) return
      row=record
      show(row?'enrolled':'available',true)
    } catch(error) {
      if (generation!==turn) return
      row=null
      if (error.message==='restricted' && study?.active()) {
        progress='ready'; nextTry=0
        saver?.stop()
        saver=null
        study.end()
      }
      show(!user?(error.message==='wrongAccount'?'wrongAccount':'loginError'):error.message==='restricted'?'restricted':change?'pending':'unavailable',true)
    }
  }
  function show(next,focus=false) {
    state=next
    const panel=document.querySelector('academy-enrollment')
    panel?.paint(focus)
    document.dispatchEvent(new Event('academy-account'))
  }
  function syncNote(key){
    if(key!=='budget'||!nextTry)return messages[key]
    const when=lang=>new Intl.DateTimeFormat(lang,{dateStyle:'short',timeStyle:'medium'})
      .format(new Date(Math.ceil(nextTry/1000)*1000))
    if(automatic)return ['Próxima atualização automática em '+when('pt-BR')+'. Seu progresso fica salvo neste aparelho até lá.',
      'Next automatic sync on '+when('en-US')+'. Your progress stays on this device until then.']
    return ['Você poderá sincronizar de novo em '+when('pt-BR')+'. Até lá, continue estudando neste aparelho.',
            'You can sync again on '+when('en-US')+'. You can keep studying on this device until then.']
  }
  function progressKey(){
    return pilotSession.book.pending()&&['ready','synced','empty'].includes(progress)?'pending':progress
  }
  class Panel extends HTMLElement {
    // Expose display data and the same controls as the panel, never the SDK user.
    static profile(){
      const guest=['guest','loginError','wrongAccount'].includes(state)
      const busy=['loading','saving','signingIn','leaving'].includes(state)
      const active=!!user&&study?.active()&&!busy&&state!=='confirm'
      const key=active?progressKey():null
      return {
        signed:!!user, profileOnly, name:profiles?who:user?.displayName?.trim().split(/\s+/)[0], hint:profiles?'':who,
        state, busy, profiles, loginDialog:choose&&guest, preferences:active?study.preferences?.():null, notice:status[state], syncState:key, syncNote:syncNote(key),
        login:guest?profile=>act('login',profile):null,
        leave:!busy&&(user||state==='failedExit')?()=>act('leave'):null,
        automatic, sync:active&&(automatic?progress==='unavailable':progress!=='sync')?
          ()=>automatic?saver?.flush():changeProgress(true):null
      }
    }
    connectedCallback() {
      this.innerHTML='<section aria-labelledby="account-title"><div class="account-heading"><h2 id="account-title"></h2><span></span></div><div><p role="status" tabindex="-1"></p><div class="account-actions"></div></div></section>'
      this.paint()
    }
    paint(focus) {
      const en=document.documentElement.lang.startsWith('en')
      const text=(pt,english)=>en?english:pt
      const title=this.querySelector('h2'), note=this.querySelector('.account-heading span')
      this.dataset.state=state
      title.textContent=choose&&!user?text('Minha conta','My account'):profileOnly?text('Minha conta','My account'):profiles?text('Matrícula de teste','Test enrollment'):text('Minha matrícula','My enrollment')
      note.textContent=[who,text('Engenharia de dados','Data engineering'),Edition.version].filter(Boolean).join(' · ')
      const statusEl=this.querySelector('p')
      if (state==='enrolled') {
        const date=new Intl.DateTimeFormat(en?'en-US':'pt-BR',{dateStyle:'long'}).format(new Date(row.enrolledAt))
        statusEl.textContent=text('Matrícula confirmada em '+date+'.','Enrollment confirmed on '+date+'.')
      } else statusEl.textContent=text(...status[state])
      const buttons=this.querySelector('.account-actions')
      buttons.replaceChildren()
      const add=(action,label,profile,primary=false)=>{
        const button=document.createElement('button')
        button.type='button'
        button.disabled=!automatic&&progress==='sync' && action!=='leave'
        button.dataset.action=action
        button.className=primary?'btn':'plain-action'
        button.textContent=label
        button.onclick=()=>act(action,profile)
        buttons.append(button)
      }
      if (['guest','loginError','wrongAccount'].includes(state)) {
        if (profiles) {
          for (const [key,name] of Object.entries(profiles)) add('login',text('Entrar como ','Sign in as ')+name,key)
        } else add('login',text(...loginLabel),null,true)
      }
      if (state==='restricted') add('read',text('Verificar convite','Check invitation'),null,true)
      if (state==='available') add('enroll',text('Fazer matrícula','Enroll'),null,true)
      if (state==='enrolled') add('confirm',text('Cancelar matrícula','Cancel enrollment'))
      if (state==='confirm') {
        add('keep',text('Manter matrícula','Keep enrollment'),null,true)
        add('withdraw',text('Sim, cancelar','Yes, cancel'))
      }
      if (['unavailable','pending','enrolled','available'].includes(state)) add('read',profileOnly?text('Tentar novamente','Try again'):text('Verificar matrícula','Check enrollment'))
      if (user||state==='failedExit') add('leave',text('Sair','Sign out'))
      this.querySelector('.sync-area')?.remove()
      this.querySelector('.sync-label')?.remove()
      if (user && study?.active() && !['restricted','loading','saving','signingIn','confirm'].includes(state)) {
        const area=document.createElement('div')
        area.className='sync-area'
        const info=document.createElement('p')
        info.className='sync-status'
        info.setAttribute('role','status')
        info.tabIndex=-1
        const key=progressKey()
        info.textContent=text(...syncNote(key))
        area.append(info)
        if(automatic){
          area.classList.add('autosave')
          if(key==='unavailable'){
            const retry=document.createElement('button')
            retry.type='button'
            retry.className='plain-action'
            retry.textContent=text('Tentar novamente','Try again')
            retry.onclick=()=>saver?.flush()
            area.append(retry)
          }
          this.firstElementChild.append(area)
        }else{
          const heading=document.createElement('div')
          heading.className='sync-label'
          heading.innerHTML=syncMark(key==='synced')
          const name=document.createElement('h2')
          name.textContent=text('Sincronização','Sync across devices')
          heading.append(name)
          this.firstElementChild.append(heading)
          const saved=study.receipt()
          if(saved){
            const receipt=document.createElement('p')
            receipt.className='sync-receipt'
            const at=new Intl.DateTimeFormat(en?'en-US':'pt-BR',{timeStyle:'medium'}).format(saved.at)
            receipt.textContent=text(
              'Última sincronização às '+at+' · '+saved.count+(saved.count===1?' etapa salva':' etapas salvas'),
              'Last synced at '+at+' · '+saved.count+(saved.count===1?' step saved':' steps saved'))
            area.append(receipt)
          }
          const action=(name,label)=>{
            const button=document.createElement('button')
            button.type='button';button.className='plain-action';button.dataset.studyAction=name
            button.textContent=label;button.onclick=()=>changeProgress()
            area.append(button)
          }
          if(progress!=='sync')action('sync',text('Sincronizar progresso','Sync progress'))
          this.firstElementChild.append(area)
        }
      }
      if (focus && (document.activeElement===document.body||this.contains(document.activeElement))) statusEl.focus({preventScroll:true})
    }
  }
  customElements.define('academy-enrollment',Panel)
}
