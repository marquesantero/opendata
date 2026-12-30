// Executar com node tools/conferir_aulas.cjs. Sem rede nem dependências externas.
const {runInNewContext}=require('node:vm')
const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync(__dirname+'/../docs/'+name,'utf8')
const format=runInNewContext(read('locale.js')+'\n;CaseFormat')
assert.equal(format.money(1234.5,0,2),'R$ 1.234,50')
assert.equal(format.money(-1234.5,1,2),'-$1,234.50')
assert.equal(format.date('2026-02-03',0),'03/02/2026')
assert.equal(format.date('2026-02-03',1),'Feb 3, 2026')
assert.equal(format.date('2026-01-30',1,true),'Jan 30')
assert.equal(format.date('2024-02-29',0,true),'29/02')
assert.equal(format.date('2026-02-30',1),'2026-02-30')
assert.equal(format.date(null,0),'—')
const {build}=require('./courses/build.mjs')
const course=build().get('data-engineering/2026.12')
for(const lang of ['pt','en']){
 const {index,units}=course[lang]
 const first=index.units.filter(u=>u.area===1&&u.id!=='X01')
 assert.equal(first.length,7)
 for(const {id} of first){
  const blocks=units[id]
  assert.equal(blocks.filter(b=>b.type==='heading').length,id==='01.01'?5:4,id)
  assert(!/undefined|NaN/.test(JSON.stringify(blocks)))
  assert(index.tracking.rules[id].required.length>0)
 }
 const questions=units['01.01'].filter(b=>b.type==='choice').slice(0,4)
 assert.deepEqual(questions.map(b=>b.correct),[0,1,1,1])
 for(const q of questions)assert(q.options.every(x=>x.feedback.trim()))
 console.log(lang,'· Farol, initial checks, feedback and locale OK')
}
