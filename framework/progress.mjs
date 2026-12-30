// Personal state is separate from compiled content and from the guest's transient UI.
export const maxBackup=2*1024*1024
const bytes=value=>new TextEncoder().encode(JSON.stringify(value)).length
const empty=()=>({last:null,updated:0,units:{}})
const blank=()=>({level:1,passed:[],reviewAt:0,completedAt:null,submittedAt:null,drafts:{}})
const valid=(ok,message='format')=>{if(!ok)throw Error(message)}
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype
function fields(x,names){
  const keys=names.split(' ')
  valid(object(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)))
}
const date=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000
function rule(index,id){
  valid(typeof id==='string'&&Object.hasOwn(index.tracking.rules,id))
  return index.tracking.rules[id]
}
function accepts(spec,id){
  return typeof id==='string'&&(spec.checks.includes(id)||Object.hasOwn(spec.drafts,id))
}
function validate(index,study){
  fields(study,'last updated units')
  valid(date(study.updated)&&object(study.units)&&bytes(study)<=maxBackup-512)
  for(const [id,u] of Object.entries(study.units)){
    const spec=rule(index,id)
    fields(u,'level passed reviewAt completedAt submittedAt drafts')
    valid([1,2,3].includes(u.level)&&date(u.reviewAt))
    valid(u.completedAt===null||u.level===3&&date(u.completedAt))
    valid(u.submittedAt===null||spec.manual&&date(u.submittedAt))
    if(u.level===1)valid(u.completedAt===null&&u.submittedAt===null&&Array.isArray(u.passed)&&!u.passed.length)
    valid(Array.isArray(u.passed)&&new Set(u.passed).size===u.passed.length&&u.passed.every(k=>spec.checks.includes(k)))
    valid(object(u.drafts))
    for(const [activity,d] of Object.entries(u.drafts)){
      valid(Object.hasOwn(spec.drafts,activity)&&object(d))
      for(const [lang,value] of Object.entries(d)){
        valid(['pt','en'].includes(lang))
        if(spec.drafts[activity]==='notes')valid(Array.isArray(value)&&value.length===4&&value.every(x=>typeof x==='string'&&x.length<=12000))
        else valid(typeof value==='string'&&value.length<=120000)
      }
    }
  }
  if(study.last!==null){
    fields(study.last,'unit activity')
    const {unit,activity}=study.last
    const spec=rule(index,unit)
    valid(Object.hasOwn(study.units,unit)&&(activity===null||accepts(spec,activity)))
  }
  return study
}
function fromLegacy(index,value){
  const legacy=index.tracking.legacy
  valid(index.id==='data-engineering'&&index.edition==='2026.12'&&legacy&&value?.version===index.edition,'edition')
  const detailed=Object.hasOwn(value,'details')
  fields(value,'units last version'+(detailed?' details':''))
  const {ids,reviews,criteria}=legacy
  valid(object(value.units))
  const result=empty()
  for(const [id,level] of Object.entries(value.units)){
    valid(ids.includes(id)&&[1,2,3].includes(level))
    result.units[id]={...blank(),level}
  }
  if(value.last!==null){
    valid(typeof value.last==='string'&&Object.hasOwn(value.units,value.last))
    result.last={unit:value.last,activity:null}
  }
  if(detailed){
    fields(value.details,'flags due')
    const {flags,due}=value.details
    valid(typeof flags==='string'&&flags.length===ids.length*5&&!/[^01]/.test(flags))
    fields(due,reviews.join(' '))
    for(const id of reviews){
      valid(date(due[id]))
      if(due[id])(result.units[id]??=blank()).reviewAt=due[id]
    }
    ids.forEach((id,i)=>{
      const u=result.units[id]
      for(let j=0;j<5;j++)if(flags[i*5+j]==='1'){
        valid(value.units[id]===2&&j<criteria[id].length)
        const key=rule(index,id).required[j]
        valid(key!==undefined)
        u.passed.push(key)
      }
      valid(!u?.passed.length||u.passed.length<criteria[id].length)
    })
  }
  return validate(index,result)
}
export function decode(index,input){
  valid(object(input)&&bytes(input)<=maxBackup)
  if(input.format==='open-data-study'){
    fields(input,'format study')
    return fromLegacy(index,input.study)
  }
  fields(input,'format version course edition study')
  valid(input.format==='open-data-course'&&input.version===1)
  valid(input.course===index.id&&input.edition===index.edition,'edition')
  return validate(index,structuredClone(input.study))
}
export function attempt(index,study,event,now=Date.now()){
  const {unit,activity,passed,lang,draft,submit}=event
  const spec=rule(index,unit)
  valid(accepts(spec,activity))
  const u=study.units[unit]??=blank()
  if(draft!==undefined)(u.drafts[spec.shared?.[activity]??activity]??={})[lang]=structuredClone(draft)
  const credit=spec.steps?event.credit:spec.credits?.[activity]??activity
  if(passed&&spec.checks.includes(credit)&&!u.passed.includes(credit))u.passed.push(credit)
  if(submit&&spec.manual)u.submittedAt=now
  if(u.level!==3){
    u.level=2
    if(!spec.manual&&spec.required.length&&spec.required.every(k=>u.passed.includes(k))){
      u.level=3
      u.completedAt=now
    }
  }
  study.last={unit,activity}
  study.updated=now
  return validate(index,study)
}
export function totals(index,study){
  const groups={lessons:[0,0],projects:[0,0],optional:[0,0]}
  for(const [id,spec] of Object.entries(index.tracking.rules)){
    if(spec.practice)continue
    const row=groups[spec.optional?'optional':id.startsWith('P')?'projects':'lessons']
    row[1]++
    if(study.units[id]?.level===3)row[0]++
  }
  return groups
}
// Compare and write in one transaction. Keeping only a random revision after
// deletion prevents an older tab from silently resurrecting the removed record.
export async function bookmarks(profile){
  valid(typeof profile==='string'&&profile.length>0,'session')
  return transact(['last',profile])
}
// An explicit resume changes shelf ordering only. It must not make an answer
// appear edited, invalidate another tab's revision or resurrect a deleted book.
export function markResumed(profile,index,last){
  return transact(['last',profile,index.id,index.edition],row=>{
    if(!row||row.last?.unit!==last.unit||row.last?.activity!==last.activity)return row
    return {...row,updated:Date.now()}
  })
}
// A separate atomic record mirrors the checkpoint lab without putting imported
// files or raw input in the learner's progress backup.
export function checkpoint(profile,index,currency,apply){
  return transact(['checkpoint',profile,index.id,index.edition,currency],apply)
}
function transact(key,fn){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('open-data-courses',1)
    request.onupgradeneeded=()=>request.result.createObjectStore('books')
    request.onerror=request.onblocked=()=>reject(Error('storage'))
    request.onsuccess=()=>{
      const db=request.result
      let result,reason
      try{
        const tx=db.transaction('books',fn?'readwrite':'readonly')
        tx.oncomplete=()=>resolve(result)
        tx.onabort=()=>reject(reason??Error('storage'))
        const store=tx.objectStore('books')
        const read=key.length===2
          ?store.getAll(IDBKeyRange.bound(key,[...key,[]]))
          :store.get(key)
        read.onsuccess=()=>{
          try{
            result=read.result
            if(fn){
              result=fn(result)
              if(key.length===5){
                if(result)store.put(result,key)
                else store.delete(key)
                return
              }
              if(key.length===4){
                if(result)store.put(result,key)
                return
              }
              store.put(result,key)
              // Keep a compact shelf entry in the same transaction as the study
              // record. Listing bookmarks never needs to read another draft.
              const marker=['last',...key]
              const [,course,edition]=key
              const units=Object.entries(result.study?.units??{})
              if(units.length){
                const {last,updated}=result.study
                const completed=units.filter(([,u])=>u.level===3).map(([id])=>id)
                const reviews=units.filter(([,u])=>u.reviewAt).map(([id,u])=>[id,u.reviewAt])
                store.put({course,edition,last,updated,completed,reviews},marker)
              }else{
                store.delete(marker)
                if(!result.study)for(const currency of ['BRL','USD'])store.delete(['checkpoint',...key,currency])
              }
            }
          }catch(error){reason=error;tx.abort()}
        }
      }catch{reject(Error('storage'))}
      finally{db.close()}
    }
  })
}
export async function openBook(profile,index,notify=()=>{},storage=transact){
  valid(typeof profile==='string'&&profile.length>0,'session')
  const key=[profile,index.id,index.edition]
  let revision,study=empty(),dirty=false,error='',queue=Promise.resolve(),timer,loaded=false,change=0
  async function load(){
    try{
      const row=await storage(key)
      study=row?.study?validate(index,row.study):empty()
      revision=row?.revision
      loaded=true
      dirty=false
      error=''
    }catch{error='storage'}
    notify()
  }
  await load()
  function serial(task){
    queue=queue.then(task,task)
    return queue
  }
  async function persist(data,remove=false){
    if(!loaded){
      // The initial read failed. Only retry a write into a genuinely empty scope.
      if(await storage(key))throw Error('conflict')
      loaded=true
    }
    const saved=await storage(key,previous=>{
      valid(previous?.revision===revision,'conflict')
      const next=crypto.randomUUID()
      return remove?{revision:next}:{revision:next,study:data}
    })
    revision=saved.revision
  }
  function flush(){
    clearTimeout(timer)
    return serial(async()=>{
      if(!dirty)return
      const current=change
      try{
        await persist(structuredClone(study))
        if(current===change)dirty=false
        error=''
      }catch(e){error=e.message==='conflict'?'conflict':'storage'}
      notify()
    })
  }
  function update(fn,delay=0){
    const next=structuredClone(study)
    try{fn(next);validate(index,next)}catch{error='format';notify();return}
    study=next
    dirty=true
    change++
    notify()
    clearTimeout(timer)
    if(delay)timer=setTimeout(flush,delay)
    else void flush()
  }
  function replace(data,remove=false){
    clearTimeout(timer)
    const current=change
    return serial(async()=>{
      valid(current===change,'conflict')
      try{await persist(data,remove)}
      catch(e){error=e.message==='conflict'?'conflict':'storage';notify();throw Error(error)}
      if(current===change){
        study=data
        dirty=false
        error=''
      }
      notify()
    })
  }
  return {
    index,flush,retry:()=>dirty?flush():serial(load),snapshot:()=>structuredClone(study),status:()=>error||(dirty?'saving':'saved'),
    backup:()=>({format:'open-data-course',version:1,course:index.id,edition:index.edition,study:structuredClone(study)}),
    restore:input=>replace(decode(index,input)),erase:()=>replace(empty(),true),
    reload:()=>{clearTimeout(timer);return serial(load)},
    record:event=>update(next=>attempt(index,next,event),event.draft!==undefined&&!event.passed&&!event.submit?320:0),
    review:(id,when)=>update(next=>{
      rule(index,id)
      valid(date(when))
      const u=next.units[id]??=blank()
      u.reviewAt=when
      if(!when&&u.level===1&&!u.passed.length&&!Object.keys(u.drafts).length&&next.last?.unit!==id)delete next.units[id]
    })
  }
}
