// Local reference implementation. This module has no network or SDK dependencies.
const DAY=86400000
export const pilotLimits=Object.freeze({
 profileReads:12,profileWrites:6,syncs:4,syncPasses:2,interval:900000,window:DAY
})
const requireState=(value,message)=>{if(!value)throw Error(message)}
const copy=value=>structuredClone(value)
export function tier(percent){
 if(!Number.isFinite(percent)||percent<0||percent>=85)return 'off'
 return percent>=70?'manual':percent>=50?'reduced':'normal'
}
export function mode(config,service,now){
 if(config?.project!=='demo-opendataacademy'||config.version!==1||
    !Number.isFinite(config.until)||config.until<=now||config.until>now+DAY)return 'off'
 return ['pilot','manual','reduced','normal'].includes(config[service])?config[service]:'off'
}
export function reserve(log,policy,manual,now){
 const attempts=log.filter(x=>x>now-DAY)
 const limit={normal:4,pilot:pilotLimits.syncs,reduced:2,manual:1}[policy]||0
 requireState(policy!=='manual'||manual,'manual')
 requireState(attempts.length<limit&&(!attempts.length||now-attempts.at(-1)>=pilotLimits.interval),'budget')
 return [...attempts,now]
}
export function encode(edition,units){
 const areas={}
 for(const [index,keys] of edition.slots.entries()){
  areas['a'+String(index+1).padStart(2,'0')]=keys.map(id=>units[id]||0).join('')
 }
 return areas
}
export function decode(edition,record){
 requireState(record.catalogVersion===edition.version&&[1,2].includes(record.schemaVersion),'edition')
 requireState(Object.keys(record.areas).length===edition.slots.length,'areas')
 const units={}
 edition.slots.forEach((keys,index)=>{
  const value=record.areas['a'+String(index+1).padStart(2,'0')]
  requireState(typeof value==='string'&&value.length===keys.length&&/^[0-3]+$/.test(value),'states')
  keys.forEach((key,i)=>{if(value[i]!=='0')units[key]=Number(value[i])})
 })
 return units
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function checkResume(value){
 requireState(value===null||value&&Object.keys(value).length===4&&value.unit==='07.03'&&
   value.scenario==='after-write'&&Number.isInteger(value.step)&&value.step>=0&&value.step<=3&&
   ['pt','en'].includes(value.language),'resume')
}
// Pure operation, rerunnable after a concurrent commit or a lost response.
export function reconcile(edition,local,remote,{generation,create=false,resume,baseResume}){
 requireState(remote?remote.generation===generation:create&&!generation,'reset')
 const units=remote?decode(edition,remote):{}
 for(const [key,value] of Object.entries(local.units)){
  requireState(edition.slots.some(group=>group.includes(key))&&[1,2,3].includes(value),'unit')
  units[key]=Math.max(value,units[key]||0)
 }
 const saved=remote?.resume??null
 checkResume(saved)
 if(resume!==undefined){
  checkResume(resume)
  requireState(same(saved,baseResume??null)||same(saved,resume),'resume-conflict')
 }
 const areas=encode(edition,units)
 const point=resume===undefined?saved:resume
 if(remote&&Object.keys(areas).every(k=>areas[k]===remote.areas[k])&&same(saved,point))return null
 const v2=remote?.schemaVersion===2||point!==null
 const doc={schemaVersion:v2?2:1,catalogVersion:edition.version,areas,
  revision:(remote?.revision||0)+1,generation:remote?.generation||crypto.randomUUID().replaceAll('-','')}
 if(v2)doc.resume=point
 return doc
}

// inject a store per installation and an adapter per provider; never share user queues
export function session({edition,services,profiles=new Map(),now=Date.now,config}){
 let current=null
 const state=()=>{
  requireState(current,'signed-out')
  return profiles.get(current.uid)
 }
 function active(token){
  requireState(token&&token===current,'session-changed')
 }
 function login(uid){
  current=null
  if(!uid)return
  requireState(['student-A','student-B'].includes(uid),'pilot')
  if(!profiles.has(uid))profiles.set(uid,{units:{},attempts:[],generation:null,dirty:false,seq:0})
  current={uid}
 }
 function mark(key,value){
  const p=state()
  requireState(!p.deleting&&edition.slots.some(group=>group.includes(key))&&[1,2,3].includes(value),'unit')
  if((p.units[key]||0)>=value)return
  p.units[key]=value;p.dirty=true;p.seq++
 }
 function check(which){
  const policy=mode(config,which,now())
  requireState(policy!=='off','off')
  requireState(!state().deleting,'deleting')
  return policy
 }
 async function sync({create=false,manual=false,resume}={}){
  const token=current,policy=check('progress'),p=state()
  requireState(!p.busy,'busy')
  p.attempts=reserve(p.attempts,policy,manual,now())
  p.busy=true
  const sent=copy(p)
  try{
   const received=await services.progress.transact(token.uid,remote=>{
    active(token)
    requireState(!p.deleting,'deleting')
    if(!p.generation&&remote){
     requireState(!p.dirty||manual,'confirm-merge')
     sent.generation=remote.generation
    }
    return reconcile(edition,sent,remote,{generation:sent.generation,create,resume,baseResume:sent.resume})
   })
   active(token)
   requireState(!p.deleting,'deleting')
   for(const [k,v] of Object.entries(decode(edition,received)))p.units[k]=Math.max(p.units[k]||0,v)
   p.generation=received.generation;p.resume=received.resume??null
   if(p.seq===sent.seq)p.dirty=false
   return copy(received)
  }finally{p.busy=false}
 }
 async function enrollment(action='read',expected){
  const token=current,policy=check('enrollment')
  requireState(['read','enroll','withdraw'].includes(action),'operation')
  requireState(policy!=='manual'||action!=='enroll','manual')
  const result=await services.sql[action](token.uid,expected)
  active(token)
  return result
 }
 async function erase(recent){
  const token=current,p=state()
  requireState(recent&&!p.busy,'reauthenticate')
  p.deleting??='sql'
  if(p.deleting==='sql'){
   await services.sql.clear(token.uid);active(token)
   p.deleting='progress'
  }
  if(p.deleting==='progress'){
   await services.progress.clear(token.uid);active(token)
   p.deleting='identity'
  }
  await services.auth.clear(token.uid);active(token)
  profiles.delete(token.uid);current=null
 }
 return {login,logout:()=>{current=null},mark,sync,enrollment,erase,snapshot:()=>copy(state())}
}

// Deliberately offline test doubles, shared only by the devices in a scenario.
export function lab(){
 const docs=new Map(),rows=new Map(),deleted=new Set()
 const counts={reads:0,writes:0,sql:0}
 let serial=0
 const faults={}
 function check(key,uid){
  requireState(!deleted.has(uid),'deleted')
  requireState(!faults[key],key)
 }
 const progress={
  async transact(uid,fn){
   check('progress',uid)
   counts.reads++
   const old=docs.get(uid),doc=fn(copy(old))
   if(doc){
    docs.set(uid,copy(doc));counts.writes++
    check('lost-response',uid)
   }
   return copy(doc||old)
  },
  async clear(uid){check('progress',uid);docs.delete(uid)}
 }
 const sql={
  async read(uid){check('sql',uid);counts.sql++;return rows.get(uid)??null},
  async enroll(uid){
   check('sql',uid);check('read-only',uid)
   if(!rows.has(uid))rows.set(uid,++serial)
   check('lost-enrollment',uid)
   return sql.read(uid)
  },
  async withdraw(uid,expected){
   check('sql',uid);check('read-only',uid)
   if(rows.get(uid)===expected)rows.delete(uid)
   return sql.read(uid)
  },
  async clear(uid){check('sql',uid);check('read-only',uid);rows.delete(uid)}
 }
 return {counts,faults,progress,sql,auth:{async clear(uid){check('auth',uid);deleted.add(uid)}}}
}
