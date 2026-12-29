import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ordered,parseCodes,runCollection,reconcile} from '../../framework/components/collection-model.mjs'
import {lesson} from './build.mjs'

const blocks=id=>JSON.parse(readFileSync('courses/logic/2026.12/'+id+'/blocks.json'))
const last=b=>runCollection(b).log.at(-1)
let n=0
// Every pattern on three different codes up to length eight, plus an absent query.
function review(codes){
  n++
  const queries=[12,31,22,99,31]
  const b={mode:'compare',codes,queries}
  const {log}=runCollection(b)
  const end=log.at(-1)
  const answers=queries.map(q=>codes.indexOf(q)+1)
  assert.deepEqual(end.answers,answers)
  assert.deepEqual(log.filter(r=>r.kind==='lookup').map(r=>r.found),answers)
  assert.equal(end.reads,answers.reduce((sum,k)=>sum+(k||codes.length),0))
  assert.equal(end.lookups,queries.length)
  assert.equal(end.entries.length,new Set(codes).size)
  for(const {code,count,first} of end.entries){
    assert.equal(count,codes.filter(x=>x===code).length)
    assert.equal(first,codes.indexOf(code)+1)
  }
  const original=codes.slice()
  for(const sorted of [true,false]){
    const work=runCollection({mode:'order',codes,queries:[]},sorted)
    const seq=sorted?[...codes].sort((a,b)=>a-b):codes
    const i=seq.findIndex((c,j)=>seq.indexOf(c)<j)
    assert.deepEqual(work.items.map(item=>item.code),seq)
    assert.equal(work.log.at(-1).duplicate?.code,seq[i])
    if(i>=0)assert.equal(work.log.at(-1).duplicate.arrival,codes.indexOf(seq[i],codes.indexOf(seq[i])+1)+1)
    assert.deepEqual(work.items.sort((a,b)=>a.arrival-b.arrival),ordered(original,false))
    assert.deepEqual(codes,original)
  }
  if(codes.length<8)for(const code of [12,31,22])review([...codes,code])
}
review([])
assert.equal(n,9841)
assert.deepEqual(parseCodes(' 31, 12  91 '),[31,12,91])
assert.deepEqual(parseCodes(' '),[])
for(const text of ['09','1','123','22,,12','35,','22.40','22h','<b>','11 22 33 44 55 66 77 88 99'])assert.equal(parseCodes(text),null)
const search=blocks('06.01').shelf,tally=blocks('06.02').shelf,compare=blocks('06.03').shelf,sort=blocks('06.04').shelf
assert.deepEqual([last(search).answers[0],last(search).reads],[0,6])
assert.equal(last(tally).entries.length,4)
assert.equal(tally.codes.length-last(tally).entries.length,3)
assert.deepEqual(last(compare).answers,[1,2,0])
assert.deepEqual([last(compare).reads,last(compare).lookups],[9,3])
assert.equal(last({...compare,queries:[99,99,99,99]}).reads-compare.codes.length,18)
assert.equal(last(sort).duplicate.code,42)
assert.equal(runCollection(sort,true).log.at(-1).duplicate.code,17)
const {audit,transfer}=blocks('P06')
for(const [i,key] of ['arrivals','other'].entries()){
  const result=reconcile(audit.roster,audit[key])
  assert.equal(result.firstRepeat,[35,12][i])
  assert.deepEqual(result.missing,[67])
  assert.deepEqual(['accept','repeat','outside'].map(k=>result.kinds.filter(x=>x===k).length),[4,2,1])
  assert.deepEqual(reconcile(transfer.roster,transfer[key]).accepted.slice(0,2),[[58,31],[46,58]][i])
}
assert.deepEqual(reconcile([10],[11,11,10,10]).kinds,['outside','outside','accept','repeat'])
for(const patch of [{mode:'x'},{codes:['10']},{queries:[10,11]},{codes:Array(9).fill(11)},{queries:[]}]){
  assert.throws(()=>lesson(':::test',{test:{...search,...patch}},'pt'))
}
for(const patch of [{other:[]},{roster:[13,13]},{other:audit.arrivals},{arrivals:[1,2]},{mode:'x'}]){
  assert.throws(()=>lesson(':::test',{test:{...audit,...patch}},'en'))
}
console.log('Collections ·',n,'sequences, stable ordering, reads, first hits, missing and repeated codes, desk variants and invalid input OK')
