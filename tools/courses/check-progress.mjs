import assert from 'node:assert/strict'
import {build} from './build.mjs'
import {tracking} from './tracking.mjs'
import {attempt,decode,openBook,totals} from '../../framework/progress.mjs'

const {index,units}=build().get('data-engineering/2026.12').pt
const rows=new Map()
let fail=false
async function storage(key,fn){
  const k=JSON.stringify(key)
  if(fn){
    const record=fn(structuredClone(rows.get(k)))
    if(fail)throw Error('quota')
    rows.set(k,structuredClone(record))
  }
  return structuredClone(rows.get(k))
}
const book=(user='alice',edition=index)=>openBook(user,edition,()=>{},storage)
const variant=values=>{
  const other=structuredClone({...index,...values})
  other.tracking=tracking(other,units)
  return other
}
const later=variant({edition:'2027.01'}),different=variant({id:'analytics'})
const a=await book(),second=await book('bob'),b=await book('alice',later),c=await book('alice',different)
const stale=await book()
const event=(activity,passed=true)=>({unit:'01.01',activity,passed,lang:'pt'})
for(const k of ['checkout','equal','bookings','revenue'])a.record(event(k))
await a.flush()
assert.deepEqual(totals(index,a.snapshot()),{lessons:[1,66],projects:[0,12],optional:[0,8]})
const date=a.snapshot().units['01.01'].completedAt
assert.ok(date)
a.record(event('checkout',false))
a.review('01.01',12345)
for(const lang of ['pt','en'])a.record({unit:'02.01',activity:'python-1',draft:'example '+lang,lang})
await a.flush()
assert.equal(a.snapshot().units['01.01'].completedAt,date)
assert.deepEqual(a.snapshot().units['02.01'].drafts['python-1'],{pt:'example pt',en:'example en'})
assert.equal(a.snapshot().units['01.01'].reviewAt,12345)
for(const x of [second,b,c]){
  assert.equal(x.snapshot().last,null)
  x.record(event('equal'))
  await x.flush()
}
assert.equal(rows.size,4)
stale.record(event('checkout'))
await stale.flush()
assert.equal(stale.status(),'conflict')
await stale.reload()
assert.deepEqual(stale.snapshot(),a.snapshot())
const backup=a.backup()
assert.equal(JSON.stringify(backup).includes('alice'),false)
for(const x of [later,different])assert.throws(()=>decode(x,backup),/edition/)
for(const mutate of [
  v=>v.study.units['01.01'].passed.push('missing'),
  v=>v.study.units['02.01'].drafts['python-1'].en=123,
  v=>v.study.units['01.01'].reviewAt=-1,
  v=>v.study.units['missing']={},
  v=>v.study.last.activity='constructor',
  v=>v.study.units['02.01'].drafts['python-1'].pt='x'.repeat(120001),
  v=>v.study.units['01.01'].passed.push('checkout'),
  v=>v.version=2
]){
  const invalid=structuredClone(backup)
  mutate(invalid)
  assert.throws(()=>a.restore(invalid))
  assert.deepEqual((await book()).backup(),backup)
}
fail=true
await assert.rejects(a.erase(),/storage/)
assert.deepEqual(a.backup(),backup)
await assert.rejects(a.restore(second.backup()),/storage/)
assert.deepEqual((await book()).backup(),backup)
a.record(event('equal'))
await a.flush()
assert.equal(a.status(),'storage')
assert.deepEqual((await book()).backup(),backup)
fail=false
await a.flush()
assert.equal(a.status(),'saved')
await a.erase()
stale.record(event('equal'))
await stale.flush()
assert.equal(stale.status(),'conflict')
assert.deepEqual((await book()).snapshot().units,{})
await a.restore(backup)
assert.deepEqual((await book()).backup(),backup)
for(const x of [second,b,c])assert.deepEqual(x.snapshot().units['01.01'].passed,['equal'])
const old={format:'open-data-study',study:{version:'2026.12',units:{'01.01':2,'02.02':3,P01:3},last:'01.01',
  details:{flags:'1100'+'0'.repeat(426),due:{P03:12345,P06:0,P09:0,P12:0}}}}
for(const x of [later,different])assert.throws(()=>decode(x,old),/edition/)
const migrated=decode(index,old)
assert.equal(migrated.units.P03.reviewAt,12345)
assert.deepEqual(migrated.units['01.01'].passed,['checkout','equal'])
assert.equal(migrated.units['extra-reconciliation'],undefined)
assert.deepEqual(totals(index,migrated),{lessons:[0,66],projects:[1,12],optional:[1,8]})
for(const k of ['bookings','revenue'])attempt(index,migrated,event(k))
assert.equal(migrated.units['01.01'].level,3)
// P02 has one shared source per language, with independent checks and two notes.
const notes={units:{}}
attempt(index,notes,{unit:'P02',activity:'notes',draft:'decision',lang:'en'})
attempt(index,notes,{unit:'P02',activity:'inspect',draft:'inspection',lang:'en',passed:true})
assert.deepEqual(notes.units.P02.passed,['notes'])
assert.deepEqual(notes.last,{unit:'P02',activity:'inspect'})
const batch=structuredClone(old)
const start=index.tracking.legacy.ids.indexOf('P02')*5
batch.study.units.P02=2
batch.study.details.flags='0'.repeat(start)+'1001'+'0'.repeat(426-start)
const resumed=decode(index,batch)
assert.deepEqual(resumed.units.P02.passed,['validator','notes'])
for(const [activity,lang,draft] of [
  ['validator','pt','first'],['handoff','en','english'],['replay','pt','updated'],
  ['inspect','en','reasons'],['notes','pt','evidence']
])attempt(index,resumed,{unit:'P02',activity,lang,draft})
assert.deepEqual(resumed.units.P02.drafts,{validator:{pt:'updated',en:'english'},inspect:{en:'reasons'},notes:{pt:'evidence'}})
assert.equal(resumed.units.P02.level,2)
for(const activity of ['replay','handoff'])attempt(index,resumed,{unit:'P02',activity,passed:true})
assert.equal(resumed.units.P02.level,3)
old.study.details.flags='1111'+'0'.repeat(426)
assert.throws(()=>decode(index,old))
for(const activity of ['incident','replay','audit'])a.record({unit:'P05',activity,passed:true})
a.record({unit:'P05',activity:'handoff',draft:['one','two','three','four'],lang:'en',submit:true})
await a.flush()
assert.ok(a.snapshot().units.P05.submittedAt)
assert.equal(a.snapshot().units.P05.level,2)
console.log('Progress · scoped history, preserved credit, draft languages, reviews, legacy flags, atomic backup, storage failure, conflict and deletion OK')
