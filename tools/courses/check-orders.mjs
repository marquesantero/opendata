import assert from 'node:assert/strict'
import {build,lesson} from './build.mjs'
import {pool,rates,changed,project,statusOf} from '../../framework/components/orders-model.mjs'
import {percent} from '../../framework/components/statistics.mjs'

const course=build().get('data-engineering/2026.12')
for(const lang of ['pt','en']){
  const {units,index,raw}=course[lang]
  const {rows,review}=units.P01.find(b=>b.mode==='audit')
  const audit=['2','2','0','3','2','2','1','1']
  assert.deepEqual(rows.map(o=>String(statusOf(o))),audit)
  const after=changed(rows)
  assert.deepEqual(rates(after),['4','6','4','7'])
  assert.deepEqual(rates(rows),['4','5','4','7'])
  assert.equal(rows[6].delivered,'')
  assert.equal(after[6].delivered,'2026-02-08')
  for(let i=0;i<256;i++){
    const picks=rows.filter((o,j)=>i&(1<<j)).map(o=>o.id)
    const {n,d}=pool(rows,'sample',3,picks)
    assert.equal(n,picks.filter(id=>['1001','1002','1004','1005','1006'].includes(id)).length)
    assert.equal(d,picks.filter(id=>id!=='1003').length)
    if(!d)assert.equal(percent(n,d,lang),'—')
    else if(!n)assert.equal(percent(n,d,lang),'0%')
  }
  const valid={audit,before:rates(rows),after:rates(after),report:['12','15','a','b']}
  assert(project(rows,valid).complete)
  for(const [k,values] of Object.entries(valid)){
    for(let i=0;i<values.length;i++){
      const wrong=structuredClone(valid)
      wrong[k][i]=' '
      assert(!project(rows,wrong).complete,k+' '+i)
    }
  }
  assert.deepEqual(index.tracking.rules.P01.required,['delivery'])
  assert.deepEqual(index.tracking.rules['01.03'].required,['q30','group-check','q33'])
  assert.equal(review.samples.length,12)
  assert(review.samples.every(s=>index.units.some(u=>u.id===s.link)))
  for(const [id,key,invalid] of [
    ['01.04','lunch',{total:0}],['01.04','lunch',{initial:8}],
    ['01.05','slow',{step:0}],['01.05','slow',{values:[5,4,3]}],
    ['01.05','ten',{extra:[]}],['01.06','subset',{labels:[]}],
    ['P01','delivery',{mode:'unknown'}],['P01','sort',{rows:[]}]
  ]){
    assert.throws(()=>lesson(':::block',{block:{...raw.get(id)[key],...invalid}},lang),/blocks.json/)
  }
}
console.log('Farol · 256 samples, deadlines, missing fields, assessments, author input and PT/EN OK')
