// Independent volume, replay and settlement fixtures. Seconds and decimal bytes.
const Architecture=(()=>{
 const files=()=>({'runs.csv':cloudRuns,'events.jsonl':ingestFiles['events.jsonl'],'payments.csv':sqlFiles['payments.csv']})
 const second=(period,offset,retry)=>period-offset+240+180*retry
 // A retained source accumulates every arrival while disconnected. Continuous FIFO
 // service resumes at the configured rate. The next stage polls independently.
 function peak(rate,loss=0,minutes=10){
  const duration=minutes*60,points=[0]
  let q=0,high=0,atEnd=0
  for(let s=0;s<duration+1800;s++){
   q=Math.max(0,q+(s<duration?300:100)-(s<loss?0:rate))
   high=Math.max(high,q)
   if(s+1===duration)atEnd=q
   if((s+1)%60===0)points.push(q)
  }
  return {points,high,atEnd,drain:atEnd===0?0:rate<=100?null:Math.ceil(atEnd/(rate-100)),
   wait:rate<=100?null:Math.max(loss,Math.ceil(high/rate)),buffer:loss*300}
 }
 const periods=[[300,480,600],[30,60,120]],rates=[200,300,400]
 function estimate(id,speed,freq,loss=0){
  const rate=rates[speed],period=periods[id][freq],q=peak(rate,loss)
  const compute=24*3*(rate/100),fixed=id?50:20,cycles=86400/period,dispatch=cycles*(id?0.005:0.02)
  return {design:id?'B':'A',events_per_s:rate,poll_s:period,disconnect_s:loss,held:q.buffer,peak:q.high,backlog_at_600:q.atEnd,
   drain_s:q.drain,wait_s:q.wait,processing_s:240,retry_s:180,budget_s:q.wait+period+240+180,
   worker_cost:compute,fixed_cost:fixed,trigger_cost:dispatch,daily_cost:compute+fixed+dispatch}
 }
 function replay(stage){
  const passes=[[3],[3,8],[3,8,8],[3,8,8]][stage]
  const record=Delivery.ledger(passes,stage===3)
  return {amount:record.balance,quarantined:record.quarantine.length,state:record.state,actions:record.history,passes}
 }
 const payments=files()['payments.csv'].trim().split('\n').slice(1).map(row=>row.split(','))
 function match(mode){
  const posted=payments.filter(row=>row[2]==='2026-02-01')
  const entries=posted.map(r=>r.slice())
  if(mode===0){entries[0][3]='85';entries[1][3]='145'}
  if(mode===1)entries.pop()
  const total=a=>a.reduce((v,r)=>v+Number(r[3]),0)
  return {rows:posted.map((r,i)=>[r[0],+r[3],entries[i]?+entries[i][3]:null]),gross:total(posted),book:total(entries),mismatch:posted.filter((r,i)=>entries[i]?.[3]!==r[3]).length}
 }
 const init=()=>({speed:[0,1],freq:[2,1],choice:-1,loss:0,buffer:1,phase:0,policy:-1,restore:-1,owner:-1,book:-1})
 function read(get){
  const p=init()
  try{
   const obj=JSON.parse(get('p11-state'))
   for(const k of ['speed','freq'])for(const i of [0,1])if([0,1,2].includes(obj[k]?.[i]))p[k][i]=obj[k][i]
   for(const [k,max] of Object.entries({choice:1,loss:1,buffer:2,phase:6,policy:2,restore:2,owner:2,book:2}))
    if(Number.isInteger(obj[k])&&obj[k]>=0&&obj[k]<=max)p[k]=obj[k]
  }catch{}
  return p
 }
 const designs=(p,failed=false)=>p.speed.map((speed,id)=>estimate(id,speed,p.freq[id],failed?[240,480][p.loss]:0))
 const qualifies=p=>p.choice>=0&&designs(p)[p.choice].budget_s<=900
 const buffers=[50000,100000,150000]
 const safe=p=>buffers[p.buffer]>=[240,480][p.loss]*300
 const passed=p=>safe(p)&&qualifies(p)&&p.phase===6&&p.policy===1&&p.book===2&&p.owner===1&&p.restore===1
 function incident(p,action){
  const expected=['cut','isolate','connect','repeat','correct','reconcile'][p.phase]
  if(!safe(p)||action!==expected||!qualifies(p)||action==='isolate'&&p.policy!==1||action==='reconcile'&&p.book!==2)return false
  p.phase++
  return true
 }
 function chart(p){
  const curves=[...designs(p),...designs(p,true)].map(d=>peak(d.events_per_s,d.disconnect_s).points)
  return ['second,A_normal,B_normal,A_outage,B_outage',...curves[0].map((_,i)=>[i*60,...curves.map(row=>row[i])].join(','))].join('\n')+'\n'
 }
 const labels=[['Payments','Retained raw files','SQL warehouse','Ops dashboard','Finance ledger'],['Payments','Durable event log','Versioned tables','Ops dashboard','Finance ledger']]
 const steps=['link_down','label_last_cutoff','resume_from_checkpoint','repeat_delivery','resolve_conflict_v3','reconcile_independent_statement']
 function evidence(p,notes,currency='BRL'){
  if(!passed(p)||!notes.trim())throw Error('incomplete')
  return {scenario:'Farol P11',assumptions:{normal_eps:100,burst_eps:300,burst_s:600,bytes_per_event:1000,daily_gb_with_one_peak:8.76,deadline_s:900,
   pricing:'Fictional. '+currency+' 3 per worker-hour, 100 events/s per worker, 24h. A: 20/day + 0.02/poll, B: 50/day + 0.005/poll. Payments path only.'},
   proposals:designs(p).map((x,i)=>({...x,path:labels[i]})),selected:['A','B'][p.choice],
   incident:{buffer_events:buffers[p.buffer],measurements:designs(p,true),actions:steps,orders:'current',payments:'last verified cutoff, stale label',daily_close:'hold until reconciled and approved by Finance'},
   replay:[0,1,2,3].map(i=>replay(i).amount),statement:{date:'2026-02-01',currency,...match(p.book)},
   recovery:{rpo_min:15,rto_min:45,restore_point:'10:20',failure:'10:30',verified:'11:10',owners:['Payments: replay and resolve','Platform: restore and validate','Finance: approve close']},review:notes}
 }
 return {buffers,safe,files,second,peak,periods,rates,estimate,replay,match,init,read,designs,qualifies,passed,incident,chart,labels,steps,evidence}
})()
