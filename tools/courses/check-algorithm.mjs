import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execute,check,maxSteps,validProgram} from '../../framework/components/algorithm-model.mjs'
import {lesson} from './build.mjs'

const activity=id=>JSON.parse(readFileSync('courses/logic/2026.12/'+id+'/blocks.json')).lockers
const inspect=activity('05.01'),first=activity('05.02'),count=activity('05.03'),group=activity('05.04'),project=activity('P05')
const run=b=>execute(b.program,b.row,b.need)
assert.equal(run(inspect).at(-1).kind,'bounds')
assert.equal(run(first).at(-1).kind,'cycle')
assert.equal(run(first).at(-1).value,2)
assert.equal(run(count).at(-1).kind,'limit')
assert.equal(run(count).length,maxSteps+2)
assert.equal(run(group).at(-1).value,2)
assert.equal(run(project).at(-1).kind,'missing')
for(const b of [inspect,first,count,group,project])assert(check(b.program,b.task).last)
inspect.program[0][2]='one'
first.program[1][2][1][2]='next'
count.program[2][2].push(['set','pos','next'])
group.program[2][2][0][3][0][2]='zero'
project.program=structuredClone(group.program)
const [condition]=project.program[2][2]
condition[1]='taken'
;[condition[2],condition[3]]=[condition[3],condition[2]]
let verified=0
for(const b of [inspect,first,count,group,project]){
  const result=check(b.program,b.task)
  assert.deepEqual(result,{tested:b.task==='group'?2040:510})
  verified+=result.tested
}
assert.equal(run(project).at(-1).value,3)
const final=program=>execute(program,'..',1).at(-1)
assert.equal(final([['return','start']]).kind,'unset')
assert.equal(final([['set','pos','one'],['return','start']]).value,'run')
assert.equal(final([['while','free',[]]]).kind,'unset')
assert.equal(final([['set','pos','one'],['while','free',[]]]).kind,'cycle')
assert.equal(final([['return','zero'],['return','run']]).value,0)
assert.equal(final([['set','pos','one'],['set','pos','next'],['set','pos','next'],['if','free',[],[]]]).kind,'bounds')
assert.equal(final(Array.from({length:24},()=>['set','pos','one'])).kind,'missing')
for(const program of [true,{},[null],[['call','window']],[['if','free',[]]],[['return','unknown']],
  [['set','unknown','zero']],Array(25).fill(['return','one']),
  [['while','inside',[['while','free',[['while','free',[['while','free',[]]]]]]]]]]){
  assert(!validProgram(program))
  assert.throws(()=>execute(program,'.',1))
}
for(const bad of [{program:null},{task:'test'},{row:''},{row:'... ...'},{row:'.........'},{need:0},{need:5}]){
  assert.throws(()=>lesson(':::editor',{editor:{...project,...bad}},'pt'))
}
console.log('Algorithm ·',verified,'cases, alternative solution, bounds, cycles, step limit, early return and invalid inputs OK')
