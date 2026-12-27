const Safeguards=(()=>{
 const orders=farolData.orders.map((r,i)=>({...r,contact:'demo-'+(i+1)+'@example.invalid'}))
 const fields=['order_id','store_id','ordered_on','amount_brl','canceled','due_on','delivered_on','contact']
 const minimum=['store_id','canceled','due_on','delivered_on']
 const eligible=orders.filter(x=>x.canceled==='0')
 const onTime=x=>!!x.delivered_on&&x.delivered_on<='2026-02-08'&&x.delivered_on<=x.due_on
 const summary=rows=>({n:rows.length,hits:rows.filter(onTime).length})
 const stores=['007','7'].map(code=>({code,...summary(eligible.filter(x=>x.store_id===code))}))
 const total=summary(eligible)
 const resources=['landing','schedule_007','kpi_internal','partner_report','grants']
 const roles=['svc_load','ops_007','analyst','owner','partner']
 const actions=['read','append','approve']
 const baseline=['svc_load:landing:append','ops_007:schedule_007:read','analyst:kpi_internal:read','owner:grants:approve','partner:partner_report:read']
 function evaluate(who,asset,action,hour,grant=false,enabled=true,revoked=false){
  if(!enabled)return 'disabled'
  if(baseline.includes([who,asset,action].join(':')))return 'role'
  if(who==='analyst'&&asset==='schedule_007'&&action==='read'&&grant){
   if(revoked)return 'revoked'
   if(hour<9)return 'pending'
   if(hour>=11)return 'expired'
   return 'ticket'
  }
  return 'denied'
 }
 const allowed=reason=>['role','ticket'].includes(reason)
 const trace=[
  ['08:59','analyst','schedule_007','read','deny','none','pending'],
  ['09:15','analyst','schedule_007','read','allow','completed','ticket'],
  ['10:30','svc_load','landing','append','allow','completed','role'],
  ['10:45','analyst','schedule_007','read','allow','failed','ticket'],
  ['11:00','analyst','schedule_007','read','deny','none','expired'],
  ['11:04','analyst','schedule_007','read','allow','completed','legacy_group'],
  ['11:12','analyst','schedule_007','read','deny','none','revoked']
 ]
 const auditFields=['at_utc','principal','resource','operation','decision','outcome','reason']
 const csv=[auditFields.join(','),...trace.map(([at,...r])=>['2026-02-09T'+at+':00Z',...r].join(','))].join('\n')+'\n'
 const files=()=>({'orders.csv':sqlFiles['orders.csv'],'audit.csv':csv})
 const graph={
  due_on:['on_time'],delivered_on:['on_time'],canceled:['eligible'],store_id:['by_store'],contact:['support'],
  on_time:['daily_kpi'],eligible:['daily_kpi','by_store'],daily_kpi:['dashboard','partner_report'],by_store:['dashboard'],support:['case_queue']
 }
 function impact(start){
  const found=new Set([start]),layers=[[start]]
  while(true){
   const next=[...new Set(layers.at(-1).flatMap(k=>graph[k]||[]))].filter(k=>!found.has(k))
   if(!next.length)return layers
   next.forEach(x=>found.add(x));layers.push(next)
  }
 }
 function retention(day,hold=false,restored=false){
  // The hold covers one case in an access-restricted archive, never its working copies.
  return {working:day<30,cache:day<30,exported:day<30,archive:hold&&day>=30&&day<37,
   backup:day<35,reapply:restored&&day>=30&&day<35}
 }
 function review(scope,prior){
  if(scope==='rows')return 'detail'
  if(scope==='stores'&&stores.some(x=>x.n<5))return 'small'
  if(scope==='network'&&prior)return 'difference'
  if(scope==='network'&&total.n>=5)return 'release'
  return 'hold'
 }
 const clean=()=>({access:false,choice:null,tried:[],retention:false,logs:[]})
 function project(get){
  const p=clean()
  try{
   const saved=JSON.parse(get('p09-record'))
   p.tried=['network','hold'].filter(k=>Array.isArray(saved.tried)&&saved.tried.includes(k))
   if(saved.access===true)p.access=true
   if(['network','hold'].includes(saved.choice))p.choice=saved.choice
   p.retention=saved.retention===true
   p.logs=tests.filter(row=>saved.logs?.some(x=>JSON.stringify(row)===JSON.stringify(x)))
  }catch{}
  return p
 }
 function checkPartner(minutes,resource){
  return minutes>=9*60&&minutes<11*60&&allowed(evaluate('partner',resource,'read',Math.floor(minutes/60)))
 }
 const tests=[['09:30','partner_report'],['09:35','landing'],['11:00','partner_report']].map(([at,res])=>{
  const [h,m]=at.split(':').map(Number),ok=checkPartner(h*60+m,res)
  return [at,'partner',res,'read',ok?'allow':'deny',ok?'completed':'none']
 })
 const ready=p=>p.access&&p.choice&&p.tried.length===2&&p.retention&&p.logs.length===tests.length
 function external(choice){
  const header='cutoff,scope,eligible,on_time,status\n'
  if(choice==='hold')return header+'2026-02-08,network,,,WITHHELD\n'
  if(choice!=='network'||review(choice,false)!=='release')throw Error('unapproved')
  return header+`2026-02-08,network,${total.n},${total.hits},AGGREGATE_ONLY\n`
 }
 function evidence(p,memo){
  if(!ready(p))throw Error('incomplete')
  return {internal:true,fictional:true,purpose:'delivery_performance',owner:'logistics',access:{principal:'partner',resource:'partner_report',action:'read',start:'2026-02-09T09:00Z',end_exclusive:'2026-02-09T11:00Z',approved_by:'owner'},
   catalog:{source:'orders.csv',fields:minimum,grain:'one order',cutoff:'2026-02-08',eligibility:'canceled = 0',on_time:'delivered_on <= due_on and delivered_on <= cutoff',lineage:impact('due_on')},
   threshold:5,tested_decisions:p.tried,eligible_groups:stores,previous_store_release:p.choice==='hold',decision:p.choice,external:external(p.choice),
   retention:{start:'case closed',days:30,targets:['working','export','cache'],backup_expires_day:35,restore:'reapply removals before reopening',exception:'privacy owner, single case only, expires day 37'},
   audit:p.logs.map(([time,principal,resource,operation,decision,outcome])=>({at_utc:'2026-02-09T'+time+':00Z',principal,resource,operation,decision,outcome})),review:memo}
 }
 return {orders,fields,minimum,eligible,onTime,summary,stores,total,resources,roles,actions,baseline,evaluate,allowed,trace,auditFields,files,impact,retention,review,project,checkPartner,tests,ready,external,evidence}
})()
