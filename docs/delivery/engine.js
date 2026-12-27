const Ops=(()=>{
 const events=Delivery.source
 const parents={receive:[],validate:['receive'],apply:['validate'],audit:['validate'],publish:['apply','audit']}
 function waves(mode){
  const dag=structuredClone(parents),done=[],groups=[]
  if(mode===1)dag.audit=['apply']
  if(mode===2)dag.publish=['apply']
  if(mode===3)dag.receive=['publish']
  // The audit takes longer than apply, so a missing gate is visible.
  const times={receive:1,validate:1,apply:2,audit:4,publish:1}
  const schedule={}
  while(done.length<5){
   const ready=Object.keys(dag).filter(k=>!done.includes(k)&&dag[k].every(p=>done.includes(p)))
   if(!ready.length)return {dag,cycle:true}
   groups.push(ready)
   for(const key of ready){
    const start=Math.max(0,...dag[key].map(p=>schedule[p].end))
    schedule[key]={start,end:start+times[key]}
   }
   done.push(...ready)
  }
  return {dag,schedule,groups,end:Math.max(...done.map(k=>schedule[k].end))}
 }
 function dagState(s){
  const graph=waves(s.mode)
  if(graph.cycle)return graph
  const states={}
  for(const [key,slot] of Object.entries(graph.schedule)){
   states[key]=s.tick<slot.start?'pending':key==='publish'&&s.fail&&s.mode!==2?'blocked':s.tick<slot.end?'running':key==='audit'&&s.fail?'failed':'done'
  }
  return {...graph,states}
 }
 function retry(kind,limit){
  const steps=[]
  let elapsed=0
  for(let n=1;n<=limit;n++){
   const status=kind===2?'schema':kind===1||n<=2?'timeout':'ok'
   const wait=status==='timeout'&&n<limit?2**n:0
   steps.push([n,elapsed,status,wait])
   if(!wait)break
   elapsed+=wait
  }
  return steps
 }
 function snapshot(edition){
  const data=events.map((x,i)=>edition===2&&i===1?{...x,amount:85}:x)
  const state=new Map(),conflicts=[]
  let a
  for(const [i,e] of data.entries()){
   const old=state.get(e.id)
   if(!old||old.version<e.version)state.set(e.id,e)
   else if(old.version===e.version&&old.amount!==e.amount)conflicts.push(i+1)
   if(i===2)a=[...state.values()].reduce((v,x)=>v+(x.amount||0),0)
  }
  return {a,b:[...state.values()].reduce((v,x)=>v+(x.amount||0),0),conflicts,rows:[...state.values()]}
 }
 const project=()=>({attempts:[],active:null,editions:[],confirmed:false,preview:false,staged:false,blocked:false})
 function act(p,action){
  const record=(status)=>p.attempts.push({attempt:p.attempts.length+1,action:action==='promote'?'backfill':action,status,active:p.active,writes:p.editions.length})
  if(action==='before'&&!p.attempts.length)record('timeout_before')
  else if(action==='after'&&p.attempts.length===1){
   p.active='v1';p.editions.push(snapshot(1));record('ack_lost')
  }else if(action==='resume'&&p.active==='v1'&&!p.confirmed&&p.editions.length===1){
   p.confirmed=true;record('confirmed_existing')
  }else if(action==='preview'&&p.confirmed)p.preview=true
  else if(action==='build'&&p.preview)p.staged=true
  else if(action==='reject'&&p.staged&&p.editions.length===1)p.blocked=true
  else if(action==='promote'&&p.blocked&&p.editions.length===1){
   p.active='v2';p.editions.push(snapshot(2));record('published')
  }else if(action==='rollback'&&p.active==='v2'){p.active='v1';record('restored')}
  return p
 }
 const sequence=['before','after','resume','preview','build','reject','promote','rollback']
 function restore(get){
  const p=project()
  try{
   const steps=JSON.parse(get('ops-log'))
   if(Array.isArray(steps))for(const [i,key] of steps.entries()){
    if(key!==sequence[i])break
    act(p,key)
   }
  }catch{}
  return p
 }
 const completed=get=>restore(get).attempts.length===5
 function files(english=false){
  const versions=[1,2].map(i=>({edition:'v'+i,...snapshot(i)}))
  return {...jobFiles,'README.md':english?jobGuideEN:jobFiles['README.md'],'ingest.py':ingestFiles['ingest.py'],'events.jsonl':ingestFiles['events.jsonl'],
   'versions.json':JSON.stringify(versions.map(x=>({edition:x.edition,after_a:x.a,after_b:x.b,conflicts:x.conflicts.length})),null,2)}
 }
 return {events,waves,dagState,retry,snapshot,project,act,sequence,restore,completed,files}
})()
