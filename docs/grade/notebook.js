// One small atomic record per profile. No account SDK or network access.
const Notebook=(()=>{
 const keys=Edition.slots.flat(),ids=new Set(keys)
 const projects=['P03','P06','P09','P12']
 // Stable order within each unit for the 2026.12 edition, even before lazy loading.
 const activities={
  '05.02':'02','05.03':'023','06.01':'01','06.04':'123','06.05':'12',
  '08.03':'13','10.02':'13','12.03':'13',
  '08.01':'','10.01':'','12.01':'','12.04':'',
  '07.06':'1','10.03':'1','12.05':'1',
  '06.06':'2','10.06':'2','11.06':'2','12.02':'2','12.06':'2',
  '05.01':'0123','05.04':'0123','05.06':'0123'
 }
 const questions={
  '01.01':['q10','q12','q13','q14'],'01.02':['q21','q23','q24'],
  '01.03':['q30','groupCheck','q33'],'01.04':['q41','q43'],
  '01.05':['q53','q54'],'01.06':['q61','q63']
 }
 function criteria(key){
  if(questions[key])return questions[key]
  if(key==='P02')return [1,2,3,'notes']
  if(key==='P03')return [0,1,2,3,'notes']
  if(key.startsWith('P'))return ['delivery']
  if(/^(02|03|04)\./.test(key))return [0,1,2,3]
  return Array.from(activities[key]??'3',Number)
 }
 // Five flags per unit. No answers, filenames, profile data or free text.
 function pack(s){
  const flags=keys.map(id=>{
   const parts=criteria(id)
   return parts.map(k=>s.units[id]===2&&s.checks?.[id]?.[k]?'1':'0').join('').padEnd(5,'0')
  }).join('')
  const due=Object.fromEntries(projects.map(id=>[id,s.reviews?.[id]||0]))
  return {flags,due}
 }
 function unpack(details,units){
  const {flags,due}=details||{}
  if(details?.constructor!==Object||Object.keys(details).length!==2||
     typeof flags!=='string'||flags.length!==keys.length*5||/[^01]/.test(flags)||
     due?.constructor!==Object||Object.keys(due).length!==projects.length)throw Error('format')
  const checks={},reviews={}
  for(const id of projects){
   const date=due[id]
   if(!Number.isSafeInteger(date)||date<0||date>8640000000000000)throw Error('format')
   if(date)reviews[id]=date
  }
  keys.forEach((id,i)=>{
   const parts=criteria(id)
   for(let j=0;j<5;j++)if(flags[i*5+j]==='1'){
    if(j>=parts.length||units[id]!==2)throw Error('format')
    ;(checks[id]??={})[parts[j]]=true
   }
   if(checks[id]&&parts.every(k=>checks[id][k]))throw Error('format')
  })
  return {checks,reviews}
 }
 function combine(old,data){
  const units={...old.units},checks={...old.checks},reviews={...old.reviews}
  for(const [id,v] of Object.entries(data.units))units[id]=Math.max(units[id]||0,v)
  if(data.details){
   const extra=unpack(data.details,data.units)
   for(const [id,v] of Object.entries(extra.reviews))reviews[id]=Math.max(reviews[id]||0,v)
   for(const [id,v] of Object.entries(extra.checks)){
    checks[id]={...checks[id],...v}
    if(criteria(id).every(k=>checks[id][k]))units[id]=3
   }
  }
  return {...old,units,checks,reviews}
 }
 // A read without a new local action must never replace another device's bookmark.
 function reconcileStudy(local,remote,move){
  const fresh=combine(combine(empty(),remote),local)
  const last=move?local.last:remote.last
  return {units:fresh.units,last:fresh.units[last]===3?null:last,details:pack(fresh)}
 }
 const empty=()=>({version:Edition.version,units:{},last:null,change:0,confirmed:{}})
 function validate(value){
  if(value?.version!==Edition.version||value.units?.constructor!==Object||
     (value.last!==null&&(!ids.has(value.last)||!Object.hasOwn(value.units,value.last))))throw Error('edition')
  for(const [id,stage] of Object.entries(value.units)){
   if(!ids.has(id)||!Number.isInteger(stage)||stage<1||stage>3)throw Error('unit')
  }
  if(Object.keys(value).some(k=>!['version','units','last','details'].includes(k)))throw Error('extra')
  if('details' in value)unpack(value.details,value.units)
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
 function profile(name,onChange=()=>{},extended=false,portfolio=null){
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
  function snapshot(includeDetails=false){
   const {version,units,last}=state
   return {version,units:{...units},last,...(includeDetails?{details:pack(state)}:{})}
  }
  function merge(input,strict=false){
   const data=validate(structuredClone(input))
   return write(old=>{
    const updated=combine(old,data)
    updated.last=data.last||old.last
    const changed=Object.keys(data.units).some(id=>old.units[id]!==updated.units[id])
    if(changed||extended&&(data.details||updated.last!==old.last))updated.change++
    return updated
   },strict)
  }
  function mark(id,stage){
   return merge({version:Edition.version,units:{[id]:stage},last:id})
  }
  // Credit is cumulative. An incorrect retry cannot erase a previously verified result.
  function assess(id,part,passed,required){
   if(!ids.has(id)||!required.length||!required.includes(part))throw Error('criterion')
   return write(old=>{
    const checks={...old.checks,[id]:{...old.checks?.[id],[part]:!!passed||!!old.checks?.[id]?.[part]}}
    const level=required.every(k=>checks[id][k])?3:2
    const value=Math.max(old.units[id]||0,level)
    return {...old,checks,last:id,units:{...old.units,[id]:value},change:old.change+Number(old.units[id]!==value||extended&&(old.last!==id||passed&&!old.checks?.[id]?.[part]))}
   })
  }
  // A remote response may arrive after a lesson was marked in this or another tab.
  function remember(key,study){
   const summary=portfolio.join(key,study)
   return write(old=>{
    const courses={...old.courses,[key]:portfolio.join(key,old.courses?.[key],summary)}
    return {...old,courses,change:old.change+1}
   })
  }
  function acceptRemote(input,change,generation,expected,requireEmpty=false,received={}){
   const data=validate(structuredClone(input))
   return write(old=>{
    if(requireEmpty&&(old.generation||old.change!==change||Object.keys(old.units).length||Object.keys(old.courses||{}).length))throw Error('occupied')
    if(old.generation&&old.generation!==expected&&old.generation!==generation)throw Error('reset')
    const updated=combine(old,data)
    if(extended){
     if(!data.details)throw Error('format')
     if(old.change===change)updated.last=data.last
     updated.remoteDetails=data.details
     updated.remoteLast=data.last
    }
    if(portfolio){
     updated.courses=portfolio.merge(old.courses,received)
     updated.remoteCourses=received
    }
    return {...updated,generation,confirmed:data.units}
   },true)
  }
  function schedule(id,when){
   if(!projects.includes(id)||!Number.isSafeInteger(when)||when<=0||when>8640000000000000)throw Error('review')
   return write(old=>({...old,reviews:{...old.reviews,[id]:Math.max(when,old.reviews?.[id]||0)},change:old.change+Number(extended&&when>(old.reviews?.[id]||0))}))
  }
  function moveBookmark(){
   return extended&&!!state.last&&state.units[state.last]!==3&&state.last!==state.remoteLast
  }
  function unsynced(){
   const pending=new Set(Object.keys(state.units).filter(id=>state.units[id]>(state.confirmed?.[id]||0)))
   if(extended){
    const local=pack(state),remote=state.remoteDetails||pack(empty())
    keys.forEach((id,i)=>{
     if(local.flags.slice(i*5,i*5+5)!==remote.flags.slice(i*5,i*5+5))pending.add(id)
    })
    for(const id of projects)if(local.due[id]>remote.due[id])pending.add(id)
    if(moveBookmark())pending.add(state.last)
   }
   if(portfolio)for(const id of portfolio.pending(state.courses,state.remoteCourses))pending.add(id)
   return [...pending]
  }
  const workbench=(currency,mutate)=>transaction('bench:'+key+':'+currency,mutate)
  return {mark,assess,extended,passed:id=>({...state.checks?.[id]}),merge,snapshot,workbench,schedule,due:id=>state.reviews?.[id]||0,personalize,appearance:()=>({...state.appearance}),ready:()=>queue,temporary:()=>temporary,close:()=>{closed=true;channel?.close()},
   remember,courses:()=>structuredClone(state.courses||{}),
   acceptRemote,checkpoint:()=>({courses:structuredClone(state.courses||{}),change:state.change,generation:state.generation||null,move:moveBookmark(),summary:snapshot(extended)}),
   unsynced,
   pending:()=>unsynced().length?{change:state.change,summary:snapshot()}:null,
   acknowledge:change=>write(old=>old.change===change?{...old,confirmed:old.units}:old)}
 }
 return {profile,validate,transaction,criteria,reconcileStudy,blankDetails:()=>pack(empty())}
})()
