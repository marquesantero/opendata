import {requireField as check} from './edition.mjs'
const money=v=>Number.isSafeInteger(v)&&v>=0
export function validateLedger(b,local){
  check(Array.isArray(b.rows)&&b.rows.length>=2&&b.rows.length<=60,'rows')
  const seen=new Set()
  b.rows=b.rows.map((r,i)=>{
    const path='rows['+i+']'
    check(typeof r.id==='string'&&r.id.trim()&&!seen.has(r.id),path+'.id')
    seen.add(r.id)
    check(money(r.paid)&&money(r.recorded),path+'.paid / recorded')
    check(typeof r.group==='string'&&/^[a-z][a-z0-9-]*$/.test(r.group)&&Object.hasOwn(b.groups,r.group),path+'.group')
    return {id:r.id,group:r.group,paid:r.paid,recorded:r.recorded}
  })
  check(new Set(b.rows.map(r=>r.group)).size===Object.keys(b.groups).length,'groups')
  b.groups=Object.fromEntries(Object.entries(b.groups).map(([key,name])=>[key,local(name)]))
}
export function compileCases(b,table,local){
  if(!Object.hasOwn(b,'cases'))return
  check(Array.isArray(b.cases)&&b.cases.length>0&&b.cases.length<=6,'cases')
  b.cases=b.cases.map((c,i)=>{
    const at='cases['+i+']'
    const label=local(c.label),hint=local(c.hint)
    if(b.type==='python'){
      check(Array.isArray(c.input)&&c.input.every(Number.isFinite),at+'.input')
      check(Number.isFinite(c.expected),at+'.expected')
      return {label,hint,input:c.input,expected:c.expected}
    }
    check(Array.isArray(c.rows)&&c.rows.length&&c.rows.every(r=>Array.isArray(r)&&r.length===table.columns.length&&r.every(Number.isFinite)),at+'.rows')
    check(Array.isArray(c.expected)&&c.expected.every(r=>Array.isArray(r)&&r.length===b.expected[0].length&&r.every(Number.isFinite)),at+'.expected')
    return {label,hint,setup:setup(table,c.rows),expected:c.expected}
  })
}
export function setup(table,rows=table.rows){
  const literal=v=>typeof v==='number'?String(v):"'" + v.replaceAll("'","''") + "'"
  const values=rows.map(row=>'('+row.map(literal).join(',')+')')
  return 'CREATE TABLE "'+table.id+'" AS SELECT * FROM (VALUES '+values.join(',')+') AS t('+table.columns.map(v=>'"'+v+'"').join(',')+');'
}
