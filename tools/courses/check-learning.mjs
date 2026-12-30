import assert from 'node:assert/strict'
import {build,lesson} from './build.mjs'
import {learningShapes,resolveReadingLinks} from './learning.mjs'
import {combine,project,references,replay} from '../../framework/components/learning-model.mjs'

const blocks=new Map()
for(const {pt} of build().values()){
  for(const [unit,raw] of pt.raw){
    for(const [id,b] of Object.entries(raw)){
      if(!Object.hasOwn(learningShapes,b.type))continue
      assert(!pt.index.tracking.rules[pt.index.units.find(u=>u.id===unit).progressKey].checks.includes(id))
      blocks.set(b.type,b)
    }
  }
}
assert.deepEqual(new Set(blocks.keys()),new Set(Object.keys(learningShapes)))
const read=sample=>lesson(':::test',{test:sample},'pt')[0]
for(const [type,b] of blocks){
  assert.equal(read(b).type,type)
  assert.throws(()=>read({...b,html:'untrusted'}),/inesperado/)
  assert.throws(()=>read({...b,title:{pt:'Exemplo'}}),/title/)
}
for(const [type,changes] of [
  ['list',{items:[]}],['contrast',{sides:[]}],['snippet',{language:'html'}],
  ['variants',{versions:[]}],['variants',{rows:[]}],
  ['table',{rows:[[1]]}],['lens',{headers:[{en:'Key',pt:'x'},{en:'Year',pt:'x'}]}],
  ['join',{charges:[['999',1]]}],['join',{keys:['1','1']}],['flow',{pages:[-1]}],
  ['memory',{additions:['']}],['sandbox',{language:'shell'}],['sandbox',{versions:[]}],
  ['related',{unit:'https://example.org'}],['related',{step:-1}]
])assert.throws(()=>read({...blocks.get(type),...changes}),/blocks.json/)
const ref=read(blocks.get('related'))
const index={id:'course',edition:'2026.12',units:[{id:ref.unit,guided:true}]}
const units={[ref.unit]:[{type:'heading'},ref]}
assert.throws(()=>resolveReadingLinks(index,units),/unit \/ step/)
units[ref.unit].push({type:'heading'})
resolveReadingLinks(index,units)
assert.equal(ref.path,'course/2026.12/04.01/step-2')
assert.throws(()=>resolveReadingLinks({...index,units:[]},units),/unit \/ step/)

const rows=[['06',0],['06',null],['05',0],['06','0']]
assert.deepEqual(project(rows,[0,0],[true,false]),[['06']])
assert.deepEqual(project(rows,[-1,1],[true,true]),[['06',null]])
assert.deepEqual(project(rows,[2,1],[true,true]),[])
const {keys,charges}=blocks.get('join')
assert.deepEqual(combine(keys,charges,true,false),[['1',80],['1',20],['2',50],['3',null]])
assert.deepEqual(combine(keys,charges,false,true),[['1',100],['2',50]])
const values=Object.freeze(['A','B'])
for(const copy of [false,true]){
  const {queue,trial}=references(values,copy,'C')
  assert.equal(queue===trial,!copy)
  assert.deepEqual(trial,['A','B','C'])
  assert.equal(queue.length,copy?2:3)
}
const advance=n=>Array(n).fill('advance')
const pages=[3,5,1]
for(const atomic of [true,false]){
  const n=pages.length*(atomic?2:3)
  for(let i=0;i<=n;i++){
    const actual=replay(pages,atomic,[...advance(i),'crash',...advance(n)])
    const duplicate=!atomic&&i%3===2
    assert.equal(actual.cursor,pages.length)
    assert.equal(actual.writes.length,3+Number(duplicate))
    assert.equal(actual.total,9+(duplicate?pages[Math.floor(i/3)]:0))
  }
}
console.log('Learning · schema, links, ungraded blocks, filters, joins, references and every crash boundary OK')
