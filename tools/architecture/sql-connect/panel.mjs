import {syncMark} from './sync-mark.mjs'
// Distinguish test sessions on shared screens without rendering the full address.
export function maskedAccount(email) {
  const match=/^([^@\s])[^@\s]*@([^@\s]+)$/.exec(email||'')
  return match?match[1]+'•••@'+match[2]:''
}

// Shared UI state survives the portal's locale and progress re-renders, never a reload.
export function mountEnrollment({api,login,logout,profiles,study}) {
  const profileOnly=api===null
  if(profileOnly&&(!profiles||!study))throw Error('demo only')
  let state='guest', user=null, row=null, who='', generation=0
  let progress='ready', nextTry=0
  const messages={
    ready:['A matrícula não envia seu progresso. Clique em “Sincronizar progresso” para salvar ou buscar as marcações das aulas. Arquivos e respostas ficam neste navegador.',
           'Enrolling does not sync your progress. Choose “Sync progress” to save or retrieve lesson marks. Files and answers stay in this browser.'],
    pending:['Há marcações salvas só neste aparelho. Clique em “Sincronizar progresso” para enviá-las à sua conta.','Some progress is saved only here. Choose “Sync progress” to save it to your account.'],
    sync:['Conferindo as marcações dos dois lados…','Comparing progress on this device and in your account…'],
    synced:['Progresso sincronizado. Para cada aula, mantivemos a etapa mais avançada.','Progress synced. We kept the furthest step for each lesson.'],
    empty:['Você ainda não marcou nenhuma aula nesta conta.','You haven’t marked any lessons in this account yet.'],
    restricted:['A sincronização ainda não está liberada para esta conta. Suas marcações continuam no aparelho.','Sync is unavailable for this account. Your progress stays on this device.'],
    reset:['A cópia da conta foi removida ou substituída em outro aparelho. Suas marcações continuam aqui. Baixe uma cópia antes de prosseguir.','The account copy was deleted or replaced on another device. Your local progress is safe. Download a backup before continuing.'],
    budget:['Aguarde 15 minutos entre tentativas. O piloto permite quatro por aparelho em 24 horas.','Wait 15 minutes between attempts. The pilot allows four per device in 24 hours.'],
    storage:['O navegador não conseguiu salvar sua cópia local. Baixe as marcações antes de sair.','This browser could not store a local copy. Download your progress before leaving.'],
    unavailable:['Não conseguimos confirmar a sincronização. Seu progresso continua aqui. Tente mais tarde.','We couldn’t confirm the sync. Your progress is still here. Try again later.']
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
    available:['A matrícula é opcional. Você já pode fazer todas as aulas desta edição.',
               'Would you like to enroll in this edition? All lessons are available without enrollment.'],
    unavailable:['Não foi possível consultar sua matrícula. Tente de novo quando a conexão voltar.',
                 'We couldn’t check your enrollment. Try again when you’re back online.'],
    pending:['A confirmar. A conexão falhou. Consulte sua matrícula antes de tentar mudar algo de novo.',
             'Pending confirmation. Your connection dropped. Check your enrollment before making another change.'],
    confirm:['Cancelar a matrícula nesta edição? Seu progresso neste aparelho será mantido.',
             'Withdraw from this edition? Your progress on this device will be kept.'],
    leaving:['Saindo…','Signing out…'],
    failedExit:['Não foi possível sair. Tente novamente ou feche esta aba.','Could not sign out. Try again or close this tab.']
  }
  if(profileOnly){
    status.loading=['Conferindo o acesso ao seu perfil…','Checking access to your profile…']
    status.profile=['As matrículas estão pausadas. Seu perfil e o progresso das aulas continuam disponíveis.',
      'Enrollment is paused. Your profile and lesson progress are still available.']
    status.unavailable=['Não conseguimos confirmar o acesso. Tente de novo antes de salvar seu progresso.',
      'We couldn’t verify access. Try again before saving progress.']
    messages.ready=['Use “Sincronizar progresso” para buscar ou enviar suas marcações.',
      'Choose “Sync progress” to retrieve or save lesson marks.']
  }
  async function act(action,profile) {
    if(profileOnly&&!['login','leave','read'].includes(action))return
    if (action==='confirm') return show('confirm',true)
    if (action==='keep') return show('enrolled',true)
    if (progress==='sync' && action!=='leave') return
    const turn=++generation
    const change=action==='withdraw'||action==='enroll'
    if (action==='leave') {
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
        who=profiles?profiles[profile]:maskedAccount(user.email)
        show('loading')
      }
      if(profileOnly){
        await study.start(user)
        if(generation===turn)show('profile',true)
        return
      }
      const record=change ? await api.change(user,action,row) : await api.read(user)
      if (generation!==turn) return
      if (study && !study.active()) await study.start(user)
      if (generation!==turn) return
      row=record
      show(row?'enrolled':'available',true)
    } catch(error) {
      if (generation!==turn) return
      row=null
      if (error.message==='restricted' && study?.active()) {
        progress='ready'; nextTry=0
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
    return ['Você poderá sincronizar de novo em '+when('pt-BR')+'. Até lá, continue estudando neste aparelho.',
            'You can sync again on '+when('en-US')+'. You can keep studying on this device until then.']
  }
  function progressKey(){
    return Learning.book.pending()&&['ready','synced','empty'].includes(progress)?'pending':progress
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
        state, busy, profiles, preferences:active?study.preferences?.():null, notice:status[state], syncState:key, syncNote:syncNote(key),
        login:guest?profile=>act('login',profile):null,
        leave:!busy&&(user||state==='failedExit')?()=>act('leave'):null,
        sync:active&&progress!=='sync'?()=>changeProgress(true):null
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
      title.textContent=profileOnly?text('Minha conta','My account'):profiles?text('Matrícula de teste','Test enrollment'):text('Minha matrícula','My enrollment')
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
        button.disabled=progress==='sync' && action!=='leave'
        button.dataset.action=action
        button.className=primary?'btn':'plain-action'
        button.textContent=label
        button.onclick=()=>act(action,profile)
        buttons.append(button)
      }
      if (['guest','loginError','wrongAccount'].includes(state)) {
        if (profiles) {
          for (const [key,name] of Object.entries(profiles)) add('login',text('Entrar como ','Sign in as ')+name,key)
        } else add('login',text('Entrar com Google','Sign in with Google'),null,true)
      }
      if (state==='restricted') add('read',text('Verificar convite','Check invitation'),null,true)
      if (state==='available') add('enroll',text('Quero me matricular','Enroll'),null,true)
      if (state==='enrolled') add('confirm',text('Cancelar matrícula','Withdraw'))
      if (state==='confirm') {
        add('keep',text('Manter matrícula','Stay enrolled'),null,true)
        add('withdraw',text('Sim, cancelar','Yes, withdraw'))
      }
      if (['unavailable','pending','enrolled','available'].includes(state)) add('read',profileOnly?text('Tentar novamente','Try again'):text('Consultar matrícula','Check enrollment'))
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
        const heading=document.createElement('div')
        heading.className='sync-label'
        heading.innerHTML=syncMark(key==='synced')
        const name=document.createElement('h2')
        name.textContent=text('Entre aparelhos','Across devices')
        heading.append(name)
        this.firstElementChild.append(heading)
        info.textContent=text(...syncNote(key))
        area.append(info)
        const saved=study.receipt()
        if(saved){
          const receipt=document.createElement('p')
          receipt.className='sync-receipt'
          const at=new Intl.DateTimeFormat(en?'en-US':'pt-BR',{timeStyle:'medium'}).format(saved.at)
          receipt.textContent=text(
            'Última conferência às '+at+' · '+saved.count+(saved.count===1?' etapa marcada na conta':' etapas marcadas na conta'),
            'Last checked at '+at+' · '+saved.count+(saved.count===1?' step marked in this account':' steps marked in this account'))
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
      if (focus && (document.activeElement===document.body||this.contains(document.activeElement))) statusEl.focus({preventScroll:true})
    }
  }
  customElements.define('academy-enrollment',Panel)
}
