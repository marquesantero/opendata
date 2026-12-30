import {readFileSync} from 'node:fs'
import {runInThisContext} from 'node:vm'
import {progressStore} from './progress.mjs'
import {encode} from '../continuity.mjs'
// Offline round-trip over the same units and checks that reach both browsers.
import assert from 'node:assert/strict'
import {build} from '../../courses/build.mjs'
import {tracking} from '../../courses/tracking.mjs'
import {decode} from '../../../framework/progress.mjs'
import {portfolio,scope} from './portfolio.mjs'
import {encodeValue,decodeValue} from './firestore-client.mjs'

const layouts={},indexes={},stamp=1798588800000
for(const pair of build().values()){
  for(const lang of ['pt','en']){
    const {index,units}=pair[lang]
    const key=scope(index)
    index.tracking=tracking(index,units)
    const slots=index.units.map(u=>[u.progressKey,u.id,index.tracking.rules[u.progressKey]])
    if(layouts[key])assert.deepEqual(slots,layouts[key].units,key)
    layouts[key]={units:slots}
    indexes[key]=index
  }
}
const api=portfolio(layouts)
const left={},right={}
let units=0,checks=0
for(const [key,list] of Object.entries(api.slots)){
  for(const [i,target] of [left,right].entries()){
    const study=target[key]={units:{},last:null,updated:stamp+i}
    for(const {id,rule} of list){
      if(!i){units++;checks+=rule.checks.length}
      study.units[id]={level:2,passed:rule.checks.filter((_,j)=>j%2===i),
        reviewAt:stamp,submittedAt:rule.manual?stamp:null,completedAt:null,
        drafts:{example:{en:'NOT-SHARED'}}}
    }
    const last=list[i]
    study.last={unit:last.id,activity:last.activities[0]??null}
  }
}
assert.equal(Object.keys(layouts).length,5)
assert.equal(units,211)
assert.equal(checks,529)
const merged=api.merge(left,right)
assert.deepEqual(api.merge(right,left),merged)
const packed=api.pack(merged)
const raw=JSON.stringify(encodeValue(packed))
assert(!raw.includes('NOT-SHARED')&&!raw.includes('drafts'))
assert.deepEqual(api.unpack(decodeValue(JSON.parse(raw))),merged)
assert.deepEqual(api.pending(api.merge(left,merged),merged),[])
for(const [key,study] of Object.entries(merged)){
  const index=indexes[key]
  decode(index,{format:'open-data-course',version:1,course:index.id,edition:index.edition,study})
  assert.equal(study.last.unit,right[key].last.unit)
  for(const {id,rule} of api.slots[key]){
    assert.equal(study.units[id].level,rule.required.length&&!rule.manual?3:2)
    assert.deepEqual(study.units[id].passed,rule.checks)
  }
  for(const bad of [{checks:'1'},{levels:'4'},{dates:'bad'},{last:999},{activity:-1},{drafts:{}}]){
    assert.throws(()=>api.unpack({[key]:{...packed[key],...bad}}),/format/)
  }
}
assert.throws(()=>api.unpack({logic__2027_01:packed.logic__2026_12}),/format/)
console.log('Course sync ·',units,'units,',checks,'checks, PT/EN parity, manual handoff, concurrent credits, unknown scopes and draft exclusion OK')

// Previous account summaries are read without a migration write. A genuine new
// activity upgrades in place under the existing generation and revision guard.
const source=['edition','notebook'].map(file=>readFileSync(new URL('../../../docs/grade/'+file+'.js',import.meta.url),'utf8'))
const protocol=runInThisContext('(()=>{'+source.join('\n;')+'\nreturn {Edition,Notebook}})()')
globalThis.Edition=protocol.Edition
globalThis.Notebook={...protocol.Notebook,transaction:async(key,fn)=>fn([])}
const project='demo-opendataacademy',user={uid:'fixture',getIdToken:async()=>'example'}
const name='projects/'+project+'/databases/(default)/documents/progress/'+user.uid
for(const version of [1,3]){
  const areas=encode(Edition,{'01.01':2,'01.02':3})
  const previous={schemaVersion:version,revision:7,generation:'a'.repeat(32),catalogVersion:Edition.version,areas}
  if(version===3)previous.continuation={...Notebook.blankDetails(),bookmark:1,flags:'1'+'0'.repeat(429)}
  let sent,received,write
  const profile={ready:async()=>{},temporary:()=>false,checkpoint:()=>sent,pending:()=>false,
    acceptRemote:async study=>{received=study}}
  globalThis.pilotSession={portfolio:api,book:profile}
  globalThis.fetch=async(url,request)=>{
    if(url.endsWith(':batchGet'))return Response.json([{found:{name,updateTime:'initial',fields:encodeValue(previous).mapValue.fields}}])
    assert(url.endsWith(':commit'))
    const op=JSON.parse(request.body).writes[0]
    assert.equal(op.currentDocument.updateTime,'initial')
    write=decodeValue({mapValue:{fields:op.update.fields}})
    return Response.json({writeResults:[{updateTime:'next'}]})
  }
  const sync=progressStore({origin:'http://127.0.0.1:19376',project,getUser:()=>user})
  sent={generation:null,summary:{units:{},last:null,details:Notebook.blankDetails()},courses:{}}
  await sync(user,profile,'fixture')
  assert.equal(write,undefined)
  assert.deepEqual(received.units,{'01.01':2,'01.02':3})
  sent={...sent,generation:previous.generation,summary:received,courses:{logic__2026_12:merged.logic__2026_12}}
  await sync(user,profile,'fixture')
  assert.equal(write.revision,8)
  assert.equal(write.generation,previous.generation)
  assert.equal(write.schemaVersion,4)
  assert.deepEqual(write.areas,areas)
  if(version===3)assert.deepEqual(write.continuation,previous.continuation)
}
console.log('Account migration · v1 and v3 reads, upgrade on first edit, retained checks and version guard OK')
