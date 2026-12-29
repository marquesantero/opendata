import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {diagnose,trace,policies} from '../../framework/components/logic-model.mjs'
import {lesson} from './build.mjs'

const answers={
  space:[['fits','board']],
  tickets:[['both','board']],
  queue:[['missing','wait'],['fits','board'],['always','close']]
}
const alternative={
  space:[['large','wait'],['always','board']],
  tickets:[['missing','wait'],['fits','board']],
  queue:[['both','board'],['valid','close']]
}
let runs=0
function verify(input){
  for(const policy of policies){
    const solution=answers[policy]
    for(const rules of [solution,alternative[policy]]){
      assert.equal(diagnose(input,rules,policy),null)
      const frames=trace(input,rules)
      assert.equal(frames[0].free,input.capacity)
      assert.equal(frames.at(-1).kind,'end')
      for(const f of frames){
        const used=f.decisions.reduce((s,a,i)=>s+(a==='board'?input.groups[i][0]:0),0)
        assert.equal(f.free+used,input.capacity)
        assert(f.free>=0)
      }
      runs++
    }
  }
}
for(let capacity=1;capacity<=8;capacity++){
  const groups=Array.from({length:18},(_,i)=>[1+i%9,i<9])
  verify({capacity,groups:[]})
  for(const a of groups)for(const b of groups)verify({capacity,groups:[a,b]})
}
const example={capacity:1,groups:[[2,true],[1,true]]}
assert.equal(diagnose(example,[['always','board']],'space').actual,'overflow')
assert.equal(diagnose(example,[['small','board']],'space').i,1)
const read=path=>JSON.parse(readFileSync('courses/logic/2026.12/'+path))
let edits=0,traces=0
for(const {id} of read('course.json').units){
  for(const b of Object.values(read(id+'/blocks.json')).filter(b=>b.type==='logic')){
    for(const input of [b.sample,...b.cases])assert(!diagnose(input,answers[b.policy],b.policy))
    if(b.mode==='trace'){
      assert(!diagnose(b.sample,b.rules,b.policy),id)
      traces++
    }else{
      assert(diagnose(b.sample,b.rules,b.policy),id)
      edits++
    }
  }
}
const block=read('02.01/blocks.json').crossing
for(const bad of [{policy:'none'},{rules:[['valid','board']]},{rules:[['fits','jump']]},{mode:'text'},
  {rules:Array(7).fill(['fits','board'])},{sample:{capacity:0,groups:[]}},{cases:[]},
  {sample:{capacity:1,groups:[[0,true]]}},{sample:{capacity:2,groups:[[2,'yes']]}}]){
  assert.throws(()=>lesson(':::demo',{demo:{...block,...bad}},'pt'))
}
console.log('Logic ·',runs,'runs,',traces,'guided simulations,',edits,'editable labs, invalid author inputs OK')
