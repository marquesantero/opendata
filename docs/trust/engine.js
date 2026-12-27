const Quality=(()=>{
 const raw=sqlFiles['payments.csv']
 // Only the fixed, unquoted classroom fixture is split here. The workbench uses Python's csv reader.
 const [header,...base]=raw.trimEnd().split(/\r?\n/)
 const lines=base.map(x=>x.split(','))
 const cases=['clean','offset','swap','duplicate','wrong_order','wrong_date']
 function copy(name){
  const rows=lines.map(a=>a.slice())
  if(name==='offset'){rows[0][3]='130';rows[1][3]='70'}
  if(name==='swap')rows[1][0]='E99'
  if(name==='duplicate')rows[1][0]='E01'
  if(name==='wrong_order')rows[0][1]='1002'
  if(name==='wrong_date')rows[0][2]='2026-01-31'
  return rows
 }
 const csv=name=>[header,...copy(name).map(r=>r.join(','))].join('\n')+'\n'
 function issues(name){
  const rows=copy(name)
  return [...new Set([...lines,...rows].map(r=>r[0]))].sort().flatMap(id=>{
   const origin=lines.find(r=>r[0]===id),matches=rows.filter(r=>r[0]===id),current=matches[0]
   const why=!origin?'unexpected':!current?'missing':matches.length>1?'duplicate':current[1]!==origin[1]?'order':current[2]!==origin[2]?'date':current[3]!==origin[3]?'amount':''
   return why?[[id,why,origin?.[3]??null,matches.length===1?current[3]:null]]:[]
  })
 }
 function files(){
  return {'payments.csv':raw,'orders.csv':sqlFiles['orders.csv'],'suite.py':qualitySuite,
   'candidate.csv':csv('offset'),'cases.csv':'scenario,'+header+'\n'+cases.flatMap(name=>copy(name).map(row=>[name,...row].join(','))).join('\n')+'\n'}
 }
 function profile(mode){
  const source=farolData.orders
  const rows=source.slice(0,mode===3?6:8).map(r=>mode===1?{...r,store_id:String(+r.store_id)}:mode===2?{...r,channel:'web'}:r)
  return {n:rows.length,width:Object.keys(rows[0]).length,counts:['007','7'].map(key=>rows.filter(r=>r.store_id===key).length),absent:rows.filter(r=>!r.delivered_on).length,rows}
 }
 function decide(bad,total,inclusive,critical,emptyOK){
  if(critical)return 'block'
  if(!total)return emptyOK?'empty':'hold'
  if(inclusive?bad*100>=total*2:bad*100>total*2)return 'block'
  return bad?'isolate':'release'
 }
 const tax=(loss,alarms,review)=>({a:100+8*loss,b:400+2*loss+alarms*review,equal:(300+alarms*review)/6})
 const service=(n,goal,late)=>({budget:Math.floor(n*(100-goal)/100),rate:100*(n-late)/n,breach:late*100>n*(100-goal)})
 const decisions=[
  ['clean','release'],['offset','block'],['swap','block'],['duplicate','block'],
  ['absent','block'],['optional','isolate'],['late','release'],['revised','release']
 ]
 const checked=(get,id)=>!!get('dq-pass-'+id)&&get('dq-pass-'+id)===get('draft-P08-'+id)
 function progress(get){
  const log=[]
  try{
   const saved=JSON.parse(get('dq-log'))
   for(const [i,[scenario,action]] of decisions.entries()){
    if(saved[i]?.scenario!==scenario||saved[i].action!==action)break
    log.push({scenario,action})
   }
  }catch{}
  return log
 }
 const released=get=>checked(get,0)&&checked(get,1)&&progress(get).length===decisions.length&&get('dq-release')==='v2'
 return {raw,lines,cases,copy,csv,issues,files,profile,decide,tax,service,decisions,checked,progress,released}
})()
