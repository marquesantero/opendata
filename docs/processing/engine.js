// A posição física é a identidade da mensagem para este painel de volume.
const ProcessEngine=(()=>{
 const events=Delivery.source.map((x,i)=>({line:i+1,part:i%2,id:x.id,op:x.op,when:Number(x.event_time.slice(3)),seen:Number(x.arrival.slice(3))}))
 const clock=m=>m==null?'—':String(10+Math.floor(m/60)).padStart(2,'0')+':'+String((m%60+60)%60).padStart(2,'0')
 function fresh(delay){
  return {delay,pos:0,high:null,watermark:null,open:{},closed:{},late:[],log:[],peak:0,minutes:0,flushed:false}
 }
 function close(s,now,flush){
  for(const start of Object.keys(s.open)){
   if(!flush&&+start+10>s.watermark)continue
   s.closed[start]={at:now,forced:flush,counts:s.open[start]}
   delete s.open[start]
  }
 }
 function advance(s,to){
  if(s.flushed)return s
  for(const e of events.slice(s.pos,to)){
   const start=10*Math.floor(e.when/10)
   s.minutes+=Object.keys(s.open).length*(e.seen-(events[s.pos-1]?.seen??e.seen))
   const late=!!s.closed[start]
   if(late)s.late.push(e.line)
   else{
    s.open[start]??=[0,0]
    s.open[start][e.part]++
   }
   s.high=Math.max(s.high??-Infinity,e.when)
   s.watermark=s.high-s.delay
   close(s,e.seen,false)
   s.peak=Math.max(s.peak,Object.keys(s.open).length)
   s.pos=e.line
   s.log.push({...e,start,late,watermark:s.watermark,open:Object.keys(s.open).length})
  }
  return s
 }
 function flush(s){
  if(s.pos===events.length){close(s,events.at(-1).seen,true);s.flushed=true}
  return s
 }
 function summary(s){
  return [...new Set(s.log.map(x=>x.start))].sort((a,b)=>a-b).map(start=>{
   const end=s.closed[start],parts=end?.counts||s.open[start]
   const corrections=s.log.filter(x=>x.start===start&&x.late).length
   const initial=parts[0]+parts[1]
   return {delay:s.delay,start,initial,corrections,final_count:initial+corrections,closed_at:end?.at??null,forced:end?.forced??false}
  })
 }
 const complete=delay=>flush(advance(fresh(delay),events.length))
 function schedule(slots,longFirst,split,overhead){
  const tasks=(split?[2,2,2,7,7]:[2,2,2,14]).map((time,i)=>({time,id:i+1}))
  if(longFirst)tasks.sort((a,b)=>b.time-a.time)
  const lanes=Array.from({length:slots},()=>({until:0,tasks:[]}))
  for(const task of tasks){
   const lane=lanes.reduce((a,b)=>b.until<a.until?b:a)
   lane.tasks.push({...task,start:lane.until})
   lane.until+=task.time+overhead
  }
  const total=Math.max(...lanes.map(x=>x.until))
  return {lanes,total,idle:total*slots-20-overhead*tasks.length}
 }
 // Dois destinos por chave. Os pedidos ficam alternadamente em A e B.
 function join(dimensions,capacity){
  const orders=farolData.orders
  const moved=orders.filter((x,i)=>x.canceled==='0'&&(x.store_id==='007'?0:1)!==i%2).length
  return {moved,shuffle:moved*64+dimensions*32,broadcast:dimensions*64,needed:dimensions*128,fits:dimensions*128<=capacity*1024}
 }
 function skew(hot){
  const sizes=[hot,...Array(4).fill((1000-hot)/4)]
  const median=[...sizes].sort((a,b)=>a-b)[2]
  return {sizes,median,ratio:hot/median}
 }
 // Um worker por fatia. Nada é enviado para fora do navegador.
 function profile({volume,workers,project=false},signal){
  const source=`onmessage=({data})=>{
    const start=performance.now()
    const windows=[0,0]
    let count=0,amount=0
    for(let n=0;n<data.repeat;n++)for(const row of data.rows){
     if(data.project){windows[Math.floor(row.when/10)]++;count++}
     else if(row.canceled==='0'){amount+=Math.round(Number(row.amount_brl)*100);count++}
    }
    postMessage({ms:performance.now()-start,rows:data.rows.length*data.repeat,count,amount,windows})
  }`
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
  const jobs=[],started=performance.now()
  const input=project?events:farolData.orders
  return Promise.all(Array.from({length:workers},(_,i)=>new Promise((resolve,reject)=>{
   const w=new Worker(url)
   jobs.push(w)
   signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true})
   w.onerror=()=>reject(Error('worker'))
   w.onmessage=e=>resolve({part:i,...e.data})
   w.postMessage({rows:input.filter((x,j)=>j%workers===i),repeat:project?1:volume,project})
  }))).then(parts=>({parts,elapsed:performance.now()-started,volume,workers})).finally(()=>{
   jobs.forEach(w=>w.terminate());URL.revokeObjectURL(url)
  })
 }
 return {events,clock,fresh,advance,flush,summary,complete,schedule,join,skew,profile}
})()
