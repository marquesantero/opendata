import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {lab,session,mode,tier,reserve,decode} from './continuity.mjs'
const edition=runInNewContext(readFileSync(new URL('../../docs/grade/edition.js',import.meta.url),'utf8')+'\n;Edition')
let now=0
const tick=()=>{now+=900001}
const services=lab(),config={version:1,project:'demo-opendataacademy',until:86400000,progress:'pilot',enrollment:'pilot'}
const device=(profiles=new Map())=>session({edition,services,config,profiles,now:()=>now})
for(const n of [-1,0,49.9,50,69.9,70,84.9,85,100,NaN]){
 assert.equal(tier(n),n>=0&&n<50?'normal':n>=50&&n<70?'reduced':n>=70&&n<85?'manual':'off')
}
for(const invalid of [null,{}, {...config,project:'demo-other'},{...config,until:0},{...config,version:2},{...config,until:86400001}]){
 assert.equal(mode(invalid,'progress',now),'off')
}
for(const [m,max] of [['normal',4],['pilot',4],['manual',1],['reduced',2],['off',0]]){
 let log=[]
 for(let i=0;i<max;i++)log=reserve(log,m,true,i*900000)
 assert.throws(()=>reserve(log,m,true,max*900000))
}
assert.throws(()=>reserve([],'manual',false,0))
assert.throws(()=>reserve([1],'pilot',true,800))
assert.deepEqual(reserve([1],'manual',true,86400001),[86400001])
const a=device(),b=device(),A='student-A',B='student-B'
a.login(null);assert.throws(()=>a.snapshot(),/signed-out/)
a.login(A);a.mark('01.01',3)
for(let i=0;i<1000;i++)a.mark('01.01',2)
assert.equal(a.snapshot().seq,1)
assert.equal(services.counts.writes,0)
const record=await a.sync({create:true})
assert.equal(record.areas.a01,'3000000')
assert.throws(()=>decode(edition,{...record,catalogVersion:'old'}))
b.login(A);b.mark('01.02',2)
await assert.rejects(b.sync(),/confirm-merge/)
tick()
const remote=await b.sync({manual:true})
assert.equal(remote.areas.a01,'3200000')
assert.equal(services.counts.writes,2)
assert.equal(services.counts.reads,3)
a.mark('01.03',1)
services.faults['lost-response']=true
await assert.rejects(a.sync(),/lost-response/)
assert.ok(a.snapshot().dirty)
services.faults['lost-response']=false
tick()
await a.sync()
assert.equal(services.counts.writes,3)
assert.equal(a.snapshot().dirty,false)
tick()
const point={unit:'07.03',step:2,language:'pt',scenario:'after-write'}
await a.sync({resume:point})
await assert.rejects(b.sync({resume:{...point,step:3}}),/resume-conflict/)
tick()
assert.deepEqual((await b.sync()).resume,point)
services.faults['lost-enrollment']=true
await assert.rejects(a.enrollment('enroll'),/lost-enrollment/)
services.faults['lost-enrollment']=false
const existing=await a.enrollment()
assert.equal(await a.enrollment('enroll'),existing)
await a.enrollment('withdraw',existing)
const newEnrollment=await a.enrollment('enroll')
assert.notEqual(existing,newEnrollment)
assert.equal(await a.enrollment('withdraw',existing),newEnrollment)
services.faults['read-only']=true
await assert.rejects(a.enrollment('withdraw',newEnrollment),/read-only/)
services.faults['read-only']=false
services.faults.sql=true
await assert.rejects(a.enrollment(),/sql/)
const c=device()
c.login(A)
await c.sync()
services.faults.sql=false
services.faults.progress=true
c.mark('01.04',3)
tick()
await assert.rejects(c.sync(),/progress/)
assert.equal(await c.enrollment(),newEnrollment)
services.faults.progress=false
tick()
const inFlight=c.sync()
c.mark('01.05',2)
await inFlight
assert.equal(c.snapshot().dirty,true)
tick()
const switched=c.sync()
c.login(B)
await assert.rejects(switched,/session-changed/)
assert.deepEqual(c.snapshot().units,{})
assert.equal(await c.enrollment(),null)
const saved=new Map()
const d=device(saved)
d.login(A)
await assert.rejects(d.erase(false),/reauthenticate/)
services.faults.progress=true
await assert.rejects(d.erase(true),/progress/)
assert.equal(d.snapshot().deleting,'progress')
assert.equal(await services.sql.read(A),null)
await assert.rejects(d.sync({create:true}),/deleting/)
services.faults.progress=false
services.faults.auth=true
const e=device(saved)
e.login(A)
await assert.rejects(e.erase(true),/auth/)
assert.equal(e.snapshot().deleting,'identity')
const stale=device()
stale.login(B);await stale.sync({create:true})
await services.progress.clear(B)
tick()
await assert.rejects(stale.sync({create:true}),/reset/)
const fresh=device()
fresh.login(B);await fresh.sync({create:true})
tick()
await assert.rejects(stale.sync(),/reset/)
services.faults.auth=false
await e.erase(true)
assert.throws(()=>e.snapshot(),/signed-out/)
now=config.until
await assert.rejects(fresh.sync(),/off/)
await assert.rejects(fresh.enrollment(),/off/)
console.log('Local only · quotas, two devices, retries, session changes, independent outages and deletion OK',services.counts)
