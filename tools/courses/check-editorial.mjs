// Review the compiled lessons in reading order, without publishing or fetching data.
import assert from 'node:assert/strict'
import {build} from './build.mjs'

const clean=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim().toLowerCase()
const same=(a,b)=>clean(a)===clean(b)

function inspect(parts){
  const text=new Set(parts.filter(b=>b.type==='text').map(b=>clean(b.body)))
  const choices=parts.filter(b=>b.type==='choice')
  const issues=[]
  for(const c of choices){
    for(const [i,o] of c.options.entries()){
      if(text.has(clean(o.feedback)))issues.push(c.id+' · alternativa '+(i+1)+' repete um parágrafo')
    }
  }
  for(const p of parts.filter(b=>b.type==='python'&&b.scenarios)){
    if(choices.some(c=>same(c.title,p.question)))issues.push(p.id+' · pergunta do editor repete a escolha')
    if(choices.some(c=>same(c.options[c.correct].feedback,p.feedback)))issues.push(p.id+' · acerto do editor repete a escolha')
    const seen=new Set([clean(p.hint)])
    for(const [i,s] of p.scenarios.entries()){
      const hint=clean(s.hint)
      if(seen.has(hint))issues.push(p.id+' · caso '+(i+1)+' repete uma pista')
      seen.add(hint)
    }
  }
  return issues
}

// Repeated feedback is a review lead. Two exercises may legitimately share it.
function repeatedFeedback(units){
  const locations=new Map()
  for(const [id,parts] of Object.entries(units)){
    for(const p of parts){
      if(typeof p.feedback!=='string'||!p.feedback.trim())continue
      const key=clean(p.feedback)
      if(!locations.has(key))locations.set(key,[])
      locations.get(key).push(id+'/'+p.id)
    }
  }
  return [...locations.values()].filter(group=>group.length>1)
}

// Only flag long, strictly alternating runs of binary answers. Positions alone
// say nothing about the quality of the alternatives in a short sequence.
function alternating(items){
  let longest=0,run=0,previous
  for(const c of items){
    run=c.options.length!==2?0:run&&previous!==c.correct?run+1:1
    previous=c.correct
    longest=Math.max(longest,run)
  }
  return longest
}

const quiz={id:'q',type:'choice',title:'Q',correct:0,options:[{feedback:'Yes'},{feedback:' Try   again '}]}
const sample={id:'p',type:'python',hint:'Check',question:'Q',feedback:'Yes',scenarios:[{hint:'Check'},{hint:'A'},{hint:'a'}]}
assert.equal(inspect([{type:'text',body:'Try again'},quiz,sample]).length,5)
assert.deepEqual(inspect([quiz,{...sample,question:'Why?',feedback:'Done',scenarios:[{hint:'B'},{hint:'C'}]}]),[])
assert.deepEqual(repeatedFeedback({a:[quiz,sample],b:[{...sample,feedback:' YES  '}],c:[{...sample,feedback:'Another result'}]}),[['a/p','b/p']])
assert.deepEqual(repeatedFeedback({a:[{type:'logic',id:'boat',feedback:'Next'}],b:[{type:'lab',id:'warm',feedback:' next '}]}),[['a/boat','b/warm']])
const binary=Array.from({length:14},(_,i)=>({...quiz,correct:i%2}))
assert.equal(alternating(binary),14)
assert.equal(alternating([...binary.slice(0,7),{options:[1,2,3],correct:1},...binary.slice(7)]),7)

const failures=[]
for(const [key,course] of build()){
  for(const lang of ['pt','en']){
    const {index,units}=course[lang]
    const parts=index.units.flatMap(({id})=>units[id])
    const choices=parts.filter(b=>b.type==='choice')
    const binaryCount=choices.filter(b=>b.options.length===2).length
    const workshops=index.units.filter(({id})=>units[id].some(b=>b.type==='workshop')).length
    const scenarios=parts.filter(b=>b.type==='python'&&b.scenarios).flatMap(b=>b.scenarios).length
    const run=alternating(choices)
    console.log(key,lang,'· unidades',index.units.length,'· oficinas adaptadas',workshops,
      '· escolhas',choices.length,'· binárias',binaryCount,'· alternância máxima',run,'· casos com pista',scenarios)
    for(const group of repeatedFeedback(units)){
      console.warn(key+'/'+lang+' · confira a mesma mensagem de acerto em '+group.join(', '))
    }
    if(run>=12)failures.push(key+'/'+lang+' · '+run+' respostas binárias alternadas em sequência')
    for(const {id} of index.units){
      for(const issue of inspect(units[id]))failures.push([key,id,lang].join('/')+' · '+issue)
    }
  }
}
assert.equal(failures.length,0,failures.join('\n'))
