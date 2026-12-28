// One small atomic record per profile. No account SDK or network access.
const Notebook=(()=>{
 const ids=new Set(Edition.slots.flat())
 const empty=()=>({version:Edition.version,units:{},last:null,change:0,confirmed:{}})
 function validate(value){
  if(value?.version!==Edition.version||value.units?.constructor!==Object||
     (value.last!==null&&!Object.hasOwn(value.units,value.last)))throw Error('edition')
  for(const [id,stage] of Object.entries(value.units)){
   if(!ids.has(id)||!Number.isInteger(stage)||stage<1||stage>3)throw Error('unit')
  }
  if(Object.keys(value).some(k=>!['version','units','last'].includes(k)))throw Error('extra')
  return value
 }
 function open(){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('open-data-notebook',1)
   request.onupgradeneeded=()=>request.result.createObjectStore('profiles')
   request.onsuccess=()=>resolve(request.result)
   request.onerror=request.onblocked=()=>reject(Error('storage'))
  })
 }
 async function transaction(key,mutate){
  const db=await open()
  try{
   return await new Promise((resolve,reject)=>{
    const tx=db.transaction('profiles',mutate?'readwrite':'readonly')
    const store=tx.objectStore('profiles'),request=store.get(key)
    let result,error
    request.onsuccess=()=>{
     try{
      result=request.result
      if(mutate){
       result=mutate(result)
       if(result===undefined)store.delete(key)
       else store.put(result,key)
      }
     }catch(e){error=e;tx.abort()}
    }
    tx.oncomplete=()=>resolve(result)
    tx.onabort=()=>reject(error||Error('storage'))
   })
  }finally{db.close()}
 }
 function profile(name,onChange=()=>{}){
  if(!name)throw Error('session')
  const key='profile:'+name
  let state=empty(),temporary=false
  let closed=false
  const notify=()=>{if(!closed)onChange()}
  const channel=typeof BroadcastChannel!=='undefined'?new BroadcastChannel('open-data-notebook'):null
  let queue=transaction(key).then(record=>{if(record)state=record},()=>{temporary=true})
  function serial(fn){
   const task=queue.then(fn)
   queue=task.catch(()=>{})
   return task
  }
  if(channel)channel.onmessage=e=>{
   if(e.data===key)serial(async()=>{
    if(temporary)return
    try{state=await transaction(key)||empty()}catch{temporary=true}
    notify()
   })
  }
  function write(fn,strict=false){
   return serial(async()=>{
    const apply=previous=>fn(previous||empty())
    if(!temporary){
     try{state=await transaction(key,apply)}
     catch(err){if(strict)throw err;temporary=true}
    }
    if(temporary){
     if(strict)throw Error('storage')
     state=apply(state)
    }else if(!closed)channel?.postMessage(key)
    notify()
   })
  }
  // The local copy of the profile stays out of lesson backups and progress sync.
  function personalize(nickname,avatar){
   return write(old=>({...old,appearance:{nickname,avatar}}))
  }
  function snapshot(){
   const {version,units,last}=state
   return {version,units:{...units},last}
  }
  function merge(input,strict=false){
   const data=validate(structuredClone(input))
   return write(old=>{
    const units={...old.units}
    let changed=false
    for(const [id,stage] of Object.entries(data.units)){
     if((units[id]||0)<stage){units[id]=stage;changed=true}
    }
    return {...old,units,last:data.last||old.last,change:old.change+Number(changed)}
   },strict)
  }
  function mark(id,stage){
   return merge({version:Edition.version,units:{[id]:stage},last:id})
  }
  // Per-exercise checks stay on this device. Only the resulting lesson stage syncs.
  function assess(id,part,passed,required){
   if(!ids.has(id)||!required.length||!required.includes(part))throw Error('criterion')
   return write(old=>{
    const checks={...old.checks,[id]:{...old.checks?.[id],[part]:!!passed}}
    const level=required.every(k=>checks[id][k])?3:2
    const value=Math.max(old.units[id]||0,level)
    return {...old,checks,last:id,units:{...old.units,[id]:value},change:old.change+Number(old.units[id]!==value)}
   })
  }
  // A remote response may arrive after a lesson was marked in this or another tab.
  function acceptRemote(input,change,generation,expected,requireEmpty=false){
   const data=validate(structuredClone(input))
   return write(old=>{
    if(requireEmpty&&(old.generation||old.change!==change||Object.keys(old.units).length))throw Error('occupied')
    if(old.generation&&old.generation!==expected&&old.generation!==generation)throw Error('reset')
    const units={...old.units}
    for(const [id,stage] of Object.entries(data.units))units[id]=Math.max(units[id]||0,stage)
    return {...old,units,generation,confirmed:data.units}
   },true)
  }
  function schedule(id,when){
   return write(old=>({...old,reviews:{...old.reviews,[id]:when}}))
  }
  // Acknowledgement belongs to each lesson. Another tab may advance one while saving.
  const unsynced=()=>Object.keys(state.units).filter(id=>state.units[id]>(state.confirmed?.[id]||0))
  const workbench=(currency,mutate)=>transaction('bench:'+key+':'+currency,mutate)
  return {mark,assess,passed:id=>({...state.checks?.[id]}),merge,snapshot,workbench,schedule,due:id=>state.reviews?.[id]||0,personalize,appearance:()=>({...state.appearance}),ready:()=>queue,temporary:()=>temporary,close:()=>{closed=true;channel?.close()},
   acceptRemote,checkpoint:()=>({change:state.change,generation:state.generation||null,summary:snapshot()}),
   unsynced,
   pending:()=>unsynced().length?{change:state.change,summary:snapshot()}:null,
   acknowledge:change=>write(old=>old.change===change?{...old,confirmed:old.units}:old)}
 }
 return {profile,validate,transaction}
})()
