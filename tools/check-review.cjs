// Reference solutions reconstruct each answer from the exported CSV. Do not
// import the generator's parameters or use its answer to select a business rule.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {sampleCsv}=require('../framework/components/review.mjs')
const {readFileSync}=require('node:fs')
function load(lang){
 const code=['locale','grade/cases'].map(file=>readFileSync(__dirname+'/../docs/'+file+'.js','utf8')).join('\n;')
 const ReviewCases=vm.runInNewContext(code+'\n;ReviewCases',{lang,t:(pt,en)=>lang?en:pt})
 return {ReviewCases,Review:{scenario:ReviewCases.scenario,csv:sampleCsv}}
}
const sum=(rows,fn)=>rows.reduce((s,r)=>s+fn(r),0)
function groups(rows,key){
 const index=new Map()
 for(const row of rows){
  const k=key(row)
  if(!index.has(k))index.set(k,[])
  index.get(k).push(row)
 }
 return [...index.values()]
}
const distinct=(rows,key)=>new Set(rows.map(key)).size
function reference(key,v,rows){
 const i=v%4
 switch(key){
  case 'P01':{
   const eligible=rows.filter(r=>r.delivered&&!r.canceled)
   const n=eligible.filter(r=>r.on_time).length
   return [n,!eligible.length?2:n/eligible.length>=0.75?0:1]
  }
  case 'P02':{
   const batches=groups(rows.filter(r=>r.amount!==null),r=>r.id)
   const valid=batches.filter(g=>distinct(g,r=>r.amount)===1)
   const invalid=valid.length!==batches.length||rows.some(r=>r.amount===null)
   return [sum(valid,g=>g[0].amount),invalid?2:valid.length<rows.length?1:0]
  }
  case 'P03':{
   const active=rows.filter(r=>!r.canceled)
   if(i===1)return [sum(active,r=>r.amount),1]
   const orders=groups(active,r=>i===2?r.store+r.order_id:r.order_id)
   const valid=orders.filter(g=>distinct(g,r=>r.amount)===1)
   return [sum(valid,g=>g[0].amount),valid.length!==orders.length?3:i===2?2:0]
  }
  case 'P04':{
   const january=col=>sum(rows.filter(r=>r[col]===1),r=>r.amount)
   const delta=january('sale')-january('paid')
   return [Math.abs(delta),delta===0?0:delta>0?1:2]
  }
  case 'P05':{
   const committed=rows.slice(0,-1),last=rows.at(-1)
   const old=committed.find(r=>r.batch===last.batch)
   if(!old)committed.push(last)
   return [sum(committed,r=>r.amount),!old?1:last.checksum===old.checksum?0:2]
  }
  case 'P06':{
   const active=[]
   let conflict=false
   for(const events of groups(rows,r=>r.id)){
    if(groups(events,r=>r.version).some(g=>distinct(g,r=>r.op+':'+r.amount)>1)){conflict=true;continue}
    const latest=events.sort((a,b)=>b.version-a.version)[0]
    if(latest.op==='UPSERT')active.push(latest)
   }
   return [sum(active,r=>r.amount),conflict?2:active.length===2?1:active.length?0:3]
  }
  case 'P07':{
   const missing=rows.filter(r=>!r.committed)
   const gap=rows.some(r=>r.committed&&missing.some(m=>m.offset<r.offset))
   return [missing.length,!missing.length?1:missing.length===rows.length?3:gap?2:0]
  }
  case 'P08':{
   const count=rows.filter(r=>r.bank!==r.report).length
   return [count,count===0?0:count>(i===3?0:1)?2:1]
  }
  case 'P09':{
   const gap=sum(rows,r=>Math.abs(r.bank-r.report))
   const eligible=rows.filter(r=>r.people>=5+Math.floor(v/4))
   if(!gap&&eligible.length<rows.length)assert.deepEqual(eligible.map(r=>r.store),['A','C'])
   return [gap,gap?0:eligible.length===rows.length?1:2]
  }
  case 'P10':case 'P11':case 'P12':{
   const eligible=rows.filter(r=>{
    if(key==='P10')return r.seconds<=[210,150,100,80][i]
    if(key==='P11')return r.retention_h>=[24,24,48,72][i]&&r.delay_min<=[15,5,5,2][i]
    return r.minutes+3<=[10,11,7,6][i]
   })
   const cost=r=>r.cost??r.workers*r.minutes*[4,6,8,3,7,2,5,9,3,8,4,6][v]
   const best=eligible.sort((a,b)=>cost(a)-cost(b))[0]
   if(!best)return [0,3]
   assert.ok(!eligible[1]||cost(best)<cost(eligible[1]))
   return [key==='P11'?eligible.length:cost(best),'ABC'.indexOf(best.plan)]
  }
 }
 throw Error(key)
}
const [pt,en]=[load(0),load(1)]
for(let project=1;project<=12;project++){
 const key='P'+String(project).padStart(2,'0')
 const samples=new Set(),decisions=new Set()
 for(let v=0;v<12;v++){
  const label=key+' sample '+(v+1)
  const csv=pt.Review.csv(pt.Review.scenario(key,v))
  const [header,...lines]=csv.trimEnd().split('\r\n')
  const columns=header.split(',')
  assert.equal(new Set(columns).size,columns.length)
  const rows=lines.map(line=>{
   const fields=line.split(',')
   assert.equal(fields.length,columns.length)
   return Object.fromEntries(fields.map((value,j)=>{
    assert.match(value,/^(?:[A-Z]+|\d+)?$/)
    return [columns[j],value===''?null:isNaN(value)?value:Number(value)]
   }))
  })
  samples.add(csv)
  const answer=reference(key,v,rows)
  decisions.add(answer[1])
  for(const {Review,ReviewCases} of [pt,en]){
   assert.equal(ReviewCases.count,12)
   const q=Review.scenario(key,v)
   assert.equal(Review.csv(q),csv,label)
   assert.deepEqual([q.expected,q.choice],answer,label)
   assert.equal(new Set(q.options).size,q.options.length,label)
   for(const field of [q.title,q.ask,q.story,q.hint,q.prompt,q.partial,q.why,q.options[q.choice],...columns.map(ReviewCases.heading)]){
    assert.ok(field?.trim(),label)
    assert.doesNotMatch(field,/undefined|NaN|[<>]/,label)
   }
  }
  assert.doesNotMatch(JSON.stringify(en.Review.scenario(key,v)),/R\$|[ãçõ]/,label)
 }
 assert.equal(samples.size,12,key)
 assert.equal(decisions.size,pt.Review.scenario(key,0).options.length,key)
}
for(const v of [-1,12,0.5,NaN])assert.throws(()=>pt.Review.scenario('P01',v))
console.log('12 projects · 144 distinct project samples · PT/EN calculations and decisions checked from CSV')

// Reconstruct the library snapshot from CSV, counting each reader only once
// per branch. This reference uses neither the SQL solution nor arrival order.
const shared=pt.Review.csv(pt.ReviewCases.library('P03'))
const events=shared.trimEnd().split('\r\n').slice(1).map(line=>{
 const [loan,branch,reader,version,state]=line.split(',')
 return {loan,branch,reader,version:Number(version),state}
})
assert.equal(events.length,261)
assert.ok(distinct(events,r=>JSON.stringify(r))<events.length)
const loans=groups(events,r=>r.loan)
const active=[]
for(const history of loans){
 assert.equal(distinct(history,r=>r.reader+':'+r.branch),1)
 const last=history.filter(r=>r.version===Math.max(...history.map(x=>x.version)))
 assert.equal(distinct(last,r=>r.state),1)
 if(last[0].state==='OPEN')active.push(last[0])
}
const branches=groups(active,r=>r.branch).sort((a,b)=>a[0].branch.localeCompare(b[0].branch))
const allowed=branches.filter(g=>distinct(g,r=>r.reader)>=5)
assert.deepEqual(allowed.map(g=>g[0].branch),['A','B','C','E'])
const gaps=branches.map((g,i)=>Math.abs(g.length-[24,21,22,23,22,23][i]))
for(const [key,expected,choice] of [['P03',loans.length,1],['P06',active.length,2],['P09',allowed.length,0],['P12',sum(gaps,x=>x),1]]){
 for(const {Review,ReviewCases} of [pt,en]){
  const q=ReviewCases.library(key)
  assert.equal(Review.csv(q),shared,key)
  assert.deepEqual([q.expected,q.choice],[expected,choice],key)
  assert.ok(q.columns.every(ReviewCases.heading))
 }
}
console.log('Library network · 261 events · four independent answers from one shared CSV')
