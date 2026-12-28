// One-way rehearsal. No enrollment mutation, no upload and no import from a guest.
import {studySession} from './progress.mjs'
import {maskedAccount} from './panel.mjs'

export function mountRestore({verifyWindow,project,origin,getUser,login,logout,interruption=null}){
  const study=studySession({verifyWindow,project,origin,getUser,restoreOnly:true,interruption})
  let stage='guest',owner='',generation=0,nextTry=0
  const messages={
    guest:['Entre com a conta usada no primeiro aparelho. Depois você poderá consultar o progresso sem enviar nada deste navegador.',
           'Sign in with the account used on your first device. You can then retrieve your progress without uploading anything.'],
    login:['Escolha a conta na janela do Google. Se ela não aparecer ou o login não voltar para esta aba, reinicie a entrada aqui.',
           'Select your account in the Google window. If it does not open or sign-in does not return to this tab, restart sign-in here.'],
    ready:['Confira a conta acima. Ao recuperar, o navegador traz as marcações das aulas e preserva a cópia na nuvem.',
           'Check the account above. Restore your lesson marks without changing your cloud copy.'],
    loading:['Renovando a sessão e consultando as aulas…','Refreshing the session and checking your lessons…'],
    wrongAccount:['Esta janela foi reservada para outra conta de teste.','This window is reserved for a different test account.'],
    failed:['Não foi possível entrar. Confira a conta e tente de novo.','Sign-in failed. Check the account and try again.'],
    unavailable:['Não foi possível confirmar a recuperação. Seus dados locais continuam aqui.','Could not confirm the restore. Your local progress is still here.'],
    restricted:['A janela de recuperação está fechada para esta conta.','The recovery window is closed for this account.'],
    storage:['O navegador não conseguiu salvar a cópia. Verifique o armazenamento local.','This browser could not save the copy. Check local storage.'],
    occupied:['Este perfil já tem marcações locais. Para testar a recuperação, use um perfil vazio.','This profile already has local progress. Use an empty profile to test recovery.'],
    interrupted:['Teste de interrupção concluído. As aulas foram lidas, mas nenhuma foi gravada neste aparelho. Mantenha esta aba aberta para tentar de novo.',
                 'Interruption test complete. Lessons were read but none were saved on this device. Keep this tab open to try again.'],
    budget:['Aguarde o intervalo de sincronização antes de tentar de novo.','Wait for the sync interval before trying again.'],
    empty:['Não há marcações salvas na conta.','No lesson marks are saved in this account.'],
    restored:['Progresso recuperado. A cópia na nuvem foi mantida.','Progress restored. The cloud copy is unchanged.'],
    leaving:['Saindo…','Signing out…']
  }
  function notice(){
    if(!['budget','interrupted'].includes(stage)||!nextTry)return messages[stage]
    const when=lang=>new Intl.DateTimeFormat(lang,{dateStyle:'short',timeStyle:'medium'})
      .format(new Date(Math.ceil(nextTry/1000)*1000))
    const lead=stage==='interrupted'?messages.interrupted:['','']
    return [lead[0]+' Você poderá tentar de novo em '+when('pt-BR')+', se a janela de recuperação ainda estiver aberta.',
            lead[1]+' You can try again on '+when('en-US')+' if the recovery window is still open.']
  }
  let timer
  function resume(){
    if(nextTry&&Date.now()>=nextTry&&['interrupted','budget'].includes(stage)){
      nextTry=0
      show('ready')
    }
  }
  window.addEventListener('focus',resume)
  document.addEventListener('visibilitychange',resume)
  function show(next){
    clearTimeout(timer)
    stage=next
    if(nextTry&&['interrupted','budget'].includes(next)){
      timer=setTimeout(resume,Math.max(0,nextTry-Date.now())+50)
    }
    document.querySelector('academy-enrollment')?.paint()
    document.dispatchEvent(new Event('academy-account'))
  }
  async function act(action){
    if(action==='restart' && stage==='login'){
      location.reload()
      return
    }
    const turn=++generation
    if(action==='leave'){
      owner=''
      show('leaving')
      study.end()
      try {await logout();show('guest')} catch {show('unavailable')}
      return
    }
    try{
      if(action==='login'){
        show('login')
        const user=await login()
        if(turn!==generation)return
        owner=maskedAccount(user.email)
        await study.start(user)
        if(turn!==generation)return
        const local=Learning.book.checkpoint()
        if(local.generation||Object.keys(local.summary.units).length)return show('occupied')
        nextTry=await study.availableAt()
        if(turn===generation)show(nextTry?'budget':'ready')
        return
      }
      show('loading')
      const result=await study.sync()
      if(turn===generation)show(result)
    }catch(error){
      if(turn!==generation)return
      nextTry=error.nextTry||0
      if(error.message==='restricted'||!study.active()){
        study.end()
        owner=''
        if(getUser())await logout()
      }
      show(['interrupted','wrongAccount','occupied','storage','restricted','budget'].includes(error.message)?
        error.message:action==='login'?'failed':'unavailable')
    }
  }
  customElements.define('academy-enrollment',class extends HTMLElement{
    static profile(){
      const busy=['login','loading','leaving'].includes(stage)
      return {signed:!!owner, hint:owner, restore:true, busy, notice:notice(),
        leave:!busy&&getUser()?()=>act('leave'):null}
    }
    connectedCallback(){
      this.innerHTML='<section aria-labelledby="restore-title"><div class="account-heading"><h2 id="restore-title"></h2><span></span></div><div><p role="status"></p><div class="account-actions"></div></div></section>'
      this.paint()
    }
    paint(){
      const t=(pt,en)=>document.documentElement.lang.startsWith('en')?en:pt
      this.dataset.state=stage
      this.querySelector('h2').textContent=t('Recuperar neste aparelho','Restore on this device')
      this.querySelector('span').textContent=[owner,interruption?t('Teste de interrupção','Interruption test'):'',t('Somente leitura','Read only')].filter(Boolean).join(' · ')
      const note=this.querySelector('p')
      note.textContent=t(...notice())
      const receipt=study.receipt()
      if(stage==='restored'&&receipt){
        note.textContent+=' '+t('Sessão renovada. Etapas recuperadas na edição atual','Session refreshed. Steps restored in this edition')+' · '+receipt.count
      }
      const bar=this.querySelector('.account-actions')
      bar.replaceChildren()
      const add=(action,label)=>{
        const btn=document.createElement('button')
        btn.type='button';btn.className=action==='leave'?'plain-action':'btn'
        btn.dataset.action=action;btn.textContent=label;btn.onclick=()=>act(action)
        bar.append(btn)
      }
      if(stage==='login')return add('restart',t('Reiniciar entrada','Restart sign-in'))
      if(stage==='leaving')return
      if(!getUser())add('login',t('Entrar com Google','Sign in with Google'))
      else{
        if((['ready','unavailable'].includes(stage)||(stage==='budget'&&!nextTry))&&study.active())add('restore',t('Recuperar progresso','Restore progress'))
        add('leave',t('Sair','Sign out'))
      }
    }
  })
}
