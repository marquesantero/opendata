// Contract fixture for the first migrated unit. Never export drafts to the emulator.
import {build} from '../../courses/build.mjs'
import {attempt} from '../../../framework/progress.mjs'
import {tracking} from '../../courses/tracking.mjs'
import assert from 'node:assert/strict'
const {index,units}=build().get('data-engineering/2026.12').pt
const scopes=JSON.parse(process.argv[2])
const list=scopes.map(([course,edition])=>{
  const copy=structuredClone({...index,id:course,edition})
  copy.tracking=tracking(copy,units)
  const study={units:{},last:null,updated:0}
  attempt(copy,study,{unit:'02.01',activity:'python-1',draft:'private',lang:'pt'})
  const unit='01.01'
  attempt(copy,study,{unit,activity:'checkout',passed:true})
  attempt(copy,study,{unit,activity:'equal',passed:false})
  const checks=copy.tracking.rules[unit].required.map(id=>study.units[unit].passed.includes(id)?'1':'0').join('')
  assert.equal(checks,course==='data-engineering'&&edition==='2026.12'?'1000':'100000')
  return {course,edition,...study.last,checks}
})
process.stdout.write(JSON.stringify(list))
