import {validId,requireField as check} from './edition.mjs'

export const learningShapes={
  list:'title ordered items',snippet:'title language code',contrast:'title sides',
  variants:'title headers rows versions',table:'title headers rows',related:'title unit step',
  lens:'title headers rows',join:'title keys charges',memory:'title values additions',
  flow:'title pages',sandbox:'title language prompt versions'
}
const some=(a,max=12)=>Array.isArray(a)&&a.length>0&&a.length<=max
const unique=a=>new Set(a).size===a.length
const token=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,12}$/.test(s)
const amount=n=>Number.isSafeInteger(n)&&n>=0&&n<=999999

export function compileLearning(b,local,fields){
  switch(b.type){
    case 'list':
      check(typeof b.ordered==='boolean'&&some(b.items),'ordered / items')
      b.items=b.items.map(local)
      break
    case 'snippet':
      check(['python','sql','text'].includes(b.language),'language')
      b.code=local(b.code)
      break
    case 'contrast':
      check(some(b.sides)&&b.sides.length===2,'sides')
      b.sides=b.sides.map(s=>{
        fields(s,'label body')
        return {label:local(s.label),body:local(s.body)}
      })
      break
    case 'variants':{
      check(some(b.versions,8)&&b.versions.length>=2&&some(b.headers,8)&&b.headers.length>=2,'versions')
      const base=compileLearning({type:'table',headers:b.headers.slice(0,-1),rows:b.rows},local,fields)
      b.headers=[...base.headers,local(b.headers.at(-1))]
      check(unique(b.headers),'headers')
      b.rows=base.rows
      b.versions=b.versions.map(v=>{
        fields(v,'label values feedback')
        check(some(v.values,60)&&v.values.length===b.rows.length,'values')
        return {label:local(v.label),values:v.values.map(x=>Number.isFinite(x)||token(x)?x:local(x)),feedback:local(v.feedback)}
      })
      check(unique(b.versions.map(v=>v.label)),'version labels')
      break
    }
    case 'table':
    case 'lens':
      check(some(b.headers,8)&&some(b.rows,60),'headers / rows')
      b.headers=b.headers.map(local)
      check(unique(b.headers),'headers')
      b.rows=b.rows.map((row,i)=>{
        check(Array.isArray(row)&&row.length===b.headers.length,'rows['+i+']')
        return row.map(v=>{
          if(v===null||Number.isFinite(v)||token(v))return v
          return local(v)
        })
      })
      break
    case 'related':
      check(validId(b.unit)&&Number.isSafeInteger(b.step)&&b.step>0,'unit / step')
      break
    case 'join':
      check(some(b.keys,8)&&b.keys.every(token)&&unique(b.keys),'keys')
      check(some(b.charges)&&b.charges.every(r=>Array.isArray(r)&&r.length===2&&b.keys.includes(r[0])&&amount(r[1])),'charges')
      break
    case 'memory':
      for(const a of [b.values,b.additions])check(some(a,6)&&a.every(token),'values / additions')
      break
    case 'flow':
      check(some(b.pages,8)&&b.pages.every(amount),'pages')
      break
    case 'sandbox':
      check(['python','sql'].includes(b.language)&&some(b.versions,2)&&b.versions.length===2,'language / versions')
      b.prompt=local(b.prompt)
      b.versions=b.versions.map(local)
      check(b.versions.every(s=>s.length<=12000),'versions')
      break
  }
  return b
}

// Resolve only manifest entries from this edition after *all* steps have compiled.
export function resolveReadingLinks(index,units){
  for(const [id,parts] of Object.entries(units))for(const b of parts){
    if(b.type!=='related')continue
    const unit=index.units.find(u=>u.id===b.unit)
    const count=unit?.guided?units[b.unit].filter(p=>p.type==='heading').length:1
    check(unit&&b.step<=count,id+'/blocks.json · '+b.id+' · unit / step')
    b.path=index.id+'/'+index.edition+'/'+b.unit+(unit.guided?'/step-'+b.step:'')
  }
}
