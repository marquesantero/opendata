// One scheduler per authenticated session. The store owns the cross-tab quota.
export function autosave(study,report){
  const events=new AbortController()
  const {signal}=events
  const book=pilotSession.book
  // Linux network namespaces have no external route even when loopback works.
  let online=study.emulated||navigator.onLine
  let timer,flight,first=true,failed=false,blocked=false,notBefore=0,dirtySince=0,failures=0
  const current=()=>!signal.aborted&&study.active()&&pilotSession.book===book
  function schedule(delay){
    clearTimeout(timer)
    if(!current()||blocked)return
    timer=setTimeout(flush,Math.max(delay,notBefore-Date.now()))
  }
  function changed(){
    if(!current()||flight||blocked||failed)return
    if(book.temporary())return report('storage')
    if(!book.pending())return
    if(!online)return report('offline')
    if(!dirtySince)dirtySince=Date.now()
    report(notBefore>Date.now()?'budget':'pending',notBefore)
    schedule(Math.min(8000,dirtySince+45000-Date.now()))
  }
  async function save(){
    if(!online)return report('offline')
    if(book.temporary())return report('storage')
    if(notBefore>Date.now()){
      report('budget',notBefore)
      return schedule(0)
    }
    failed=false
    dirtySince=0
    report('sync')
    try{
      const result=await study.sync(first)
      if(!current())return
      first=false
      failures=0
      notBefore=0
      report(result)
    }catch(error){
      if(!current())return
      if(error.message==='budget'&&error.nextTry){
        notBefore=error.nextTry
        report('budget',notBefore)
        schedule(0)
      }else if(['reset','restricted','storage','edition','format'].includes(error.message)){
        blocked=true
        report(error.message)
      }else if(!online){
        report('offline')
      }else if(++failures===1){
        // One retry, respecting failed attempts that already consumed a slot.
        const next=await study.availableAt().catch(()=>0)
        if(!current())return
        notBefore=Math.max(next,Date.now()+30000)
        report('retrying')
        schedule(0)
      }else{
        failed=true
        report('unavailable')
      }
    }
  }
  function flush(){
    if(!current()||blocked||flight)return flight
    clearTimeout(timer)
    if(!first&&!book.pending()){
      if(notBefore||failed)report('synced')
      notBefore=0
      failed=false
      return
    }
    flight=save().finally(()=>{
      flight=null
      if(current()&&book.pending()&&!failed&&!blocked&&!notBefore)changed()
    })
    return flight
  }
  study.watch(changed)
  window.addEventListener('online',()=>{
    online=true
    if(!current()||blocked)return
    if(first||book.pending())flush()
    else report('synced')
  },{signal})
  window.addEventListener('offline',()=>{
    online=false
    if(current()&&!blocked&&!flight)report('offline')
  },{signal})
  document.addEventListener('visibilitychange',()=>{
    if(!current()||failed)return
    if((document.hidden&&book.pending())||(!document.hidden&&notBefore&&notBefore<=Date.now()))flush()
  },{signal})
  function stop(){
    events.abort()
    clearTimeout(timer)
    study.watch(null)
  }
  return {flush,stop}
}
