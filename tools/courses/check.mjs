import assert from 'node:assert/strict'
import {cpSync,mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {build,lesson,compileCourse} from './build.mjs'
import {registry} from '../../framework/registry.mjs'

const root=mkdtempSync(join(tmpdir(),'od-test-'))
try{
  const entries=build()
  const types=new Set()
  for(const {pt,en} of entries.values()){
    assert.deepEqual(Object.keys(pt.units),Object.keys(en.units))
    for(const unit of Object.values(pt.units))for(const b of unit)types.add(b.type)
  }
  assert.deepEqual(types,new Set(registry.keys()))
  for(const loader of registry.values())assert.equal(typeof (await loader()).mount,'function')
  const path='courses/data-engineering/2026.12'
  const manifest=JSON.parse(readFileSync(path+'/course.json'))
  const second=join(root,'test-course','2026.12')
  cpSync(path,second,{recursive:true})
  cpSync(path,join(root,path.slice(8)),{recursive:true})
  writeFileSync(join(second,'course.json'),JSON.stringify({...manifest,id:'test-course'}))
  const both=build(null,root)
  assert.equal(both.size,2)
  const [a,b]=[...both.values()]
  assert.notEqual(a.pt.index.id,b.pt.index.id)
  assert.deepEqual(a.pt.units['01.01'],b.pt.units['01.01'])
  const bad=[{schema:0},{id:'../x'},{status:'public'},{title:{pt:'PT'}},{units:[...manifest.units,manifest.units[0]]},
    {units:manifest.units.slice().reverse()}]
  for(const invalid of bad)assert.throws(()=>compileCourse(path,{...manifest,...invalid}))
  const blocks=JSON.parse(readFileSync(path+'/01.01/blocks.json'))
  for(const invalid of [{type:'script'},{...blocks.repeat,correct:9},{...blocks.repeat,code:'unsafe'},{...blocks.predict,expected:null}])
    assert.throws(()=>lesson(':::test',{test:invalid},'pt'))
  assert.throws(()=>lesson(':::a\n\n:::a',{a:blocks.repeat},'pt'))
  assert.throws(()=>lesson(':::missing',{},'pt'))
  assert.throws(()=>lesson('Text',{a:blocks.repeat},'pt'))
  writeFileSync(join(second,'01.01/en.md'),':::repeat')
  assert.throws(()=>build(null,root),/test-course.*01.01.*en/)
  console.log('Course engine · '+types.size+' block types · bilingual content, duplicate IDs across courses, malformed manifests and invalid blocks OK')
}finally{rmSync(root,{force:true,recursive:true})}
