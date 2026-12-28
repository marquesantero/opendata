import google from './brands/google.png'
import microsoft from './brands/microsoft.svg'
import github from './brands/github.svg'

const providers=[['google','Google',google],['microsoft','Microsoft',microsoft],['github','GitHub',github]]

// Only a verified Firebase user can leave this dialog as a signed-in learner.
export function chooseAccess(access){
  const en=document.documentElement.lang.startsWith('en')
  const t=(pt,english)=>en?english:pt
  const dialog=document.createElement('dialog')
  dialog.className='academyLogin'
  dialog.setAttribute('aria-labelledby','access-title')
  dialog.innerHTML='<div class="harbour">'+coast()+'</div><button type="button" class="dismiss"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M5 15 15 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
    '<section><h2 id="access-title" tabindex="-1"></h2><p></p><form></form><div role="status"></div><small></small></section>'
  const [close,title,copy,form,notice,foot]=dialog.querySelectorAll('button,h2,p,form,[role=status],small')
  close.ariaLabel=t('Fechar','Close')
  foot.textContent=access.demo?t('Teste local. Contas e e-mails fictícios.',
    'Local demo. Accounts and emails are simulated.'):''
  let busy=false, user, email='', secret='Demo-12345', finish
  const result=new Promise(resolve=>{finish=resolve})
  function done(value){
    dialog.close()
    dialog.remove()
    finish(value)
  }
  async function run(fn){
    if(busy)return
    busy=true
    dialog.setAttribute('aria-busy','true')
    notice.textContent=t('Aguarde…','Please wait…')
    try{await fn()}
    catch(e){
      const messages={
        'auth/account-exists-with-different-credential':t('Entre pelo mesmo método que usou no cadastro.','Sign in the same way you signed up.'),
        'auth/email-already-in-use':t('Tente entrar ou recuperar a senha.','Try signing in or resetting your password.'),
        'auth/too-many-requests':t('Aguarde alguns minutos antes de tentar de novo.','Wait a few minutes before trying again.'),
        'auth/popup-closed-by-user':t('Login cancelado. Tente novamente quando quiser.','Sign-in canceled. Try again when you’re ready.'),
        'auth/popup-blocked':t('Permita pop-ups para entrar.','Allow pop-ups to sign in.'),
        'auth/weak-password':t('Escolha uma senha mais forte.','Choose a stronger password.')
      }
      notice.textContent=messages[e.code]||t('Não foi possível continuar. Confira os dados e tente novamente.',
        'Unable to continue. Check your details and try again.')
    }finally{busy=false;dialog.removeAttribute('aria-busy')}
  }
  function leave(){return run(async()=>{await access.exit();done(null)})}
  close.onclick=leave
  dialog.oncancel=e=>{e.preventDefault();leave()}
  dialog.onkeydown=e=>e.stopPropagation()
  function page(name,body=''){
    title.textContent=name
    copy.textContent=body
    dialog.querySelector('.back')?.remove()
    form.replaceChildren()
    form.onsubmit=e=>e.preventDefault()
    notice.textContent=''
    dialog.scrollTop=0
    title.focus({preventScroll:true})
  }
  function action(key,label,fn,style='link',parent=form){
    const b=document.createElement('button')
    b.dataset.access=key
    b.textContent=label
    b.className=style
    b.type=style==='primary'?'submit':'button'
    if(b.type==='submit')form.onsubmit=e=>{e.preventDefault();run(fn)}
    else b.onclick=()=>run(fn)
    parent.append(b)
    return b
  }
  function field(label,key,value,options,autocomplete){
    const wrap=document.createElement('label')
    wrap.textContent=label
    const el=document.createElement(access.demo?'select':'input')
    el.name=key
    if(access.demo){
      for(const item of options)el.add(new Option(item,item))
      el.value=options.includes(value)?value:options[0]
    }else{
      el.type=key
      el.required=true
      el.autocomplete=autocomplete
      if(key==='email')el.value=value
    }
    wrap.append(el)
    form.append(wrap)
    return el
  }
  function back(){
    const b=action('back','',async()=>{
      await access.exit()
      user=null
      home()
    },'back',dialog)
    b.ariaLabel=t('Voltar','Back')
    b.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    close.before(b)
  }
  async function check(session){
    user=session
    if(await access.ready(user))return done(user)
    if(!user.email||user.emailVerified){
      await access.exit()
      home()
      notice.textContent=t('Não foi possível verificar o endereço. Use outro método.','Could not verify the address. Try another sign-in method.')
      return
    }
    page(t('Confirme seu e-mail','Verify your email'),t('Antes de salvar o progresso, confirme o endereço ','Before saving progress, verify ')+user.email+'.')
    action('verify',access.demo?t('Abrir mensagem e confirmar','Open message and verify'):t('Já confirmei meu e-mail','I’ve verified my email'),async()=>{
      await access.verify(user)
      if(await access.ready(user))return done(user)
      notice.textContent=t('A confirmação ainda não chegou. Confira a mensagem e tente novamente.',
        'Verification is still pending. Check your message and try again.')
    },'primary')
    async function send(){
      await access.send(user)
      notice.textContent=access.demo?t('Mensagem enviada para a caixa de teste.','Check your test inbox.'):
        t('Enviamos o link. Confira também a pasta de spam.','Link sent. Check your spam folder too.')
    }
    action('resend',t('Reenviar mensagem','Resend email'),send)
    back()
    await send()
  }
  function home(){
    page(t('Entrar no Open Data','Sign in to Open Data'))
    const emailButton=action('email',t('Usar e-mail','Use email'),()=>password(false),'email')
    emailButton.insertAdjacentHTML('afterbegin','<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 9 7 9-7"/></svg>')
    const divider=document.createElement('span')
    divider.className='divider'
    divider.textContent=t('ou','or')
    const row=document.createElement('div')
    row.className='providers'
    form.append(divider,row)
    for(const [method,brand,logo] of providers){
      const button=action(method,brand,async()=>check(await access.social(method)),'provider',row)
      button.ariaLabel=t('Entrar com ','Sign in with ')+brand
      const mark=document.createElement('img')
      mark.src=logo
      mark.alt=''
      button.prepend(mark)
    }
    action('guest',t('Continuar como visitante','Continue as guest'),async()=>{await access.exit();done(null)})
  }
  async function forgot(address){
    await access.forgot(address)
    page(t('Recuperar senha','Reset password'),t('Se houver uma conta para esse endereço, você receberá um link para escolher outra senha.',
      'If there is an account for that address, you’ll get a link to choose a new password.'))
    if(access.demo){
      const next=field(t('Nova senha de teste','New test password'),'password','Demo-67890',['Demo-67890','Demo-12345'])
      action('reset',t('Abrir link e trocar senha','Open link and change password'),async()=>{
        await access.reset(address,next.value)
        secret=next.value
        password(false)
        notice.textContent=t('Senha alterada. Entre com a nova senha.','Password changed. Sign in with your new password.')
      },'primary')
    }
    action('return',t('Voltar ao login','Back to sign in'),()=>password(false))
  }
  function password(create){
    page(create?t('Criar conta','Create account'):t('Entrar com e-mail','Sign in with email'),
      create?t('Enviaremos um link para confirmar o endereço. O convite para o piloto é separado.',
        'We’ll send a verification link. You’ll need a separate invitation for the pilot.'):
        '')
    const address=field(t('E-mail','Email'),'email',email,create?['novo@example.invalid']:['aluno@example.invalid','novo@example.invalid'],'email')
    const key=field(access.demo?t('Senha de teste','Test password'):t('Senha','Password'),'password',access.demo?secret:'',
      ['Demo-12345','Demo-67890'],create?'new-password':'current-password')
    action(create?'signup':'signin',create?t('Criar conta','Create account'):t('Entrar','Sign in'),async()=>{
      email=address.value.trim()
      await check(await access.password(email,key.value,create))
    },'primary')
    if(!create)action('forgot',t('Esqueci minha senha','Forgot password?'),()=>{
      if(!address.reportValidity()){notice.textContent='';return}
      email=address.value.trim()
      return forgot(email)
    })
    const prompt=document.createElement('div')
    prompt.className='accountSwitch'
    prompt.textContent=create?t('Já tem conta? ','Already have an account? '):t('Ainda não tem conta? ','New to Open Data? ')
    form.append(prompt)
    action('switch',create?t('Entrar','Sign in'):t('Criar conta','Create account'),()=>password(!create),'link',prompt)
    back()
  }
  document.body.append(dialog)
  home()
  dialog.showModal()
  title.focus()
  return result
}
