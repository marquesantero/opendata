import assert from 'node:assert/strict'
import {review,header,stages} from './pilot-week.mjs'
const today='2027-01-04'
const rows=stages.map((stage,i)=>[new Date(Date.UTC(2026,11,29+i)).toISOString().slice(0,10),stage,2,
 '2027-01-31',...Array(6).fill('ok'),...Array(10).fill(1)])
const run=(data=rows,day=today,keys=header)=>review([keys,...data].join('\r\n')+'\r\n',day)
const change=(key,v,i=3)=>rows.map((row,j)=>j===i?row.with(header.split(',').indexOf(key),v):row)
assert.equal(run().decision,'human-review')
assert.equal(run(rows.slice(0,6)).decision,'incomplete')
for(const [value,mode] of [[49.99,'normal'],[50,'reduced'],[70,'manual'],[85,'off'],[120,'off']]){
 const r=run(change('sql_ops',value))
 assert.deepEqual([r.mode,r.peakDay,r.resource],[mode,4,'sql_ops'])
 assert.equal(r.decision,mode==='normal'?'human-review':mode==='off'?'stop':'hold')
}
for(const key of header.split(','))assert.equal(run(change(key,'')).decision,'stop',key)
for(const [key,v] of [['accounts',6],['accounts',1],['date','2026-12-32'],['stage','entry'],['spark','fail'],
 ['locked','no'],['fs_reads','NaN'],['pages',-1],['auth','learner@example.invalid'],['sql_until','2027-01-18']]){
 const result=run(change(key,v))
 assert.equal(result.decision,'stop')
 assert.ok(!JSON.stringify(result).includes('@'))
}
for(const data of [[],rows.slice(1),[...rows,rows[6]],rows.toReversed(),rows.map(row=>row.with(3,today))])
 assert.equal(run(data).decision,'stop')
assert.equal(run(rows,'2027-01-03').decision,'stop')
assert.equal(run(rows,today,header+',uid').decision,'stop')
console.log('V11 offline · 7 stages, expiry, missing evidence, isolation, quota boundaries and year rollover OK')
