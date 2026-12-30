import {decode,reconcile,reserve,pilotLimits} from '../continuity.mjs'

import {firestoreClient,encodeValue,decodeValue} from './firestore-client.mjs'
import {accountPreferences} from './preferences.mjs'

function remoteStudy(remote) {
  if(!remote)return {units:{},last:null,details:Notebook.blankDetails()}
  const units=decode(Edition,{...remote,schemaVersion:1})
  if(remote.schemaVersion===1)return {units,last:null,details:Notebook.blankDetails()}
  const {bookmark,flags,due}=remote.continuation||{}
  const keys=Edition.slots.flat()
  if(!Number.isInteger(bookmark)||bookmark<0||bookmark>keys.length||
     Object.keys(remote.continuation).length!==3)throw Error('format')
  const last=bookmark?keys[bookmark-1]:null
  if(last&&(!units[last]||units[last]===3))throw Error('format')
  return Notebook.validate({version:Edition.version,units,last,details:{flags,due}})
}

function withContinuation(sent,remote,options){
  const previous=remoteStudy(remote)
  const merged=Notebook.reconcileStudy(sent.summary,previous,sent.move)
  const stored={...merged.details,bookmark:Edition.slots.flat().indexOf(merged.last)+1}
  const base=remote&&{...remote,schemaVersion:1}
  let next=reconcile(Edition,merged,base,options)
  if(!next){
    // Avoid a migration write on login, and compare values independent of map order.
    if(previous.last===merged.last&&previous.details.flags===stored.flags&&
       Object.keys(stored.due).every(id=>stored.due[id]===previous.details.due[id]))return null
    const {generation,revision,catalogVersion,areas}=remote
    next={generation,revision:revision+1,catalogVersion,areas}
  }
  return {...next,schemaVersion:3,continuation:stored}
}

export function nextAttempt(log,now){
  const recent=(log||[]).filter(at=>at>now-pilotLimits.window)
  const cooldown=recent.length?recent.at(-1)+pilotLimits.interval:0
  const daily=recent.length>=pilotLimits.syncs?recent[0]+pilotLimits.window:0
  const next=Math.max(cooldown,daily)
  return next>now?next:0
}

export function progressStore(options) {
  const portfolio=pilotSession.portfolio
  if(options.interruption&&!options.restoreOnly)throw Error('interruption scope')
  const {send,path}=firestoreClient(options)
  const {getUser,restoreOnly}=options
  return async function sync(user,profile,localKey,onConfirmed=()=>{},batch=null,opening=false) {
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(user.uid) || profile.temporary()) throw Error('storage')
    const active=()=>{
      if(getUser()!==user||profile!==pilotSession.book)throw Error('session')
      if(profile.temporary())throw Error('storage')
    }
    await profile.ready()
    active()
    if(restoreOnly){
      const local=profile.checkpoint()
      if(local.generation||Object.keys(local.summary.units).length||Object.keys(local.courses||{}).length)throw Error('occupied')
    }
    const name=path+'/progress/'+user.uid
    // A login read and the first grouped write share one reserved attempt.
    // The write still needs the exact updateTime (or exists:false) read at login.
    // Consume the in-memory read once, on this session only, even on failure.
    const now=Date.now()
    const initial=batch?.expires>now?batch.response:null
    if(batch)batch.response=null
    function remember(response){
      if(opening&&batch&&!restoreOnly){
        batch.response=response
        batch.expires=now+pilotLimits.interval
      }
    }
    const reserved=initial?null:await Notebook.transaction('attempts:'+localKey,log=>{
      const recent=(log||[]).filter(at=>at>now-pilotLimits.window)
      const nextTry=nextAttempt(recent,now)
      if(nextTry>now) throw Object.assign(Error('budget'),{nextTry})
      return reserve(recent,'pilot',true,now)
    })
    await profile.ready()
    active()
    const sent=profile.checkpoint()
    let conflict=null
    for(let i=0;i<pilotLimits.syncPasses;i++){
      const response=i===0&&initial?initial:await send(user,'batchGet',{documents:[name]})
      active()
      if (!Array.isArray(response)||response.length!==1) throw Error('format')
      const {found,missing}=response[0]
      if (!!found===!!missing)throw Error('format')
      if (found ? found.name!==name||!found.updateTime : missing!==name) throw Error('format')
      const remote=found?decodeValue({mapValue:{fields:found.fields}}):null
      if (remote && (!/^[a-f0-9]{32}$/.test(remote.generation) ||
          !Number.isSafeInteger(remote.revision) || remote.revision<1 ||
          remote.revision===Number.MAX_SAFE_INTEGER || !(remote.schemaVersion===1||portfolio&&[3,4].includes(remote.schemaVersion))))throw Error('format')
      const courses=remote?.schemaVersion===4?portfolio.unpack(remote.courses):{}
      const count=(units,books)=>{
        const core=new Set(Object.keys(units))
        let total=0
        for(const [key,course] of Object.entries(books)){
          const ids=Object.keys(course.units)
          if(key==='data-engineering__2026_12')ids.forEach(id=>core.add(id))
          else total+=ids.length
        }
        return core.size+total
      }
      if (restoreOnly) {
        if(!remote)return 'empty'
        if(getUser()!==user || profile!==pilotSession.book)throw Error('session')
        const restored=portfolio?remoteStudy(remote):{units:decode(Edition,remote),last:null}
        // Stop only after validation, before any local write or success receipt.
        if(options.interruption){
          const key='opendata:restore-test:'+options.interruption
          if(sessionStorage.getItem(key)!=='interrupted'){
            sessionStorage.setItem(key,'interrupted')
            throw Object.assign(Error('interrupted'),{nextTry:nextAttempt(reserved,Date.now())})
          }
        }
        await profile.acceptRemote({version:Edition.version,...restored},sent.change,remote.generation,null,true,courses)
        onConfirmed(count(restored.units,courses))
        return 'restored'
      }
      if (conflict) {
        if (conflict.generation && conflict.generation!==remote?.generation) throw Error('reset')
        if (conflict.updateTime===found?.updateTime) throw conflict.cause
        if(options.rehearsal)await options.rehearsal('retry',remote?.revision,i)
      }
      if (!remote && !sent.generation && !Object.keys(sent.summary.units).length &&
          !(portfolio&&(Object.values(sent.summary.details.due).some(Boolean)||Object.keys(sent.courses).length))) {
        remember(response)
        onConfirmed(0)
        return 'empty'
      }
      const policy={generation:sent.generation||remote?.generation,create:!sent.generation}
      let next=portfolio?withContinuation(sent,remote,policy):reconcile(Edition,sent.summary,remote,policy)
      if(portfolio){
        const merged=portfolio.merge(sent.courses,courses)
        // Compare canonical summaries. A login or a retry with a lost receipt must not write.
        if(next||portfolio.pending(merged,courses).length){
          const stored=next??{generation:remote.generation,revision:remote.revision+1,
            catalogVersion:remote.catalogVersion,areas:remote.areas,continuation:remote.continuation}
          if(!stored.continuation)stored.continuation={...Notebook.blankDetails(),bookmark:0}
          next={...stored,schemaVersion:4,courses:portfolio.pack(merged)}
        }
      }
      if (next) {
        if(options.rehearsal) {
          await options.rehearsal('before',remote?.revision,i)
          if(getUser()!==user || profile!==pilotSession.book)throw Error('session')
        }
        try {
          const result=await send(user,'commit',{writes:[{
            update:{name,fields:encodeValue(next).mapValue.fields},
            currentDocument:found?{updateTime:found.updateTime}:{exists:false},
            updateTransforms:[{fieldPath:'updatedAt',setToServerValue:'REQUEST_TIME'}]
          }]})
          if (!result.writeResults?.[0]?.updateTime) throw Error('unavailable')
          if(options.rehearsal)await options.rehearsal('accepted',next.revision,i)
        } catch(e) {
          // Rules can reject a stale revision before the updateTime check. Read once
          // and retry only if the server actually moved to a different revision.
          if (i+1<pilotLimits.syncPasses && ['conflict','restricted'].includes(e.message)) {
            conflict={generation:remote?.generation,updateTime:found?.updateTime,cause:e}
            continue
          }
          throw e
        }
      }
      const confirmed=next||remote
      if (getUser()!==user || profile!==pilotSession.book) throw Error('session')
      const received=portfolio?remoteStudy(confirmed):{units:decode(Edition,confirmed),last:null}
      const confirmedCourses=confirmed.schemaVersion===4?portfolio.unpack(confirmed.courses):{}
      await profile.acceptRemote({version:Edition.version,...received},
        sent.change,confirmed.generation,sent.generation,false,confirmedCourses)
      if(!next)remember(response)
      onConfirmed(count(received.units,confirmedCourses))
      return profile.pending()?'pending':'synced'
    }
  }
}

export function studySession(options) {
  if(options.profileOnly && (options.project!=='demo-opendataacademy'||options.restoreOnly))throw Error('scope')
  const sync=progressStore(options)
  let session=null
  async function start(user) {
    const ref={user,batch:{}}
    session=ref
    const bytes=new TextEncoder().encode(options.project+'/'+user.uid)
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    ref.key=Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')
    ref.book=Notebook.profile('account:'+ref.key,()=>{if(session===ref){pilotSession.refresh();ref.changed?.()}},true,pilotSession.portfolio)
    await ref.book.ready()
    if (session!==ref||options.getUser()!==user) {ref.book.close();throw Error('session')}
    if(!options.restoreOnly){
      ref.preferences=accountPreferences(options,ref,()=>session===ref&&options.getUser()===user)
      try {
        await ref.preferences.load(options.profileOnly===true)
        if(session!==ref||options.getUser()!==user)throw Error('session')
        await pilotSession.importLocal(ref.book,'account:'+ref.key)
      }
      catch(error){
        ref.book.close()
        if(session===ref)session=null
        throw error
      }
      if(session!==ref||options.getUser()!==user){ref.book.close();throw Error('session')}
    }
    pilotSession.select(ref.book,ref.key)
  }
  function end() {
    session=null
    pilotSession.select(null)
  }
  function syncCurrent(opening=false){
    const ref=session
    return sync(ref.user,ref.book,ref.key,count=>{
      if (session===ref && options.getUser()===ref.user) ref.receipt={count,at:Date.now()}
    },ref.batch,opening)
  }
  async function availableAt(){
    const ref=session
    if(!ref?.book)throw Error('session')
    const attempts=await Notebook.transaction('attempts:'+ref.key)
    if(session!==ref||options.getUser()!==ref.user)throw Error('session')
    return nextAttempt(attempts,Date.now())
  }
  return {start,end,availableAt,emulated:options.project==='demo-opendataacademy',
    watch(fn){if(session)session.changed=fn},sync:syncCurrent,preferences:()=>session?.preferences,receipt:()=>session?.receipt,
    active:()=>!!session?.book&&pilotSession.book===session.book}
}
