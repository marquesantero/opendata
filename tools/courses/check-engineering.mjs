import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {areas,curriculum,readPortal} from './syllabus.mjs'
import {build,lesson} from './build.mjs'

const course=build().get('data-engineering/2026.12')
const names=['Process','Ops','Quality','Security','Cloud','Arch','Product']
const groups=areas.slice(5)
const source=['locale','aulas/dados','sql/files','ingest/data','ingest/engine',
  ...groups.flatMap(({key})=>['delivery','trust','infra','product'].includes(key)
    ?[key+'/data',key+'/engine',key+'/lessons']:[key+'/engine',key+'/lessons'])]
  .map(readPortal).join('\n;')+'\n;['+names.map(n=>n+'Lessons.make(lang)').join(',')+']'
const clean=s=>s.replace(/<\/?code>/g,'`').replace(/<\/?b>/g,'**')
  .replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&')
for(const [lang,key] of ['pt','en'].entries()){
  const {units,index,raw}=course[key]
  assert.equal(index.units.length,87)
  assert(index.units.every(u=>!u.workshop))
  const reference=runInNewContext(source,{lang,t:(a,b)=>lang?b:a,TextEncoder})
  let steps=0,editors=0,memos=0
  for(const [area,group] of groups.entries()){
    for(const [n,id] of group.units.entries()){
      const parts=units[id],rows=reference[area][n]
      const {checks}=curriculum.get(id)
      const required=checks.length?Array.from(checks,i=>i==='delivery'?'step-4':'step-'+(+i+1)):['step-4']
      assert.deepEqual(index.tracking.rules[id].required,required,id)
      assert.equal(rows.length,4)
      assert.equal(parts.length,16)
      for(const [i,row] of rows.entries()){
        const [title,body,b,why]=parts.slice(i*4)
        assert.equal(title.body,row.title,id)
        assert.equal(body.body,clean(row.body),id)
        assert.equal(why.body,clean(row.why),id)
        assert.equal(b.type,'engineering')
        assert.equal(b.id,'step-'+(i+1))
        assert.equal(b.test,id+'-'+(i+1))
        assert.equal(b.hint,clean(row.tip),b.test)
        assert.equal(b.assessed,required.includes(b.id),b.test)
        assert.equal(b.kind,row.kind==='py'?'python':row.kind)
        assert.equal(b.starter,row.code)
        assert.equal(b.solution,row.solution||undefined)
        assert.deepEqual(b.check,structuredClone(row.checks))
        for(const field of ['label','panel','expected','extra','files','memo']){
          assert.deepEqual(b[field],structuredClone(row[field]),b.test+' '+field)
        }
        if(b.kind)editors++
        if(b.memo)memos++
        steps++
      }
      if(id.startsWith('P'))assert.equal(parts.find(b=>b.review).review.samples.length,12,id)
    }
  }
  assert.deepEqual([steps,editors,memos],[196,50,23])
  for(const bad of [{test:'P07-5'},{url:'other'},{panel:'other'},{assessed:false},{check:'pass'}]){
    const original=raw.get('07.01')['step-1']
    assert.throws(()=>lesson(':::bad',{bad:{...original,...bad}},key))
  }
}
console.log('Engineering 06–12 · PT/EN · 49 units, 196 steps, 50 editors, 23 notes, 7 project reviews and checks per language OK')
