// Fully in-memory Firestore responses for the same code path as the two-device pilot.
import assert from 'node:assert/strict'
import {progressStore} from './progress.mjs'
import {encodeValue,decodeValue} from './firestore-client.mjs'
import {encode,decode} from '../continuity.mjs'

globalThis.Edition={version:'2026.12',slots:[['01.01','01.02','01.03','01.04','01.05','01.06','P01'],['02.01']]}
const original={'01.02':1,'01.03':1,'01.04':1,'01.05':1,'01.06':1}
const generation='a'.repeat(32)
const user={uid:'local',getIdToken:async()=>'fixture'}
const opts={project:'demo-opendataacademy',origin:'http://127.0.0.1:19376'}
const path='projects/'+opts.project+'/databases/(default)/documents'
const name=path+'/progress/'+user.uid
const doc=(units,revision)=>({areas:encode(Edition,units),revision,generation,schemaVersion:1,catalogVersion:Edition.version})
async function scenario(kind){
  let remote=doc(original,5), current=user, revisionAtRead, committed=0, refused=0, reads=0, receipts=0
  let local={...original,P01:1}
  delete local['01.05']
  const before=structuredClone(local)
  const log=[]
  globalThis.Notebook={transaction:async(key,fn)=>{const value=fn(log);log.splice(0,log.length,...value)}}
  const profile={ready:async()=>{},temporary:()=>false,pending:()=>false,
    checkpoint:()=>({summary:{units:structuredClone(local)},generation,change:1}),
    acceptRemote:async({units})=>{local=units}}
  globalThis.pilotSession={book:profile}
  const events=[]
  const sync=progressStore({...opts,getUser:()=>current,rehearsal:async(stage,revision,attempt)=>{
    events.push([stage,revision,attempt])
    if(stage==='before'&&!attempt){
      if(kind==='logout'){current=null;return}
      if(kind==='different')remote=doc({...original,'02.01':1},6)
      if(kind==='duplicate')remote=doc({...original,P01:1},6)
    }
    if(stage==='accepted'&&kind==='lost')throw Error('unavailable')
  }})
  globalThis.fetch=async(url,req)=>{
    const data=JSON.parse(req.body)
    const endpoint=opts.origin+'/v1/'+path
    if(url===endpoint+':batchGet'){
      reads++
      assert.deepEqual(data.documents,[name])
      revisionAtRead=remote.revision
      return Response.json([{found:{name,updateTime:String(remote.revision),fields:encodeValue(remote).mapValue.fields}}])
    }
    assert.equal(url,endpoint+':commit')
    const op=data.writes[0]
    assert.equal(op.update.name,name)
    assert.equal(op.currentDocument.updateTime,String(revisionAtRead))
    if(revisionAtRead!==remote.revision){
      refused++
      return Response.json({error:{status:'FAILED_PRECONDITION'}},{status:400})
    }
    remote=decodeValue({mapValue:{fields:op.update.fields}})
    committed++
    return Response.json({writeResults:[{updateTime:String(remote.revision)}]})
  }
  const send=()=>sync(user,profile,'fixture',()=>receipts++)
  if(kind==='lost'||kind==='logout'){
    await assert.rejects(send(),kind==='lost'?/unavailable/:/session/)
    assert.deepEqual(local,before)
    assert.equal(receipts,0)
    assert.equal(committed,kind==='lost'?1:0)
    if(kind==='lost'){
      await assert.rejects(send(),/budget/)
      assert.equal(reads,1)
      log[0]-=901000 // Only the in-memory fixture ages, never the user's storage or clock.
      assert.equal(await send(),'synced')
      assert.deepEqual(local,decode(Edition,remote))
      assert.equal(committed,1)
      assert.equal(receipts,1)
    }
  }else{
    assert.equal(await send(),'synced')
    assert.equal(refused,1)
    assert.equal(reads,2)
    assert.equal(receipts,1)
    assert.deepEqual(events.slice(0,2),[['before',5,0],['retry',6,1]])
    assert.equal(committed,kind==='duplicate'?0:1)
    assert.deepEqual(local,kind==='duplicate'?{...original,P01:1}:{...original,P01:1,'02.01':1})
    assert.deepEqual(local,decode(Edition,remote))
  }
}
for(const kind of ['duplicate','different','logout','lost'])await scenario(kind)
console.log('Progress store OK · duplicate, distinct marks, sign-out while paused, lost receipt and retry')

// The next recovery window can be rehearsed with no account or transport.
async function interruptedRestore(){
 const remote=doc(original,6), log=[], markers=new Map()
 let reads=0,receipts=0,accepted=0,current=user,local={}
 globalThis.Notebook={transaction:async(key,fn)=>{
  if(fn)log.splice(0,log.length,...fn(log))
  return [...log]
 }}
 globalThis.sessionStorage={getItem:k=>markers.get(k),setItem:(k,v)=>markers.set(k,v)}
 const profile={temporary:()=>false,ready:async()=>{},checkpoint:()=>({summary:{units:local},generation:null,change:0}),
  acceptRemote:async({units},change,gen,ack,only)=>{
   assert.equal(only,true);assert.equal(gen,generation);assert.equal(change,0)
   accepted++;local=units
  }}
 globalThis.pilotSession={book:profile}
 globalThis.fetch=async(url,req)=>{
  assert.equal(url,opts.origin+'/v1/'+path+':batchGet')
  assert.deepEqual(JSON.parse(req.body),{documents:[name]})
  reads++
  return Response.json([{found:{name,updateTime:'6',fields:encodeValue(remote).mapValue.fields}}])
 }
 const config={...opts,restoreOnly:true,getUser:()=>current,interruption:'b'.repeat(32)}
 assert.throws(()=>progressStore({...config,restoreOnly:false}),/scope/)
 const restore=()=>progressStore(config)(user,profile,'fixture',()=>receipts++)
 await assert.rejects(restore(),e=>e.message==='interrupted'&&e.nextTry===log[0]+900000)
 assert.deepEqual([reads,accepted,receipts,local],[1,0,0,{}])
 assert.deepEqual([...markers.values()],['interrupted'])
 await assert.rejects(restore(),/budget/)
 assert.equal(reads,1)
 log[0]-=901000
 assert.equal(await restore(),'restored')
 assert.deepEqual([reads,accepted,receipts,local],[2,1,1,original])
 await assert.rejects(restore(),/occupied/)
 assert.equal(reads,2)
}
await interruptedRestore()
console.log('Interrupted recovery OK · first response discarded, cooldown, read-only retry, occupied profile blocked')

// Fail closed before any confirmation if identity/storage or the Firestore response changes.
for(const fault of ['switched','storage','ambiguous','revision','schema']){
  let calls=0,accepted=0,receipts=0,reservations=0,temporary=false
  const profile={temporary:()=>temporary,ready:async()=>{},checkpoint:()=>({summary:{units:original},generation,change:1}),
    acceptRemote:async()=>accepted++}
  globalThis.pilotSession={book:profile}
  globalThis.Notebook={transaction:async(key,fn)=>{reservations++;return fn([])}}
  globalThis.fetch=async url=>{
    assert.match(url,/:batchGet$/)
    calls++
    if(fault==='switched')pilotSession.book=null
    if(fault==='storage')temporary=true
    const record=doc(original,fault==='revision'?0:5)
    if(fault==='schema')record.schemaVersion=3
    const found={name,updateTime:'5',fields:encodeValue(record).mapValue.fields}
    return Response.json([fault==='ambiguous'?{found,missing:name}:{found}])
  }
  const sync=progressStore({...opts,getUser:()=>user})
  await assert.rejects(sync(user,profile,'fixture',()=>receipts++),
    fault==='switched'?/session/:fault==='storage'?/storage/:/format/)
  assert.deepEqual([reservations,calls,accepted,receipts],[1,1,0,0])
}
console.log('Sync guards OK · session, storage, ambiguous read, invalid revision and unknown schema')
