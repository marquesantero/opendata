import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {readPortal} from './syllabus.mjs'
import {build,lesson} from './build.mjs'
import {attempt} from '../../framework/progress.mjs'
import {matches,csv} from '../../framework/components/query-results.mjs'

const course=build().get('data-engineering/2026.12')
const original=runInNewContext(readPortal('sql/lessons')+'\n;SqlLessons')
const clean=s=>s.replace(/<\/?code>/g,'`').replace(/<\/?b>/g,'**')
  .replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"').replaceAll('&amp;','&')
const ids=['03.02','03.03','03.04','03.05','03.06','03.07','03.08','P03']
for(const [i,lang] of ['pt','en'].entries()){
  const {units,raw,index}=course[lang],ref=original.make(i)
  for(const [j,id] of ids.entries()){
    const parts=units[id]
    assert(!index.units.find(u=>u.id===id).workshop)
    const blocks=parts.filter(p=>p.type==='query')
    assert.equal(blocks.length,4)
    for(const [k,b] of blocks.entries()){
      const item=ref[j+1][k],n=parts.indexOf(b)
      assert.equal(b.test,id+'-'+(k+1))
      assert.equal(parts[n-2].body,item.title)
      assert.equal(parts[n-1].body,clean(item.task))
      assert.equal(parts[n+1].body,clean(item.why))
      assert.equal(b.starter,item.sql)
      assert.equal(b.hint,clean(item.tip))
      for(const field of ['answer','extra','baseline','expected','visual','moreLabel','moreSQL','moreExpected','switchLabel','failure','tie','scenario']){
        assert.deepEqual(b[field],structuredClone(item[field]),b.test+' '+field)
      }
      if(item.sessions)assert.deepEqual(b.actions.map(row=>row.slice(1)),structuredClone(original.sessionActions).map(row=>row.slice(1)))
      if(item.memo)assert.equal(parts[n+2].mode,item.memo)
      if(item.scenario)assert.deepEqual(b.scenariosSQL.map(row=>row.slice(1)),structuredClone(original.scenarios).map(row=>row.slice(1)))
    }
    assert.equal(index.tracking.rules[id].required.length,id==='P03'?5:4)
  }
  const {review}=units.P03.find(p=>p.id==='sales')
  assert.equal(review.samples.length,12)
  assert(review.samples.every(s=>index.units.some(u=>u.id===s.link)))
  const state={units:{}}
  const mark=(activity,draft,passed=true)=>attempt(index,state,{unit:'P03',activity,lang,draft,passed})
  mark('sales','draft')
  mark('audit','review')
  mark('stress','revised')
  mark('cash','cash')
  assert.equal(state.units.P03.level,2)
  assert.equal(state.units.P03.drafts.sales[lang],'revised')
  mark('handoff-note','evidence',false)
  mark('strategies-note','rule')
  assert.equal(state.units.P03.level,3)
  assert.equal(state.last.activity,'strategies-note')
  for(const [id,key,bad] of [
    ['03.02','store',{test:'03.01-1'}],['03.05','ties',{expected:[]}],
    ['03.08','month',{starter:{pt:'',en:''}}],['P03','stress',{shared:'cash'}],
    ['P03','strategies-note',{mode:'typo'}]
  ])assert.throws(()=>lesson(':::bad',{bad:{...raw.get(id)[key],...bad}},lang),/blocks.json/)
}
const one={count:1,rows:[[1]],columns:['amount']}
assert(!matches([[1]],one,'SELECT sum(a) over(order by d) FROM x -- event_id',{tie:true}))
assert(!matches([[1]],{...one,count:2},'',{}))
assert.equal(csv({columns:['a','b'],rows:[[null,'a"b'],['','a,b']]}),'"a","b"\r\n,"a""b"\r\n"","a,b"')
console.log('SQL · PT/EN · 32 steps, expressions, starters, feedback, alternatives, P03, shared drafts and checks OK')
