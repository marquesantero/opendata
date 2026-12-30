// Only platform-owned fixtures and checks run in the worker alongside a learner's program.
import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {requireField as check} from './edition.mjs'

const materials=runInNewContext(['aulas/dados','grade/base','python/lessons'].map(readPortal).join('\n;')+
  '\n;Oficina.map(({names,files,tests,lessons},i)=>({names,files,tests,units:lessons(),question:fieldCases[1][i],answer:fieldCases[1][2+i]}))')
const traces={'02.03-2':'status','02.04-2':'scan','02.05-3':'price','02.06-2':'limit'}

export function compileProgramming(source,id,lang,fields,local){
  const {names,files,tests,units,question,answer}=materials[Number(lang==='en')]
  const {type,phase,mode,test,shared}=source
  if(type==='git'){
    const lengths={select:0,commit:5,branch:6,revert:4}
    check(Object.hasOwn(lengths,phase),'phase')
    fields(source,phase==='select'?'type phase hint':'type phase hint frames')
    const frames=source.frames??[]
    check(Array.isArray(frames)&&frames.length===lengths[phase],'frames')
    return {type,id,phase,hint:local(source.hint),assessed:true,frames:frames.map((f,i)=>{
      const more=i<frames.length-1
      fields(f,more?'message action':'message')
      return {message:local(f.message),action:more?local(f.action):null}
    })}
  }
  if(type==='batch-note'){
    fields(source,'type mode')
    check(['review','handoff'].includes(mode),'mode')
    const note={type,id,mode,draft:true,assessed:mode==='handoff'}
    if(note.assessed)Object.assign(note,{question,answer,script:names.script,resources:{
      [names.test]:tests,...Object.fromEntries([names.batch,names.corrected,names.invalid].map(k=>[k,files[k]]))}})
    return note
  }
  check(typeof test==='string'&&/^(02\.0[3-6]|P02)-[1-4]$/.test(test),'test')
  const project=test.startsWith('P02')
  const n=project?6:Number(test.slice(3,5))-1,i=Number(test.at(-1))-1
  const item=units[n][i]
  const linked=project&&i>=2
  fields(source,'type test hint '+(linked?'shared':'starter')+(Object.hasOwn(source,'solution')?' solution':''))
  if(linked)check(shared==='validator','shared')
  const b={type,id,test,kind:'python',script:names.script,hint:local(source.hint),
    assessed:!!item.check,check:item.check,files,preview:item.file??'orders.csv',
    outputs:[names.accepted,names.errors,names.ordersFile]}
  if(linked)b.shared=shared
  else b.starter=local(source.starter)
  if(source.solution)b.solution=local(source.solution)
  if(item.choices)b.choices=item.choices
  if(traces[test])b.trace=traces[test]
  return JSON.parse(JSON.stringify(b))
}

export function linkPrograms(parts){
  for(const [i,b] of parts.entries()){
    if(b.type==='file-program'&&b.shared){
      const original=parts.slice(0,i).find(p=>p.type==='file-program'&&p.test==='P02-2'&&p.id===b.shared)
      check(original,b.id+' · shared')
      b.starter=original.starter
    }
    if(b.type==='batch-note'&&b.mode==='handoff'){
      const previous=parts.slice(0,i)
      const review=previous.find(p=>p.type==='batch-note'&&p.id==='inspect'&&p.mode==='review')
      const program=previous.find(p=>p.type==='file-program'&&p.test==='P02-4'&&p.id==='handoff')
      check(review&&program&&b.id==='notes','batch handoff')
      b.starter=program.starter
      review.pair=b.id
      b.pair=review.id
    }
  }
}
