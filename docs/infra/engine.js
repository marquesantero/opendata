const CloudLab=(()=>{
 const files=()=>({'runs.csv':cloudRuns,'sample.csv':'side,id,cents\nA,1,1200\nA,2,800\nA,2,800\nB,1,1200\nB,1,1200\nB,2,400\n'})
 const runs=cloudRuns.trim().split('\n').slice(1).map(line=>{
  const [setup,...values]=line.split(','),[run,workers,seconds,rate,input,output]=values.map(Number)
  return {setup,run,workers,seconds,rate,input,output}
 })
 const measure=(start=0,bill=true,queue=0)=>runs.map(r=>({...r,start,queue,elapsed:r.seconds+start+queue,billed:r.seconds+(bill?start:0),cost:r.workers*r.rate*(r.seconds+(bill?start:0))/3600}))
 const sum=(rows,k)=>rows.reduce((a,r)=>a+r[k],0)
 function compare(start=0,bill=true,queue=0,limit=150){
  const all=measure(start,bill,queue)
  return ['A','B'].map(setup=>{
   const rows=all.filter(r=>r.setup===setup),times=rows.map(r=>r.elapsed).sort((a,b)=>a-b)
   const cost=sum(rows,'cost'),input=sum(rows,'input'),output=sum(rows,'output')
   return {setup,cost,input,output,unit:cost*1e6/output,met:times.filter(x=>x<=limit).length,min:times[0],median:times[1],max:times[2]}
  })
 }
 const scenarios=[[0,210],[0,150],[25,210],[25,150]].map(([start,limit])=>{
  const rows=compare(start,true,0,limit)
  return {start,limit,rows,best:rows.filter(x=>x.met===3).sort((a,b)=>a.cost-b.cost)[0]?.setup||'none'}
 })
 // Fixed teaching model. Units of 0.0001 BRL keep the break-even boundary exact.
 function scan(layout,days,warm){
  const files=[120,12,days][layout],mb=layout===2?40*days:480
  return {files,mb,remote:warm?0:files,read:warm?0:mb,units:warm?0:10*files+mb}
 }
 function payoff(layout,days,reads,warm){
  const base=scan(0,days,false).units,target=scan(layout,days,false).units,saving=base-target
  const cold=warm?1:reads
  return {saving,threshold:saving>0?Math.ceil(6520/saving):null,base:cold*base,total:6520+cold*target,net:cold*saving-6520}
 }
 function plan(get){
  let state={}
  try{state=JSON.parse(get('p10-choices'))||{}}catch{}
  return {answers:scenarios.map((_,i)=>['A','B','none'].includes(state.answers?.[i])?state.answers[i]:null),
   check:state.check===1?1:0,experiment:[0,1,2].includes(state.experiment)?state.experiment:-1}
 }
 const ready=p=>p.check===1&&p.experiment===1&&scenarios.every((r,i)=>r.best===p.answers[i])
 function report(){
  const lines=['setup,run,workers,rate_brl_hour,rows_in,rows_out,startup_s,compute_s,elapsed_s,billed_s,cost_brl,brl_per_million_out,met_150,met_210']
  for(const startup of [0,25])for(const r of measure(startup))
   lines.push([r.setup,r.run,r.workers,r.rate,r.input,r.output,startup,r.seconds,r.elapsed,r.billed,r.cost.toFixed(8),(r.cost*1e6/r.output).toFixed(8),Number(r.elapsed<=150),Number(r.elapsed<=210)].join(','))
  return lines.join('\n')+'\n'
 }
 function brief(p,reason){
  if(!ready(p)||!reason.trim())throw Error('incomplete')
  return {fixture:'runs.csv',currency:'BRL',source:'synthetic',clock:'request to completion',billing:'startup and compute, prorated per second',queue_s:0,
   rule:'lowest observed compute cost among setups meeting all three deadlines',recommendations:scenarios.map((s,i)=>({startup_s:s.start,deadline_s:s.limit,selection:p.answers[i],measurements:s.rows})),
   caveat:'Three observations per setup. Output counts match. Full content parity remains unverified.',
   next_test:'Alternate AB and BA on the same snapshot. Control cache and concurrency. Compare values and duplicate counts. Record queue and startup.',
   review:reason}
 }
 return {files,runs,measure,compare,scenarios,scan,payoff,plan,ready,report,brief}
})()
