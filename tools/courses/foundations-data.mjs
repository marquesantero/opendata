import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {readFileSync} from 'node:fs'
import {requireField as check} from './edition.mjs'

// The exercise and the downloadable worksheet use the same fixed, synthetic CSV.
const [header,...lines]=readFileSync(new URL('../../docs/caso/orders.csv',import.meta.url),'utf8').trim().split(/\r?\n/)
const orders=lines.map(line=>{
  const cells=line.split(',')
  const row=Object.fromEntries(header.split(',').map((key,i)=>[key,cells[i]]))
  return {id:row.order_id,canceled:row.canceled==='1',due:row.due_on,delivered:row.delivered_on}
})
check(orders.length===8&&orders.every((o,i)=>o.id===String(1001+i)&&o.due&&o.delivered!==undefined),'Farol orders')
const modes={
  reveal:'labels comments',classify:'',sample:'labels intro',rates:'labels comments',
  audit:'',before:'',after:'intro',report:'example brief feedback reminder review'
}
const positive=n=>Number.isSafeInteger(n)&&n>0&&n<=100000
export function compileData(source,id,local,fields){
  const {type,mode}=source
  const b={...source,id,title:local(source.title)}
  const strings=(a,n)=>{
    check(Array.isArray(a)&&a.length===n,'options')
    return a.map(local)
  }
  if(type==='orders'){
    check(Object.hasOwn(modes,mode),'mode')
    fields(source,('type title mode '+modes[mode]).trim())
    for(const k of modes[mode].split(' ').filter(Boolean)){
      b[k]=['labels','comments'].includes(k)?strings(b[k],{reveal:2,sample:4,rates:3}[mode]):local(b[k])
    }
    b.rows=orders
    b.assessed=['classify','report'].includes(mode)
    b.draft=['classify','audit','before','after','report'].includes(mode)
  }else if(type==='ratio'){
    fields(source,'type title total initial options')
    check(positive(b.total)&&Array.isArray(b.options)&&b.options.length>=2&&b.options.length<=12,'total / options')
    check(Number.isInteger(b.initial)&&b.initial>=0&&b.initial<b.options.length,'initial')
    b.options=b.options.map(o=>{
      fields(o,b.options[0].feedback?'label count feedback':'label count')
      check(Number.isInteger(o.count)&&o.count>=0&&o.count<=b.total,'count')
      return {label:local(o.label),count:o.count,feedback:o.feedback?local(o.feedback):''}
    })
  }else{
    check(['sort','mean','p90'].includes(mode),'mode')
    fields(source,'type title mode values '+(mode==='mean'?'limit step':'extra labels comments'))
    const valid=a=>Array.isArray(a)&&a.length<=30&&a.every(positive)
    check(valid(b.values)&&b.values.length>=3,'values')
    if(mode==='mean'){
      const last=b.values.at(-1)
      check(b.values.length%2===1&&b.values.every((v,i)=>!i||v>=b.values[i-1]),'sorted values')
      check(positive(b.limit)&&positive(b.step)&&last<b.limit&&(b.limit-last)%b.step===0,'limit / step')
    }else{
      check(valid(b.extra)&&(mode==='sort'?b.extra.length===0&&b.values.length%2===1:b.extra.length>0),'extra')
      for(const k of ['labels','comments'])b[k]=strings(b[k],2)
    }
  }
  return b
}

// Retain the reviewed sample generator at build time. Ship only data to the lesson.
export function reviewSamples(id,language){
  const lang=Number(language==='en')
  const cases=runInNewContext(readPortal('locale')+'\n;'+readPortal('grade/cases')+'\n;ReviewCases',{lang,t:(a,b)=>lang?b:a})
  const samples=Array.from({length:cases.count},(_,i)=>cases.scenario(id,i))
  const headers=samples[0].columns.map(cases.heading)
  return {samples,headers}
}
