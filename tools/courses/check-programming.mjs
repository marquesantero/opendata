import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {build,lesson} from './build.mjs'
import {readPortal} from './syllabus.mjs'

const course=build().get('data-engineering/2026.12')
const reference=runInNewContext(['aulas/dados','python/lessons'].map(readPortal).join('\n;')+'\n;Oficina')
const prose=s=>s.replace(/<\/?b>/g,'**').replace(/<\/?code>/g,'`').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&').replaceAll('&quot;','"')
for(const [i,lang] of ['pt','en'].entries()){
  const {units,index,raw}=course[lang]
  const old=reference[i],steps=old.lessons()
  for(const [j,id] of ['02.02','02.03','02.04','02.05','02.06','P02'].entries()){
    const blocks=units[id]
    const items=blocks.filter(b=>b.type==='git'||b.type==='file-program')
    assert.equal(items.length,4)
    for(const [k,b] of items.entries()){
      const item=steps[j+1][k],pos=blocks.indexOf(b)
      assert.equal(blocks[pos-2].body,item.title)
      assert.equal(blocks[pos-1].body,prose(item.body))
      assert.equal(blocks[pos+1].body,prose(item.explain))
      assert.equal(b.hint,prose(item.tip))
      if(!j)continue
      assert.equal(b.test,id+'-'+(k+1))
      assert.equal(b.starter,item.shared?steps[j+1][1].code:item.code)
      assert.equal(b.solution,item.solution)
      assert.equal(b.check,item.check)
      assert.equal(b.preview,item.file??'orders.csv')
      assert.equal(JSON.stringify(b.choices),JSON.stringify(item.choices))
      assert.equal(JSON.stringify(b.files),JSON.stringify(old.files))
    }
    assert.equal(index.tracking.rules[id].required.length,4)
  }
  assert.deepEqual(index.tracking.rules.P02.shared,{replay:'validator',handoff:'validator'})
  assert.equal(units.P02.find(b=>b.id==='batch').review.samples.length,12)
  const delivery=units.P02.find(b=>b.id==='notes')
  assert.equal(delivery.resources[old.names.test],old.tests)
  assert.equal(delivery.starter,steps[6][1].code)
  for(const [id,key,invalid] of [
    ['02.02','commit',{frames:[]}],['02.02','branch',{phase:'bad'}],
    ['02.03','rule',{test:'nonexistent'}],['P02','replay',{shared:'batch'}],
    ['P02','notes',{mode:'other'}],['02.04','scan',{check:'untrusted'}]
  ]){
    assert.throws(()=>lesson(':::block',{block:{...raw.get(id)[key],...invalid}},lang),/blocks.json/)
  }
}
console.log('Programming · PT/EN · 24 steps, prompts, hints, starters, solutions, checks, fixtures and invalid blocks OK')
