import {windowGuard} from './window-guard.mjs'
import {enrollmentApi} from './enrollment.mjs'
import {firestoreClient} from './firestore-client.mjs'
import assert from 'node:assert/strict'
const marker='a'.repeat(32)
let current=marker,alerts=0
globalThis.location={origin:'http://127.0.0.1:19378'}
globalThis.window={addEventListener(){}}
globalThis.document={addEventListener(){},documentElement:{lang:'pt-BR'},
  body:{prepend(){alerts++}},querySelector:()=>alerts?{remove(){alerts--}}:null,
  createElement:()=>({setAttribute(){}})}
const calls=[]
globalThis.fetch=async (url,options)=>{
  calls.push([url,options])
  if(current===null)throw Error('closed')
  return new Response(current)
}
const verifyWindow=windowGuard(marker)
await verifyWindow()
assert.equal(alerts,0)
const user={getIdToken:async()=>{throw Error('unexpected token request')}}
const opts={verifyWindow,getUser:()=>user}
const db=firestoreClient({...opts,project:'demo-opendataacademy',origin:'http://127.0.0.1:19376'})
const sql=enrollmentApi({...opts,endpoint:'http://127.0.0.1:19376/mock'})
for(const value of ['b'.repeat(32),null]){
  current=value
  await assert.rejects(db.send(user,'batchGet',{}),/restricted/)
  await assert.rejects(db.send(user,'commit',{}),/restricted/)
  await assert.rejects(sql.read(user),/restricted/)
  await assert.rejects(sql.change(user,'enroll'),/restricted/)
  assert.equal(alerts,1)
}
// A new window can replace this one while Auth is refreshing the token.
user.getIdToken=async()=>{current='c'.repeat(32);return 'test-only'}
for(const operation of [()=>db.send(user,'commit',{}),()=>sql.change(user,'enroll')]){
  current=marker
  await assert.rejects(operation(),/restricted/)
}
for(const [url,options] of calls){
  assert.equal(url,'/pilot-window.txt')
  assert.equal(options.cache,'no-store')
  assert.equal(options.credentials,'omit')
  assert.equal(options.headers,undefined)
}
current=marker
await verifyWindow()
assert.equal(alerts,0)
assert.throws(()=>windowGuard(''),/target/)
location.origin='https://example.invalid'
assert.throws(()=>windowGuard(marker),/target/)
console.log('Private window OK · stale tab and disconnected preview block both stores before transport')
