import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// The previous compact format orders bits by syllabus slot, not display order.
function legacy(){
  const source=['edition','notebook'].map(name=>readFileSync(new URL('../../docs/grade/'+name+'.js',import.meta.url),'utf8'))
  return runInNewContext(source.join('\n;')+`
    ;({ids:Edition.slots.flat(),optional:Edition.extensions,reviews:Object.keys(Notebook.blankDetails().due),
       criteria:Object.fromEntries(Edition.slots.flat().map(id=>[id,Notebook.criteria(id).map(String)]))})
  `)
}
const old=legacy()
const equivalents={
  '01.01':['checkout','equal','bookings','revenue'],
  '02.01':['python-1','python-2','python-3','python-4'],
  '03.01':['sql-1','sql-2','sql-3','sql-4']
}
export function tracking(index,units){
  const compatible=index.id==='data-engineering'&&index.edition==='2026.12'
  const rules={}
  if(compatible){
    for(const id of old.ids){
      const checks=equivalents[id]??old.criteria[id]
      rules[id]={checks,required:checks,drafts:{},optional:old.optional.includes(id)}
    }
  }
  for(const unit of index.units){
    const id=unit.id
    const parts=units[id]
    const key=id==='X01'?'extra-reconciliation':id
    unit.progressKey=key
    if(unit.workshop){
      const checks=parts[0].checks
      const required=checks.length?checks:['reflection']
      const steps=['step-1','step-2','step-3','step-4']
      rules[key]={checks:required,required,steps,drafts:Object.fromEntries(steps.map(k=>[k,'code'])),optional:unit.optional}
      continue
    }
    const checks=parts.filter(b=>b.assessed||['choice','number','order','sql','python','compare'].includes(b.type)).map(b=>b.id)
    const required=compatible&&equivalents[id]&&equivalents[id].every(x=>checks.includes(x))?equivalents[id]:checks
    const drafts={}
    for(const part of parts){
      if(part.kind||['python','sql','logic','algorithm','collection','desk'].includes(part.type))drafts[part.id]='code'
      if(part.preset==='handoff')drafts[part.id]='notes'
    }
    rules[key]={checks,required,drafts,optional:!!rules[key]?.optional,practice:key!==id,
      manual:parts.some(b=>b.preset==='handoff')}
  }
  return {rules,legacy:compatible?{ids:old.ids,reviews:old.reviews,criteria:old.criteria}:null}
}
