// Second calculation from the authored inputs. No course engine or browser imports.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {activities} from './logic/records.mjs'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const source=path=>read('../../courses/logic/2026.12/'+path)
const blocks=id=>JSON.parse(source(id+'/blocks.json'))
const plan=JSON.parse(source('course.json'))
plan.tasks=JSON.parse(read('logic/tasks.json'))
const digits=s=>(s.match(/\d+/g)||[]).map(Number)
const ordered=s=>digits(s).sort((a,b)=>a-b)
function compare(data,path){
  if(!data||typeof data!=='object')return
  if(typeof data.pt==='string'){
    // Word order may change. "From 1 to 3" and "to 3 from 1" are equivalent here.
    assert.deepEqual(ordered(data.pt),ordered(data.en),path)
  }
  for(const [k,v] of Object.entries(data))compare(v,path+'/'+k)
}
compare(plan,'manifest')
const tasks=activities(plan,'pt')
assert.equal(new Set(tasks.map(t=>t.id)).size,36)
for(const t of plan.tasks){
  assert.match(t.id,/^[a-z]+$/)
  assert(t.key&&t.pt&&t.en&&t.title)
  if(t.unit)assert(plan.units.some(u=>u.id===t.unit)&&[1,2,3].includes(t.step))
}
for(const u of plan.units){
  const pt=source(u.id+'/pt.md'),en=source(u.id+'/en.md')
  compare({pt,en},u.id)
  compare(blocks(u.id),u.id)
  const refs=text=>text.match(/^:::.*|^## /gm)
  assert.deepEqual(refs(pt),refs(en),u.id)
  assert.equal(refs(pt).filter(k=>k==='## ').length,3)
}
function balances(id,stop=false){
  const {capacity,groups}=blocks(id).crossing.sample
  const free=[]
  let left=capacity
  for(const [size,approved] of groups){
    const fits=size<=left
    if(approved&&fits)left-=size
    free.push(left)
    if(stop&&approved&&!fits)break
  }
  return free
}
assert.deepEqual(balances('01.01'),[4,4,1])
assert.deepEqual(balances('P01'),[5,5,3,0])
assert.deepEqual(balances('P02'),[3,3,1,0])
assert.deepEqual(balances('P03',true),[2,2,2])
assert.deepEqual(balances('P03'),[2,2,2,0])
assert.deepEqual(balances('P04'),[4,4,4,0])
assert.deepEqual(balances('P04',true),[4,4,4])
for(const id of ['P02','P03','P04'])assert.deepEqual(blocks(id).crossing.rules,[])
const {row,need,program}=blocks('P05').lockers
assert.deepEqual(program,[])
const reserve=(row,requests)=>requests.map(n=>{
  const start=row.indexOf('.'.repeat(n))
  if(start>=0)row=row.slice(0,start)+'#'.repeat(n)+row.slice(start+n)
  return start+1
})
assert.deepEqual(reserve(row,[need,2,2]),[3,7,0])
assert.deepEqual(['........','.#......','.#.#.#.#'].map(s=>reserve(s,[3])[0]),[1,3,0])
assert.deepEqual([...blocks('05.03').lockers.row].flatMap((v,i)=>v==='.'?[i+1]:[]).slice(0,2),[1,3])
const {codes}=blocks('06.03').shelf
const reads=code=>codes.includes(code)?codes.indexOf(code)+1:codes.length
assert.deepEqual([reads(42),4*reads(99),codes.length],[1,24,6])
const {audit,transfer}=blocks('P06')
for(const [name,first] of [['arrivals',35],['other',12]]){
  const log=audit[name],accepted=log.filter(n=>audit.roster.includes(n))
  const repeats=accepted.filter((n,i)=>accepted.indexOf(n)!==i)
  assert.deepEqual([new Set(accepted).size,repeats.length,repeats[0]],[4,2,first])
  assert.deepEqual(log.filter(n=>!audit.roster.includes(n)),[90])
  assert.deepEqual(audit.roster.filter(n=>!log.includes(n)),[67])
}
const queue=(roster,requests)=>[...new Set(requests.filter(n=>roster.includes(n)))]
assert.deepEqual(queue(transfer.roster,transfer.arrivals),[58,31,46])
assert.deepEqual(queue(transfer.roster,transfer.other),[46,58,31])
assert.deepEqual(queue(transfer.roster,[90,24,24]),[24])
for(const [id,before,after] of [['studio',[46,83,61,12],[12,46,83,61]],['garden',[74,52,25,18],[18,52,74,25]]]){
  const task=plan.tasks.find(t=>t.id===id)
  for(const lang of ['pt','en']){
    const numbers=digits(task[lang]),roster=numbers.slice(0,5)
    assert.deepEqual(queue(roster,numbers.slice(5)),before)
    assert.deepEqual(queue(roster,digits(task.change[lang])),after)
  }
  assert.deepEqual(digits(task.key).slice(0,8),[...before,...after])
}
console.log('Logic pilot · PT/EN block order and numbers, P01–P06, two unseen variants recalculated from inputs OK')
