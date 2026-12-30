// Only platform fixtures define the model, scenarios and grading targets.
import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {requireField as check} from './edition.mjs'

const model=runInNewContext(['aulas/dados','grade/base','model/lessons','assets/model'].map(readPortal).join('\n;')+`
;({units:[0,1].map(ModelLessons.make),review:fieldCases[3],art:modelArt,
  labs:[0,1].map(i=>[ModelLessons.coreFor(i),ModelLessons.versions,ModelLessons.regionsFor(i)(),ModelLessons.components].join('\\n'))})`)
export const modelAssets={art:model.art.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),labs:model.labs}

export function compileModel(source,id,lang,fields,local){
  const en=Number(lang==='en')
  const {type,mode,test}=source
  if(type==='model-note'){
    fields(source,'type mode')
    check(['keys','contract','release','handoff'].includes(mode),'mode')
    const b={type,id,mode,draft:true,assessed:mode==='handoff'}
    if(b.assessed)b.answer=model.review[2+en]
    return b
  }
  check(typeof test==='string'&&/^(04\.0[1-6]|P04)-[1-4]$/.test(test),'test')
  const project=test.startsWith('P')
  const item=model.units[en][project?6:Number(test[4])-1][Number(test.at(-1))-1]
  const authored=['answer','moreSQL','moreLabel'].filter(k=>item[k])
  fields(source,['type','test','hint','starter',...authored,...(item.variants?['variants']:[])].join(' '))
  const b={type,id,test,kind:'sql',assessed:!project,label:item.label,hint:local(source.hint),starter:local(source.starter)}
  for(const key of authored)b[key]=local(source[key])
  for(const key of ['expected','baseline','panel','extra','moreExpected']){
    if(Object.hasOwn(item,key))b[key]=item[key]
  }
  if(item.variants){
    check(Array.isArray(source.variants)&&source.variants.length===item.variants.length,'variants')
    b.variants=source.variants.map((variant,i)=>{
      fields(variant,i?'name starter':'name')
      const {expected,extra}=item.variants[i]
      return {name:local(variant.name),starter:i?local(variant.starter):b.starter,expected,extra:extra||b.extra}
    })
  }
  return structuredClone(b)
}

export function linkModels(parts){
  const project=parts.filter(b=>b.type==='model'&&b.test.startsWith('P04-'))
  const submission=parts.find(b=>b.type==='model-note'&&b.assessed)
  if(!submission&&!project.length)return
  check(submission&&project.length===4&&parts.at(-1)===submission,'P04 · delivery')
  for(const mode of ['keys','contract']){
    const input=parts.find(b=>b.type==='model-note'&&b.mode===mode)
    check(input&&parts.indexOf(input)<parts.indexOf(project[1]),'P04 · '+mode)
    // The same activity ids hold the metric definitions in 04.01 and P04.
    input.seedUnit='04.01'
    submission[mode]=input.id
  }
  submission.extra=project[0].extra
  submission.queries=project.map((b,i)=>{
    const heading=parts.slice(0,parts.indexOf(b)).findLast(item=>item.type==='heading')
    check(heading&&b.test==='P04-'+(i+1)&&b.extra===submission.extra,'P04 · '+b.id)
    const {id,starter,label,expected}=b
    return {id,starter,label,expected,title:heading.body}
  })
}
