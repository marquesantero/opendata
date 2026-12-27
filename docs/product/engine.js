const Capstone=(()=>{
 const asCSV=rows=>['event_id,order_id,posted_on,amount',...rows.map(r=>r.join(','))].join('\n')+'\n'
 const files=()=>({...Architecture.files(),'orders.csv':sqlFiles['orders.csv'],'items.csv':sqlFiles['items.csv'],'delivery.csv':Quality.csv('clean'),'offset.csv':Quality.csv('offset'),'resend.csv':asCSV(Quality.copy('clean').reverse()),'release.py':productKit['release.py']})
 const parse=name=>files()[name].trim().split('\n').slice(1).map(row=>row.split(','))
 const orders=parse('orders.csv'),items=parse('items.csv'),entries=parse('payments.csv')
 const sales=orders.filter(r=>r[4]==='0')
 const sum=rows=>rows.reduce((n,row)=>n+Math.round(+row[3]*100),0)
 const metrics={valid:orders.length,sold:sales.length,sales_cents:sum(sales),cash_cents:sum(entries)}
 const offset=Quality.issues('offset').map(x=>x[0])
 const facts=[
  ['v1','published','v1'],['v1','replay','v1'],['v2','hold','v1'],
  ['v3','interrupted','v1'],['v3','ack_lost','v3'],['v3','replay','v3']
 ]
 const criteria=[
  ['ops',8,true,true,0],['ops',15,true,true,0],['ops',16,true,true,1],
  ['cash',0,true,true,2],['cash',0,false,true,3],['cash',0,true,false,3]
 ]
 const ready=(age,reference,matched)=>[age<=15?'current':'stale',reference&&matched?'submit':'hold']
 const actions=['publish','repeat','offset','compare','confirm','crash','retry','lookup']
 const clean=()=>({step:0,initial:-1,access:-1,notice:-1,route:-1,time:-1,mode:-1,method:-1,ratings:[-1,-1,-1,-1]})
 function read(get){
  const state=clean()
  try{
   const saved=JSON.parse(get('p12-release'))
   for(const k of Object.keys(state)){
    if(k==='ratings')state.ratings=state.ratings.map((_,i)=>[0,1,2].includes(saved.ratings?.[i])?saved.ratings[i]:-1)
    else if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=(k==='step'?8:2))state[k]=saved[k]
   }
  }catch{}
  return state
 }
 function advance(p,act){
  if(actions[p.step]!==act||act==='publish'&&p.access!==1||act==='confirm'&&p.initial!==1)return false
  p.step++
  return true
 }
 const response=p=>p.route===1&&p.notice===2&&p.time===0
 const final=p=>p.step===8&&p.access===1&&p.initial===1&&response(p)&&p.method>=0&&p.mode===1&&p.ratings.every(x=>x>=0)
 const keys=['impact','evidence','notice','decision','executive']
 const writing=(get,lang)=>Object.fromEntries(keys.map(k=>[k,get('p12-'+k+lang).trim()]))
 const complete=(p,text)=>final(p)&&keys.every(k=>text[k]?.trim())
 const labels=['correctness','failure','reproduction','decision']
 function evidence(p,text,currency='BRL'){
  if(!complete(p,text))throw Error('incomplete')
  return {case:'P12 · Farol',as_of:'2026-02-08',currency,metrics,history:facts,offset,
   access:'aggregates_only',cost:Architecture.estimate(1,1,1),architecture:'Independent Orders and Payments. Durable log, versioned tables, per-key checks, atomic release pointer.',
   initial:{at:'17:40',decision:'hold',visible:'v1',close:'18:00',confirmed_at:'17:50',technical_result:'v3',approval:'Finance required'},
   unconfirmed:['v3','hold','v1'],scenario:{close:'17:45',decision:'hold',visible:'v1',check_again:'17:43',notify:['Finance','Operations','provider'],requires:'replacement confirmation and reconciliation'},
   reproduction:['self_assessment','peer_review','not_yet_reproduced'][p.method],
   rubric:Object.fromEntries(labels.map((name,i)=>[name,['missing','partial','demonstrated'][p.ratings[i]]])),
   writing:text}
 }
 // A small, offline ZIP writer for known filenames. Entries are UTF-8, stored without compression.
 function zip(files){
  const encode=new TextEncoder(),body=[],index=[]
  const part=(len,values)=>{
   const arr=new Uint8Array(len),view=new DataView(arr.buffer)
   for(const [off,size,n] of values)view['setUint'+size](off,n,true)
   return arr
  }
  let pos=0,size=0,count=0
  for(const [name,text] of Object.entries(files)){
   const key=encode.encode(name),bytes=encode.encode(text)
   let crc=-1
   for(const x of bytes){crc^=x;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
   const info=[[4,16,20],[6,16,2048],[12,16,33],[14,32,~crc],[18,32,bytes.length],[22,32,bytes.length],[26,16,key.length]]
   body.push(part(30,[[0,32,0x04034b50],...info]),key,bytes)
   index.push(part(46,[[0,32,0x02014b50],[4,16,20],...info.map(([p,b,n])=>[p+2,b,n]),[42,32,pos]]),key)
   pos+=30+key.length+bytes.length;size+=46+key.length;count++
  }
  return new Blob([...body,...index,part(22,[[0,32,0x06054b50],[8,16,count],[10,16,count],[12,32,size],[16,32,pos]])],{type:'application/zip'})
 }
 return {files,parse,orders,items,entries,sales,sum,metrics,offset,facts,criteria,ready,actions,clean,read,advance,response,final,keys,writing,complete,evidence,zip}
})()
