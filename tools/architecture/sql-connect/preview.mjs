import {installDriver} from './driver.mjs'
import {accessMethods} from './providers.mjs'
import {chooseAccess} from './auth-dialog.mjs'
import {mountRestore} from './restore.mjs'
import {initializeApp} from '@firebase/app'
import {initializeAuth, inMemoryPersistence, connectAuthEmulator, GoogleAuthProvider,
        signInWithCredential, signOut} from '@firebase/auth'
import {enrollmentApi} from './enrollment.mjs'
import {studySession} from './progress.mjs'
import {mountEnrollment} from './panel.mjs'

// This entry point only exists in the isolated emulator preview.
if (location.origin !== (AUTH_DEMO?'http://127.0.0.1:19379':'http://127.0.0.1:19376')) throw Error('Local preview only')
installDriver(pilotSession)
const projectId='demo-opendataacademy'
const app=initializeApp({projectId,apiKey:'demo-only'})
const auth=initializeAuth(app,{persistence:inMemoryPersistence})
connectAuthEmulator(auth,location.origin,{disableWarnings:true})
const profiles={first:'Ana',second:'Sam',third:'Alex'}
const api=enrollmentApi({
  endpoint:location.origin+'/v1/projects/'+projectId+'/locations/us-central1/services/academy/connectors/pilot',
  track:Edition.track, edition:Edition.version, getUser:()=>auth.currentUser
})
async function login(profile) {
  if (!Object.hasOwn(profiles,profile)) throw Error('unknown')
  const mock=JSON.stringify({sub:profile,email:profile+'@example.invalid',email_verified:true})
  const credential=GoogleAuthProvider.credential(mock)
  return (await signInWithCredential(auth,credential)).user
}
// Deliberately isolated from the hosted adapter. An SQL error never enables this mode.
const profileOnly=!AUTH_DEMO&&location.search==='?no-sql'
const study=studySession({profileOnly,project:projectId,origin:location.origin,getUser:()=>auth.currentUser})
if(AUTH_DEMO)mountEnrollment({api,study,choose:true,logout:()=>signOut(auth),
  login:()=>chooseAccess(accessMethods(auth,true))})
else if(['?restore','?interrupt'].includes(location.search))mountRestore({project:projectId,origin:location.origin,
  interruption:location.search==='?interrupt'?'f'.repeat(32):null,
  getUser:()=>auth.currentUser,login:()=>login('first'),logout:()=>signOut(auth)})
// Manual mode is restricted to the isolated conflict and quota test harness.
else mountEnrollment({api:profileOnly?null:api,login,study,automatic:location.search!=='?manual',logout:()=>signOut(auth),profiles})

// Only the demo emulator harness can drive protocol-level conflict scenarios.
globalThis.pilotTest={get book(){return pilotSession.book},backup:pilotSession.backup,criteria:Notebook.criteria}
