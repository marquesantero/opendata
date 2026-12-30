import assert from 'node:assert/strict'
import {existsSync,cpSync,mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {publishSearch} from './discovery.mjs'
import {bucket} from '../../framework/search-index.mjs'
import {materials} from './library.mjs'
import {build,lesson,compileCourse} from './build.mjs'
import {createUnit} from './new.mjs'
import {simulate} from '../../framework/components/replay.mjs'
import {resolveLab} from './labs.mjs'
import {registry} from '../../framework/registry.mjs'

import {schedule} from '../../framework/planner.mjs'

const root=mkdtempSync(join(tmpdir(),'od-test-'))
try{
  const fixtures=mkdtempSync(join(root,'fixtures-'))
  const sampleLibrary=join(fixtures,'materials.json')
  const metadata={title:'Reference',summary:'Sample document'}
  const sampleMaterial=(format,source)=>{
    const entry={id:'sample',format,pt:{...metadata,...source}}
    writeFileSync(sampleLibrary,JSON.stringify([entry]))
    return materials(fixtures,fixtures,'pt').at(-1)
  }
  for(const [format,file] of [['pdf','notes.pdf'],['word','notes.docx'],['word','notes.doc'],['markdown','notes.md']]){
    writeFileSync(join(fixtures,file),'Sample')
    const record=sampleMaterial(format,{file})
    assert.equal(readFileSync(join(fixtures,record.file),'utf8'),'Sample')
  }
  assert.equal(sampleMaterial('link',{url:'https://example.org/course'}).url,'https://example.org/course')
  for(const url of ['javascript:void(0)','http://example.org','https://user@example.org/']){
    assert.throws(()=>sampleMaterial('link',{url}),/Biblioteca/)
  }
  for(const file of ['../notes.md','notes.doc','notes.html','notes.md?1']){
    assert.throws(()=>sampleMaterial('markdown',{file}),/Biblioteca/)
  }
  rmSync(fixtures,{recursive:true})
  // A large course still has bounded search pages, even for a very common term.
  const course={id:'scale',edition:'1',title:'Exercícios',goal:'Testes'}
  const items=Array.from({length:3200},(_,i)=>({type:'lesson',unit:String(i),title:i===3199?'Último cálculo':'Exemplo'}))
  const shards=new Map()
  publishSearch('pt',[course],[{...course,items}],(file,data)=>shards.set(file,data))
  const pages=shards.get('pages')
  assert.equal(pages.length,101)
  assert.deepEqual(pages.flatMap((_,n)=>{
    const rows=shards.get('page-'+n)
    assert(rows.length<=32)
    return rows.filter(r=>r.type==='lesson')
  }),items)
  for(const gram of ['ca','ult','cal','cul']){
    assert.deepEqual(shards.get('keys-'+bucket(gram))[gram],[100])
  }
  const entries=build()
  for(const {pt,en} of entries.values()){
    for(const {index} of [pt,en]){
      const units=index.units.filter(u=>u.id!=='X01')
      const engineering=index.id==='data-engineering'
      for(const hours of [2,4,6,8])for(const track of engineering?['sql','core','all']:['all']){
        const actual=schedule(units,track,hours)
        if(engineering){
          const expected=track==='sql'?[340,680,13,'P03']:track==='core'?[3450,6400,78,'P12']:[3670,6800,86,'P12']
          const plan=new Set(actual.weeks.flatMap(w=>w.items.map(i=>i.id)))
          assert.deepEqual([actual.min,actual.max,plan.size,[...plan].at(-1)],expected)
          for(const id of plan)assert(units.find(u=>u.id===id).requires.every(dep=>plan.has(dep)))
        }
        assert(actual.weeks.every(w=>w.used>0&&w.used<=hours*60))
        assert.equal(actual.weeks.reduce((sum,w)=>sum+w.used,0),actual.max)
        if(track==='all')assert.deepEqual([...new Set(actual.weeks.flatMap(w=>w.items.map(x=>x.id)))],units.map(u=>u.id))
      }
    }
  }
  const types=new Set()
  for(const {pt,en} of entries.values()){
    assert.deepEqual(Object.keys(pt.units),Object.keys(en.units))
    for(const unit of Object.values(pt.units))for(const b of unit)types.add(b.type)
  }
  assert.deepEqual(types,new Set(registry.keys()))
  assert.throws(()=>lesson(':::demo',{demo:{type:'lab',preset:'../untrusted'}},'pt'),/desconhecido/)
  for(const lang of ['pt','en']){
    const {events}=resolveLab('incident',lang)
    const {reference}=resolveLab('replay',lang)
    assert.deepEqual(simulate(events,[5,8,8]),reference)
    assert.equal(simulate(events,[3]).balance,200)
    assert.equal(simulate(events,[5,8,8],true).balance,145)
    for(let n=0;n<=8;n++){
      const report=simulate(events,[n,8,8])
      assert.deepEqual(report.state,reference.state)
      assert.equal(report.balance,140)
      assert.equal(report.history.length,n+16)
      assert.equal(report.quarantine.length,1)
      assert.equal(report.quarantine[0].line_no,7)
    }
  }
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
  const translation=join(root,'translated')
  cpSync(path,translation,{recursive:true})
  const file=join(translation,'01.01','en.md')
  const original=readFileSync(file,'utf8')
  const slot=original.split('\n\n').find(x=>!x.startsWith('##')&&!x.startsWith(':::'))
  assert(slot?.trim())
  writeFileSync(file,original.replace(slot,slot+'\n\nAnother paragraph in the same slot.'))
  compileCourse(translation,manifest)
  writeFileSync(file,original.replace(slot,slot+'\n\n## Unexpected step\n\nChanged.'))
  assert.throws(()=>compileCourse(translation,manifest),/Estrutura PT\/EN/)
  const draftRoot=join(root,'author')
  cpSync(path,draftRoot,{recursive:true})
  const authors=new Map([['data-engineering/2026.12',draftRoot]])
  for(const key of entries.keys()){
    if(authors.has(key))continue
    const path=join(root,'author-'+key.split('/')[0],key.split('/')[1])
    cpSync(join('courses',key),path,{recursive:true})
    authors.set(key,path)
  }
  for(const folder of authors.values()){
    const file=join(folder,"course.json")
    const copy=JSON.parse(readFileSync(file))
    if(copy.status==="published")assert.throws(()=>createUnit(folder,"99.01","choice"),/prévia/)
    writeFileSync(file,JSON.stringify({...copy,status:"preview"}))
  }
  let additions=0
  let seq=0
  for(const type of types){
    const id='99.'+String(++seq).padStart(2,'0')
    const [key]=[...authors.keys()].filter(k=>Object.values(entries.get(k).pt.units).some(parts=>parts.some(b=>b.type===type)))
    const folder=authors.get(key)
    if(folder===draftRoot)additions++
    createUnit(folder,id,type)
    assert.throws(()=>createUnit(folder,id,type),/existente/)
  }
  assert.throws(()=>createUnit(draftRoot,'../x','choice'))
  const draft=JSON.parse(readFileSync(join(draftRoot,'course.json')))
  assert.equal(draft.units.length,manifest.units.length+additions)
  assert.equal(draft.units.at(-1).status,'draft')
  const releaseRoot=join(root,'candidates')
  const candidate=join(releaseRoot,'data-engineering','2026.12')
  const target=join(root,'release')
  cpSync(path,candidate,{recursive:true})
  const ready=structuredClone(manifest)
  ready.status='published'
  ready.resources.forEach(r=>{r.status='published'})
  ready.units.forEach(u=>{u.status='published'})
  for(const field of ['units','resources']){
    const bad=structuredClone(ready)
    bad[field][0].status='draft'
    writeFileSync(join(candidate,'course.json'),JSON.stringify(bad))
    assert.throws(()=>build(target,releaseRoot,{release:true}),/sem aprovação/)
    assert(!existsSync(target))
  }
  for(const override of [{order:0},{level:'advanced'},{topics:['unknown']},{topics:['sql','sql']},{topics:[]},
    {situation:{pt:'Teste'}},{keywords:{pt:'Teste',en:''}},{unexpected:true}]){
    const bad={...ready,listing:{...ready.listing,...override}}
    assert.throws(()=>compileCourse(candidate,bad),/course.json.*listing/)
  }
  const unlisted=structuredClone(ready)
  delete unlisted.listing
  assert.equal(compileCourse(candidate,unlisted).pt.listing,undefined)
  const wrong=structuredClone(ready)
  wrong.units[0].criteria.en=''
  assert.throws(()=>compileCourse(candidate,wrong),/course.json.*units\[0\].criteria.en/)
  const invalid=structuredClone(ready)
  invalid.resources[0].ref='orders@2'
  assert.throws(()=>compileCourse(candidate,invalid),/blocks.json.*orders.resource/)
  writeFileSync(join(candidate,'course.json'),JSON.stringify(ready))
  writeFileSync(join(candidate,'internal.md'),'UNPUBLISHED')
  build(target,releaseRoot,{release:true})
  const compiled=await import(join(target,"framework/registry.mjs"))
  for(const loader of compiled.registry.values())assert.equal(typeof (await loader()).mount,"function")
  for(const file of ['gallery','draft'])assert(!existsSync(join(target,'framework',file+'.mjs')))
  assert(!readFileSync(join(target,'hashes.js'),'utf8').includes('authorPreview=true'))
  const folders=['delivery','trust','security','infra','arch','product']
  for(const [i,folder] of folders.entries()){
    for(const lang of ['','en']){
      const file=join(folder,lang,'P'+String(i+7).padStart(2,'0')+'.zip')
      assert(readFileSync(join(target,file)).equals(readFileSync(join('docs',file))),file)
    }
  }
  for(const lang of ['pt','en']){
    const dir=join(target,'content',lang)
    assert(!existsSync(join(dir,'search.json')))
    const listing=JSON.parse(readFileSync(join(dir,'browse.json')))['data-engineering/2026.12']
    assert.equal(listing.situation,ready.listing.situation[lang])
    assert.equal(listing.keywords,ready.listing.keywords[lang])
    assert.equal(listing.prerequisites,ready.prerequisites[lang])
    assert.deepEqual(listing.topics.map(([id])=>id),ready.listing.topics)
    assert(!Object.hasOwn(JSON.parse(readFileSync(join(dir,'data-engineering/2026.12/index.json'))),'listing'))
    for(const name of ['catalog.json','find/pages.json','data-engineering/2026.12/index.json']){
      assert(!readFileSync(join(dir,name),'utf8').includes('UNPUBLISHED'))
    }
    const books=JSON.parse(readFileSync(join(dir,'library.json')))
    assert.equal(books.filter(b=>b.format==='notebook').length,4)
    assert(books.every(b=>!['modules','units','tracks','progressKey'].some(k=>Object.hasOwn(b,k))))
    assert(books.find(b=>b.id==='sql').keywords.includes('VARIANT'))
    assert.equal(JSON.parse(readFileSync(join(dir,'paths.json'))).length,6)
    assert(!readFileSync(join(dir,'data-engineering/2026.12/index.json'),'utf8').includes('"notebooks"'))
    assert(!existsSync(join(dir,'demo.json')))
    assert(!JSON.parse(readFileSync(join(dir,'data-engineering/2026.12/index.json'))).tracking)
    assert(!existsSync(join(dir,'examples.json')))
    assert(!existsSync(join(dir,'examples')))
    assert(!existsSync(join(dir,'data-engineering/2026.12/internal.md')))
  }
  writeFileSync(join(second,'01.01/en.md'),':::repeat')
  assert.throws(()=>compileCourse(second,JSON.parse(readFileSync(join(second,'course.json')))),/test-course.*01.01.*en/)
  console.log('Course engine · '+types.size+' block types · scaffolding, PT/EN parity, release exclusion, scoped IDs, field diagnostics and invalid blocks OK')
}finally{rmSync(root,{force:true,recursive:true})}
