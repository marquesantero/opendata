import {probes} from '../../framework/components/probes.mjs'
// Course data describes inputs and outputs. Only the framework builds the tracing script.
import {requireField as check} from './edition.mjs'
const identifier=/^[a-z][a-z0-9_]{0,35}$/
const reserved=new Set('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '))
function value(x,depth=0){
  if(Array.isArray(x))return depth<2&&x.length<=20&&x.every(v=>value(v,depth+1))
  return x===null||typeof x==='boolean'||typeof x==='string'&&x.length<=60||Number.isFinite(x)&&Math.abs(x)<1e9
}
export function compileProgram(b,lang,local){
  const {inputs,scenarios,starter}=b
  if(Object.hasOwn(b,'preserve'))check(b.preserve===true,'preserve')
  if(Object.hasOwn(b,'probe'))check(typeof b.probe==='string'&&Object.hasOwn(probes,b.probe)&&b.id===b.probe,'probe')
  check(Object.keys(inputs).sort().join()==='en,pt'&&Object.keys(starter).sort().join()==='en,pt','inputs / starter')
  for(const l of ['pt','en']){
    const names=inputs[l]
    check(Array.isArray(names)&&names.length<=6&&names.every(n=>typeof n==='string'&&identifier.test(n)&&!reserved.has(n))&&new Set(names).size===names.length,'inputs.'+l)
    check(typeof starter[l]==='string'&&starter[l].length<12000,'starter.'+l)
  }
  check(inputs.en.length===inputs.pt.length&&!!starter.en.trim()===!!starter.pt.trim(),'PT/EN')
  b.inputs=inputs[lang]
  b.starter=starter[lang]
  for(const k of ['prompt','question','analogy'])b[k]=local(b[k])
  check(Array.isArray(scenarios)&&scenarios.length>=2&&scenarios.length<=8,'scenarios')
  b.scenarios=scenarios.map((s,i)=>{
    check(s?.constructor===Object&&Object.keys(s).sort().join()==='expected,hint,label,values','scenario '+i)
    check(Array.isArray(s.values)&&s.values.length===b.inputs.length&&s.values.every(x=>value(x)),'inputs '+i)
    return {values:s.values,expected:local(s.expected),label:local(s.label),hint:local(s.hint)}
  })
  check(new Set(scenarios.map(s=>JSON.stringify(s.values))).size===scenarios.length,'duplicate input')
  check(new Set(b.scenarios.map(s=>s.expected.trim())).size>=2,'constant answer')
  return b
}
