// Profile preferences are independent of course enrollment and progress snapshots.
import {pilotLimits} from '../continuity.mjs'
import {firestoreClient,encodeValue,decodeValue} from './firestore-client.mjs'

const valid=p=>p&&Object.keys(p).length===2&&typeof p.nickname==='string'&&
  p.nickname.length<=32&&!/[\u0000-\u001f\u007f]/u.test(p.nickname)&&
  Number.isInteger(p.avatar)&&p.avatar>=-1&&p.avatar<=2
const equal=(a,b)=>a?.nickname===b.nickname&&a?.avatar===b.avatar

export function accountPreferences(options,{user,key,book},current){
  if(options.restoreOnly||!/^[a-zA-Z0-9_-]{1,128}$/.test(user.uid))throw Error('target')
  const {path,send}=firestoreClient(options)
  const name=path+'/profiles/'+user.uid
  let status='loading',version,confirmed
  function check(){
    if(!current())throw Error('session')
  }
  async function request(operation,body){
    check()
    const read=operation==='batchGet'
    await Notebook.transaction('preferences:'+operation+':'+key,(log=[])=>{
      const now=Date.now(),recent=log.filter(t=>t>now-pilotLimits.window)
      if(recent.length>=(read?pilotLimits.profileReads:pilotLimits.profileWrites))throw Error('budget')
      return [...recent,now]
    })
    check()
    const response=await send(user,operation,body,5000)
    check()
    return response
  }
  async function load(requireAccess=false){
    status='loading'
    try{
      const result=await request('batchGet',{documents:[name]})
      if(!Array.isArray(result)||result.length!==1)throw Error('format')
      const {found,missing}=result[0]
      if(found){
        if(found.name!==name||!found.updateTime)throw Error('format')
        const value=decodeValue({mapValue:{fields:found.fields}})
        if(!valid(value))throw Error('format')
        confirmed=value
        version=found.updateTime
        await book.personalize(value.nickname,value.avatar)
      }else{
        if(missing!==name)throw Error('format')
        version=null
        confirmed=null
        if(book.appearance().nickname!==undefined)await book.personalize('',-1)
      }
      status='ready'
    }catch(error){
      if(requireAccess)throw error
      status=error.message==='budget'?'budget':'unavailable'
    }
    return status
  }
  async function save(nickname,avatar){
    const value={nickname,avatar}
    check()
    if(!valid(value))return 'invalid'
    if(status!=='ready')return status
    if(equal(confirmed,value)||(!confirmed&&!nickname&&avatar===-1)){
      await book.personalize(nickname,avatar)
      return 'saved'
    }
    status='saving'
    try{
      const result=await request('commit',{writes:[{
        update:{name,fields:encodeValue(value).mapValue.fields},
        currentDocument:version?{updateTime:version}:{exists:false}
      }]})
      const stamp=result.writeResults?.[0]?.updateTime
      if(!stamp)throw Error('unavailable')
      version=stamp
      confirmed=value
      await book.personalize(nickname,avatar)
      status='ready'
      return 'saved'
    }catch(error){
      check()
      if(error.message==='budget'){status='budget';return status}
      // A lost reply can mean the write succeeded. Never retry a stale edit silently.
      const prior=version
      if(await load()!=='ready')return status
      if(equal(confirmed,value))return 'saved'
      return prior===version?'unavailable':'conflict'
    }
  }
  return {get status(){return status},load,save}
}
