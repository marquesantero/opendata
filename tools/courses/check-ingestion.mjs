import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {build,lesson} from './build.mjs'

const course=build().get('data-engineering/2026.12')
const source=['aulas/dados','sql/files','ingest/data','ingest/engine','ingest/lessons'].map(readPortal).join('\n;')
const clean=s=>s.replace(/<\/?code>/g,'`').replace(/<\/?b>/g,'**')
  .replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&')
const ids=['05.01','05.02','05.03','05.04','05.05','05.06']
for(const [lang,key] of ['pt','en'].entries()){
  const {units,index,raw}=course[key]
  const ref=runInNewContext(source+'\n;IngestLessons.make(lang)',{lang,TextEncoder,t:(a,b)=>lang?b:a})
  for(const [j,id] of ids.entries()){
    const parts=units[id],blocks=parts.filter(b=>b.type==='ingest')
    assert(!index.units.find(u=>u.id===id).workshop)
    assert.equal(blocks.length,4)
    for(const [k,b] of blocks.entries()){
      const row=ref[j][k],n=parts.indexOf(b)
      assert.equal(b.test,id+'-'+(k+1))
      assert.equal(parts[n-2].body,row.title)
      assert.equal(parts[n-1].body,clean(row.body))
      assert.equal(parts[n+1].body,clean(row.why))
      assert.equal(b.hint,clean(row.tip))
      assert.equal(b.kind,row.kind==='py'?'python':row.kind)
      assert.equal(b.assessed,!!row.kind)
      assert.equal(b.starter,row.code)
      assert.equal(b.solution,row.solution)
      assert.deepEqual(b.check,structuredClone(row.checks))
      for(const field of ['label','panel','expected','extra','start','limit','correction','forget']){
        assert.deepEqual(b[field],structuredClone(row[field]),b.test+' '+field)
      }
      if(row.memo)assert.equal(parts[n+2].mode,row.memo)
    }
    const graded=blocks.filter(b=>b.assessed)
    assert.equal(graded.length,[4,2,3,4,1,4][j])
    assert.deepEqual(index.tracking.rules[id].required,graded.map(b=>b.id))
  }
  const {review}=units.P05.find(b=>b.id==='incident')
  assert.equal(review.samples.length,12)
  assert(review.samples.every(s=>s.link==='05.05'))
  assert.deepEqual(index.tracking.rules.P05.required,['incident','replay','audit'])
  assert.equal(index.tracking.rules.P05.manual,true)
  assert.equal(index.tracking.rules.P05.drafts.handoff,'notes')
  for(const [id,name,bad] of [
    ['05.01','raw',{test:'05.01-5'}],['05.03','directory',{url:'other'}],
    ['05.05','queue',{check:'pass'}],['05.02','compare',{expected:[]}],
    ['05.01','trace-note',{mode:'other'}],['05.04','ties',{starter:{en:'',pt:''}}]
  ]){
    const block=raw.get(id)[name]
    assert(block,name)
    assert.throws(()=>lesson(':::bad',{bad:{...block,...bad}},key))
  }
}
console.log('Ingestion · PT/EN · 24 steps, instructions, starter code, solutions, hints, checks, P05 review and invalid inputs OK')
