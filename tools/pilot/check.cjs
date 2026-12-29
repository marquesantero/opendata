// The fixtures below never leave memory and are not observations.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {runInNewContext}=require('node:vm')
const {join}=require('node:path')
const {keys,validate,report}=runInNewContext(readFileSync(join(__dirname,'records.js'),'utf8')+'\n;Records')
const config={revision:'f'.repeat(40),edition:'demo'}
function sample(n){
 const r={...config,format:'od-pilot-1',mode:'practice',token:String(n).padStart(24,'0'),
  consent:true,profile:'sql',language:'pt',delay:'three'}
 r.stages=Array.from('ABC',(step,i)=>({
  ...Object.fromEntries(keys(r.profile,i).map(k=>[k,'na'])),
  step,state:'correct',attempts:1,work:n*10,wait:n,block:'find',help:'none',result:'shown',decision:'shown'
 }))
 return r
}
const data=[1,2,3,4,5,6].map(sample)
const bad=[
 r=>r.name='unexpected',r=>r.consent=false,r=>r.revision='x',r=>r.edition='stale',
 r=>r.stages[0].result='partial',r=>r.stages[1].attempts=0,r=>r.stages[1].work=-1,
 r=>r.stages[0].help='free text',r=>r.stages[1].code='print(1)',r=>r.stages[2].step='A',
 r=>r.delay='pending',r=>r.profile='unknown',r=>r.stages[0].wait=Infinity,
 r=>r.stages[1].state='technical',r=>r.token='name@example.org'
]
for(const alter of bad){
 const r=sample(1)
 alter(r)
 assert.throws(()=>validate(r,config))
}
assert.throws(()=>report(data.slice(0,2),config),/três/)
assert.throws(()=>report([data[0],data[1],data[0]],config),/duas fichas/)
assert.throws(()=>report([...data,{...sample(7),mode:'observed'}],config),/Separe/)
data[0].delay='pending'
data[0].stages.pop()
data[1].delay='other'
Object.assign(data[2].stages[2],{state:'technical',result:'na',block:'connection'})
data[3].stages[2].help='site'
Object.assign(data[4].stages[1],{state:'skipped',work:0,wait:0,attempts:0,result:'na',decision:'na',block:'none'})
const text=report(data,config)
assert.match(text,/Sem ficha de retorno · 1 · outro intervalo · 1/)
assert.match(text,/Acerto sem ajuda em B e C · 1 de 2 pares/)
assert.match(text,/trabalho 10–60 s · espera 1–6 s/)
assert.match(text,/Revisar nesta atividade/)
assert.doesNotMatch(text.split('## Retorno em três dias')[1],/trabalho/)
for(const r of data)assert.ok(!text.includes(r.token))
console.log('Pilot · consent, closed fields, duplicate sessions, timing, help, missing and late returns, technical failures OK')
