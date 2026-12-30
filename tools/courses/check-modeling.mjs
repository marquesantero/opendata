import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {build,lesson} from './build.mjs'
import {attempt} from '../../framework/progress.mjs'
import {modelAssets} from './modeling.mjs'

const course=build().get('data-engineering/2026.12')
const ref=runInNewContext(readPortal('model/lessons')+'\n;ModelLessons')
const clean=s=>s.replace(/<\/?code>/g,'`').replace(/<\/?b>/g,'**')
  .replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&')
const ids=['04.01','04.02','04.03','04.04','04.05','04.06','P04']
for(const [i,lang] of ['pt','en'].entries()){
  const {units,raw,index}=course[lang],original=ref.make(i)
  assert.equal(modelAssets.labs[i],[ref.coreFor(i),ref.versions,ref.regionsFor(i)(),ref.components].join('\n'))
  for(const [j,id] of ids.entries()){
    const parts=units[id],blocks=parts.filter(p=>p.type==='model')
    assert(!index.units.find(u=>u.id===id).workshop)
    assert.equal(blocks.length,4)
    for(const [k,b] of blocks.entries()){
      const item=original[j][k],n=parts.indexOf(b),offset=item.panel==='contract'?1:0
      assert.equal(b.test,id+'-'+(k+1))
      assert.equal(parts[n-2-offset].body,item.title)
      assert.equal(parts[n-1-offset].body,clean(item.task))
      if(offset)assert.equal(parts[n-1].mode,'keys')
      assert.equal(parts[n+1].body,clean(item.why))
      assert.equal(b.starter,item.sql)
      assert.equal(b.hint,clean(item.tip))
      assert.equal(b.assessed,id!=='P04')
      for(const field of ['label','answer','extra','baseline','expected','panel','moreLabel','moreSQL','moreExpected']){
        assert.deepEqual(b[field],structuredClone(item[field]),b.test+' '+field)
      }
      assert.deepEqual(b.variants,structuredClone(item.variants?.map(v=>({
        name:v.name,starter:v.sql,expected:v.expected,extra:v.extra||item.extra
      }))))
      if(item.memo)assert.equal(parts[n+2].mode,item.memo.slice(6))
    }
    assert.deepEqual(index.tracking.rules[id].required,id==='P04'?['delivery']:blocks.map(b=>b.id))
  }
  const project=units.P04.at(-1)
  assert.equal(project.queries.length,4)
  assert.equal(project.title,index.units.find(u=>u.id==='P04').title)
  const {review}=units.P04.find(p=>p.test==='P04-1')
  assert.equal(review.samples.length,12)
  assert(review.samples.every(s=>s.link==='04.01'))
  const study={units:{}}
  const mark=(activity,draft,passed=true)=>attempt(index,study,{unit:'P04',activity,lang,draft,passed})
  for(const q of project.queries)mark(q.id,q.starter)
  mark('delivery','note',false)
  assert.equal(study.units.P04.level,2)
  mark('delivery','note')
  assert.equal(study.units.P04.level,3)
  assert.deepEqual(study.units.P04.passed,['delivery'])
  for(const [id,key,bad] of [
    ['04.01','metrics',{test:'04.01-0'}],['04.02','pairs',{extra:'SELECT 0'}],
    ['04.04','intervals',{variants:[]}],['04.03','arrival',{starter:{pt:'',en:''}}],
    ['P04','keys',{mode:'unknown'}],['P04','facts',{}],['P04','delivery',{}]
  ])assert.throws(()=>lesson(':::bad',{bad:{...raw.get(id)[key],...bad}},lang))
}
console.log('Modeling · PT/EN · 28 steps, model setup, alternate scenarios, P04 delivery, drafts and invalid inputs OK')
