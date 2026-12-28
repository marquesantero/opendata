import {GoogleAuthProvider, GithubAuthProvider, OAuthProvider, signInWithPopup,
  browserPopupRedirectResolver, signInWithCredential, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail,
  applyActionCode, confirmPasswordReset, signOut} from '@firebase/auth'

export function providerFor(method){
  if(method==='github')return new GithubAuthProvider()
  const provider=method==='google'?new GoogleAuthProvider():
    method==='microsoft'?new OAuthProvider('microsoft.com'):null
  if(!provider)throw Error('Unknown provider')
  provider.setCustomParameters({prompt:'select_account'})
  return provider
}

// Only the emulator entry point supplies fictional identities and a local inbox.
export function accessMethods(auth,demo){
  if(demo&&(!auth.emulatorConfig||auth.app.options.projectId!=='demo-opendataacademy'||
    location.origin!=='http://127.0.0.1:19379'))throw Error('Demo only')
  auth.languageCode=document.documentElement.lang
  async function social(method){
    const provider=providerFor(method)
    if(!demo)return (await signInWithPopup(auth,provider,browserPopupRedirectResolver)).user
    const token=JSON.stringify({sub:method==='github'?'second':'first'})
    const credential=method==='github'?GithubAuthProvider.credential(token):
      method==='google'?GoogleAuthProvider.credential(token):provider.credential({idToken:token})
    return (await signInWithCredential(auth,credential)).user
  }
  async function message(email,kind){
    if(!demo)throw Error('Demo only')
    const response=await fetch('/demo-mail',{method:'POST',redirect:'error',credentials:'omit',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({email,kind})})
    const {code}=await response.json()
    if(!code)throw Error('Message unavailable')
    return code
  }
  return {
    demo,social,
    async password(email,secret,create){
      const authenticate=create?createUserWithEmailAndPassword:signInWithEmailAndPassword
      return (await authenticate(auth,email,secret)).user
    },
    send:user=>sendEmailVerification(user),
    forgot:email=>sendPasswordResetEmail(auth,email),
    async reset(email,secret){
      await confirmPasswordReset(auth,await message(email,'PASSWORD_RESET'),secret)
    },
    async verify(user){
      if(demo)await applyActionCode(auth,await message(user.email,'VERIFY_EMAIL'))
      await user.reload()
    },
    async ready(user){
      if(!user.email||!user.emailVerified||auth.currentUser!==user)return false
      const {claims}=await user.getIdTokenResult(true)
      return auth.currentUser===user&&claims.email_verified===true
    },
    exit:()=>signOut(auth)
  }
}
