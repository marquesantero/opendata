// 0 canceled, 1 open, 2 on time, 3 late. ISO dates describe calendar days.
export const statusOf=o=>o.canceled?0:!o.delivered?1:o.delivered<=o.due?2:3
export function changed(rows){
  return rows.map(o=>o.id==='1007'?{...o,delivered:'2026-02-08'}:o)
}
export function pool(rows,mode,choice,picks=[]){
  const sample=mode==='sample'
  const items=rows.map((o,j)=>{
    const status=statusOf(o)
    const included=status>0&&(sample
      ?[j<4,j>=4,true,picks.includes(o.id)][choice]
      :choice!==1||status>=2)
    const counts=included&&(sample||!choice?status>=2:status===2)
    return {id:o.id,status,included,counts}
  })
  return {items,n:items.filter(i=>i.counts).length,d:items.filter(i=>i.included).length}
}
export function rates(rows){
  const onTime=pool(rows,'rates',1)
  return [onTime.n,onTime.d,onTime.n,pool(rows,'rates',2).d].map(String)
}
export function project(rows,answers){
  const exact=(values,target)=>target.every((v,i)=>values?.[i]===v)
  const checks=[exact(answers.audit,rows.map(o=>String(statusOf(o)))),exact(answers.before,rates(rows)),exact(answers.after,rates(changed(rows)))]
  const transfer=exact(answers.report,['12','15'])
  const written=answers.report?.[2]?.trim()&&answers.report?.[3]?.trim()
  return {checks,transfer,complete:!!(transfer&&written&&checks.every(Boolean))}
}
