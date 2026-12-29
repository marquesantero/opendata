import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {compileCourse,lesson} from './build.mjs'
import {assignments} from '../../framework/components/program.mjs'

const path='courses/python-foundations/2026.12'
const manifest=JSON.parse(readFileSync(path+'/course.json'))
const answers=JSON.parse(readFileSync('tools/courses/foundation-solutions.json'))
const course=compileCourse(path,manifest)
assert.equal(manifest.id,'python-foundations')
assert.equal(manifest.status,'preview')
assert.throws(()=>compileCourse(path,{...manifest,chapters:manifest.chapters.slice().reverse()}),/chapters/)
assert.throws(()=>compileCourse(path,{...manifest,chapters:[manifest.chapters[0],manifest.chapters[0]]}),/order/)
assert.throws(()=>compileCourse(path,manifest,{release:true}),/sem aprovação/)
const durations=[0,0,0]
manifest.units.forEach((u,i)=>{
  durations[Number(u.id.replace('P','').slice(0,2))-1]+=u.minutes
  assert.deepEqual(u.requires,i?[manifest.units[i-1].id]:[])
})
assert.deepEqual(durations,[120,180,240])
const count=(line,capacity,skip)=>{
  let calls=0,aboard=0
  for(const [size,ticket] of line){
    calls++
    if(!ticket)continue
    if(aboard+size<=capacity)aboard+=size
    else if(!skip)break
  }
  return [calls,aboard,capacity-aboard].join(' ')
}
const ids=new Set()
let runs=0
for(const lang of ['pt','en']){
  const {index,units}=course[lang]
  assert.equal(index.units.length,13)
  assert.deepEqual(index.chapters.map(c=>index.units.filter(u=>u.chapter===c.code).length),[4,4,5])
  for(const [unit,parts] of Object.entries(units)){
    assert.equal(parts.filter(p=>p.type==='heading').length,3)
    for(const b of parts.filter(p=>p.scenarios)){
      ids.add(unit+'/'+b.id)
      assert(answers[unit+'/'+b.id][lang])
      assert.equal(index.tracking.rules[unit].drafts[b.id],'code')
      if(unit==='P03')assert.equal(b.starter,'')
      for(const [i,c] of b.scenarios.entries()){
        assert(!assignments(b,i).includes('null'))
        const [a,d,e]=c.values
        let result
        switch(b.id){
          case 'display':result=a-d;break
          case 'timing':result=a-d-e;break
          case 'syntax':case 'name':result=a+'\n'+d;break
          case 'average':result=Number.isInteger(a/d)?(a/d).toFixed(1):a/d;break
          case 'receipt':case 'sale':result=a+' '+(d===''?(lang==='pt'?'REVER':'CHECK'):Number(d)*e);break
          case 'absence':result=(a===null?'True':'False')+' '+(a===''?'True':'False');break
          case 'gate':
            if(unit==='03.01')result=(lang==='pt'?['PULAR','EMBARCAR','PARAR']:['SKIP','BOARD','STOP'])[!a?0:d<=e?1:2]
            else{
              result=0
              for(const [n,ok] of a.filter(g=>g[1])){
                if(ok&&n>d)break
                result+=n
              }
            }
            break
          case 'count':result=a.length+' '+a.reduce((s,n)=>s+n,0);break
          case 'walk':result=a.reduce((s,n)=>s+n,0);break
          case 'boarding':case 'tomorrow':result=count(d,a,b.id==='tomorrow');break
          default:assert.fail(b.id)
        }
        assert.equal(String(result),c.expected,unit+'/'+b.id+' '+c.label)
        runs++
      }
    }
  }
}
assert.deepEqual([...ids].sort(),Object.keys(answers).sort())
const {boarding,tomorrow}=JSON.parse(readFileSync(path+'/P03/blocks.json'))
const parse=b=>lesson(':::boarding\n\n:::tomorrow',{boarding:b,tomorrow},'pt')
for(const invalid of [{inputs:{pt:['capacidade','for'],en:['capacity','line']}},{starter:{pt:'x',en:''}},
  {scenarios:[boarding.scenarios[0],boarding.scenarios[0]]},{from:'tomorrow'},{scenarios:[]}]){
  assert.throws(()=>parse({...boarding,...invalid}))
}
assert.throws(()=>lesson(':::tomorrow',{tomorrow},'en'),/from/)
console.log('Foundations ·',ids.size,'programs,',runs,'expected results checked independently, PT/EN, timing, inputs and draft boundaries OK')
