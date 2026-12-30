import {installDriver} from './driver.mjs'
import {windowGuard} from './window-guard.mjs'
import {mountRestore} from './restore.mjs'
// Entry point for the invited pilot only. The public build never imports this module.
import {initializeApp} from '@firebase/app'
import {initializeAuth, inMemoryPersistence, GoogleAuthProvider,
        browserPopupRedirectResolver, signInWithPopup, signOut} from '@firebase/auth'
import {enrollmentApi} from './enrollment.mjs'
import {studySession} from './progress.mjs'
import {mountEnrollment} from './panel.mjs'

// A second local browser profile can be pinned to one invited identity.
export async function matchesAccount(uid,expected){
  if(!/^[0-9a-f]{64}$/.test(expected)) return false
  const bytes=new TextEncoder().encode(uid)
  const hash=await crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')===expected
}

export function mountGoogle(config,{progressEnabled=false,localPilot=false,windowMarker=null,expected=null,restoreOnly=false,rehearsal=null,interruption=null}={}) {
  const projectId='opendataacademy'
  if(interruption!==null&&(!restoreOnly||typeof interruption!=='string'||!/^[a-f0-9]{32}$/.test(interruption)))throw Error('Invalid interruption')
  if(restoreOnly && (!localPilot||!expected))throw Error('Missing recovery profile')
  if(expected!==null && (!localPilot || !/^[0-9a-f]{64}$/.test(expected))) throw Error('Invalid pilot account')
  if(rehearsal&&(!localPilot||restoreOnly||!expected||!progressEnabled))throw Error('Invalid rehearsal')
  const validOrigin=localPilot ? (rehearsal?['http://127.0.0.1:19377','http://127.0.0.1:19378'].includes(location.origin):
    location.origin===(expected?'http://127.0.0.1:19378':'http://127.0.0.1:19377')) && ['/', '/index.html'].includes(location.pathname) :
    location.origin==='https://marquesantero.github.io' && location.pathname.startsWith('/opendata/')
  if (!validOrigin ||
      config?.projectId!==projectId || config.authDomain!==projectId+'.firebaseapp.com' ||
      !config.appId || !config.apiKey || Edition.track!=='data-engineering' || Edition.version!=='2026.12') {
    throw Error('Pilot target mismatch')
  }
  installDriver(pilotSession)
  const verifyWindow=localPilot?windowGuard(windowMarker):null
  let auth
  const api=enrollmentApi({verifyWindow,
    endpoint:'https://firebasedataconnect.googleapis.com/v1/projects/'+projectId+
      '/locations/us-central1/services/academy/connectors/pilot?key='+encodeURIComponent(config.apiKey),
    track:Edition.track, edition:Edition.version, getUser:()=>auth?.currentUser
  })
  async function login() {
    if (!auth) {
      const {appId,apiKey,authDomain}=config
      const app=initializeApp({appId,apiKey,authDomain,projectId},'academy-pilot')
      auth=initializeAuth(app,{persistence:inMemoryPersistence})
    }
    auth.languageCode=document.documentElement.lang
    const provider=new GoogleAuthProvider()
    provider.setCustomParameters({prompt:'select_account'})
    const user=(await signInWithPopup(auth,provider,browserPopupRedirectResolver)).user
    if(expected && !await matchesAccount(user.uid,expected)){
      await signOut(auth)
      throw Error('wrongAccount')
    }
    if(verifyWindow){
      try{await verifyWindow()}catch(error){await signOut(auth);throw error}
    }
    return user
  }
  if(restoreOnly)return mountRestore({verifyWindow,interruption,project:projectId,origin:'https://firestore.googleapis.com',
    getUser:()=>auth?.currentUser,login,logout:()=>signOut(auth)})
  const study=progressEnabled?studySession({verifyWindow,project:projectId,origin:'https://firestore.googleapis.com',getUser:()=>auth?.currentUser,rehearsal}):null
  mountEnrollment({api,login,study,automatic:!rehearsal,logout:()=>signOut(auth)})
}
