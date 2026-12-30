import {compileData,reviewSamples} from './foundations-data.mjs'
import {compileIngest,ingestionData,fieldLabs} from './ingestion.mjs'
import {compileModel,linkModels,modelAssets} from './modeling.mjs'
import {compileQuery,linkQueries,querySetup} from './queries.mjs'
import {compileProgramming,linkPrograms} from './programming.mjs'
import {listing} from './listings.mjs'
import {learningShapes,compileLearning,resolveReadingLinks} from './learning.mjs'
import {loanKit} from './loans.mjs'
import {execFileSync} from 'node:child_process'
import {materials} from './library.mjs'
import {compileProgram} from './program.mjs'
import {describe,discover,paths,pathContent,publishSearch} from './discovery.mjs'
import {rmSync,readFileSync,writeFileSync,mkdirSync,readdirSync,cpSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {tracking} from './tracking.mjs'
import {areas,curriculum,reference} from './syllabus.mjs'
import {packageMaterials} from './materials.mjs'
import {compileEngineering,packageLabs} from './engineering.mjs'
import {resolveLab,lightKit} from './labs.mjs'
import {validCollection,validDesk} from '../../framework/components/collection-model.mjs'
import {tasks,validRow,validProgram} from '../../framework/components/algorithm-model.mjs'
import {policies,validRule,validCase,limit} from '../../framework/components/logic-model.mjs'
import {registry} from '../../framework/registry.mjs'

import {readJSON as json,validateEdition,loadBlocks} from './edition.mjs'
import {validateLedger,compileCases,setup} from './activities.mjs'
const here=dirname(fileURLToPath(import.meta.url)), root=resolve(here,'../..')
const languages=['pt','en']
const read=f=>readFileSync(f,'utf8')

function expect(value,message){if(!value)throw Error(message)}
function fields(obj,names){
  const keys=names.split(' ').sort()
  expect(obj?.constructor===Object,'Esperava um objeto')
  for(const key of keys)expect(Object.hasOwn(obj,key),'Campo ausente: '+key)
  for(const key of Object.keys(obj))expect(keys.includes(key),'Campo inesperado: '+key)
}
const text=v=>typeof v==='string'&&v.trim().length>0
const slug=v=>text(v)&&/^[a-z][a-z0-9-]*$/.test(v)
const list=v=>Array.isArray(v)&&v.length>0
function local(v,lang){
  fields(v,'pt en')
  expect(languages.every(k=>text(v[k])),'Tradução ausente')
  return v[lang]
}
const cell=v=>text(v)||Number.isFinite(v)
const shape={
  ...learningShapes,engineering:'',ingest:'','ingest-note':'',model:'','model-note':'',query:'','query-note':'',git:'','file-program':'','batch-note':'',orders:'',ratio:'',waits:'',
  collection:'title mode codes queries hint feedback',
  desk:'title mode roster arrivals other hint feedback',
  algorithm:'title task row need program hint feedback',
  logic:'title policy mode sample rules cases hint feedback',
  lab:'preset',
  chart:'title groups rows',compare:'title ledger feedback hint',threshold:'title ledger initial',
  note:'body',reveal:'title body',choice:'title options correct',number:'title expected hint feedback',
  order:'title items hint feedback',receipt:'store orders',dataset:'title columns rows',
  python:'title starter hint feedback expected',sql:'title starter hint feedback dataset expected'
}
function activity(id,source,lang){
  const type=source?.type
  expect(slug(id)&&registry.has(type)&&Object.hasOwn(shape,type),'Componente inválido: '+id)
  if(type==='engineering')return compileEngineering(source,id,lang,fields,v=>local(v,lang))
  if(['ingest','ingest-note'].includes(type))return compileIngest(source,id,lang,fields,v=>local(v,lang))
  if(['model','model-note'].includes(type))return compileModel(source,id,lang,fields,v=>local(v,lang))
  if(['query','query-note'].includes(type))return compileQuery(source,id,lang,fields,v=>local(v,lang))
  if(['file-program','git','batch-note'].includes(type))return compileProgramming(source,id,lang,fields,v=>local(v,lang))
  if(['orders','ratio','waits'].includes(type))return compileData(source,id,v=>local(v,lang),fields)
  const cases=['python','sql'].includes(type)&&Object.hasOwn(source,'cases')
  const program=type==='python'&&Object.hasOwn(source,'scenarios')
  if(program){
    const options=['from','probe','preserve'].filter(key=>Object.hasOwn(source,key))
    fields(source,['type title prompt inputs scenarios starter question hint analogy feedback',...options].join(' '))
  }else fields(source,'type '+shape[type]+(cases?(type==='python'?' function cases':' cases'):''))
  const b={...source,id}
  if(type==='lab')return {...b,...resolveLab(b.preset,lang)}
  for(const key of ['title','body','hint','feedback','store'])if(key in b){
    try{b[key]=local(b[key],lang)}catch(e){throw Error(key+' · '+e.message)}
  }
  if(Object.hasOwn(learningShapes,type))return compileLearning(b,v=>local(v,lang),fields)
  if(program)return compileProgram(b,lang,v=>local(v,lang))
  if(type==='collection'||type==='desk'){
    expect(type==='collection'?validCollection(b):validDesk(b),'Invalid '+type+' scenario')
    b.assessed=true
  }
  if(type==='algorithm'){
    expect(tasks.includes(b.task)&&validRow(b.row),'task / row')
    expect(Number.isInteger(b.need)&&b.need>=1&&b.need<=(b.task==='group'?4:1),'need')
    expect(validProgram(b.program),'program')
    b.assessed=true
  }
  if(type==='logic'){
    expect(policies.includes(b.policy)&&['trace','edit'].includes(b.mode),'policy / mode')
    expect(validCase(b.sample)&&Array.isArray(b.cases)&&b.cases.length<=10&&b.cases.every(validCase),'sample / cases')
    expect(Array.isArray(b.rules)&&b.rules.length<=limit&&b.rules.every(validRule),'rules')
    if(b.policy==='space'){
      expect(b.rules.every(([k])=>['fits','small','large','always'].includes(k)),'condition')
      expect([b.sample,...b.cases].every(c=>c.groups.every(g=>g[1])),'tickets')
    }
    b.assessed=b.mode==='edit'
    expect(b.assessed?b.cases.length>=2:b.rules.length>0,'cases / rules')
  }
  if(type==='chart')validateLedger(b,v=>local(v,lang))
  if(type==='threshold')expect(Number.isInteger(b.initial)&&b.initial>=0&&b.initial<=100,'initial')
  if(type==='python'&&cases){
    expect(typeof b.function==='string'&&/^[a-z][a-z0-9_]*$/.test(b.function),'function')
    compileCases(b,null,v=>local(v,lang))
  }
  if(type==='choice'){
    expect(list(b.options)&&b.options.length>=2&&Number.isInteger(b.correct)&&b.correct>=0&&b.correct<b.options.length,'Alternativa inválida')
    b.options=b.options.map(o=>{
      fields(o,'label feedback')
      return {label:local(o.label,lang),feedback:local(o.feedback,lang)}
    })
    expect(new Set(b.options.map(o=>o.label)).size===b.options.length,'Alternativa repetida')
  }
  if(type==='number')expect(Number.isFinite(b.expected),'Resposta numérica inválida')
  if(type==='order'){
    expect(list(b.items)&&b.items.length>=2,'Sequência incompleta')
    b.items=b.items.map(item=>local(item,lang))
    expect(new Set(b.items).size===b.items.length,'Passo repetido')
  }
  if(type==='receipt'){
    expect(list(b.orders)&&new Set(b.orders.map(o=>o.code)).size===b.orders.length,'Pedidos inválidos')
    b.orders=b.orders.map(o=>{
      fields(o,'code amount items')
      expect(text(o.code)&&Number.isSafeInteger(o.amount)&&o.amount>0&&list(o.items),'Pedido inválido')
      return {...o,items:o.items.map(item=>local(item,lang))}
    })
  }
  if(type==='dataset'){
    expect(list(b.columns)&&b.columns.every(text)&&list(b.rows)&&b.rows.every(row=>list(row)&&row.length===b.columns.length&&row.every(cell)),'Tabela inválida')
  }
  if(type==='python'||type==='sql'){
    expect(text(b.starter),'Falta código inicial')
    if(type==='python')expect(text(b.expected),'Saída esperada inválida')
    else expect(slug(b.dataset)&&list(b.expected)&&b.expected.every(r=>list(r)&&r.length===b.expected[0].length&&r.every(cell)),'Saída SQL inválida')
  }
  return b
}

// Deliberately small Markdown dialect. Markup never becomes executable HTML.
export function lesson(markdown,blocks,lang){
  const used=new Set()
  expect(blocks?.constructor===Object&&text(markdown),'Aula vazia')
  let cursor=0
  const parts=markdown.trim().split(/\r?\n\s*\n/).map(paragraph=>{
    const start=markdown.indexOf(paragraph,cursor)
    cursor=start+paragraph.length
    const line=paragraph.trim()
    if(line.startsWith(':::')){
      const id=line.slice(3)
      expect(!used.has(id)&&Object.hasOwn(blocks,id),lang+'.md · linha '+(markdown.slice(0,start).split('\n').length)+' · Atividade ausente ou duplicada: '+id)
      used.add(id)
      try{return activity(id,blocks[id],lang)}
      catch(error){throw Error('blocks.json · '+id+' · '+error.message)}
    }
    expect(!line.includes(':::')&&!/^#(?!# )/m.test(line),'Separe os blocos com uma linha vazia')
    if(line.startsWith('## '))return {type:'heading',body:line.slice(3)}
    return {type:'text',body:line.replace(/\s*\n/g,' ')}
  })
  for(const key of Object.keys(blocks))expect(used.has(key),'blocks.json · '+key+' sem referência em '+lang+'.md')
  for(const b of parts.filter(part=>part.type==='threshold'||part.type==='compare')){
    const ledger=parts.find(part=>part.type==='chart'&&part.id===b.ledger)
    expect(ledger,'blocks.json · '+b.id+'.ledger')
    b.rows=ledger.rows
    b.groups=ledger.groups
  }
  for(const b of parts.filter(part=>part.type==='sql')){
    const table=parts.find(part=>part.type==='dataset'&&part.id===b.dataset)
    const name=v=>/^[a-z][a-z0-9_]*$/.test(v)
    expect(table&&name(table.id)&&table.columns.every(name)&&new Set(table.columns).size===table.columns.length,'blocks.json · '+b.id+'.dataset incompatível')
    b.setup=setup(table)
    try{compileCases(b,table,v=>local(v,lang))}catch(error){throw Error('blocks.json · '+b.id+' · '+error.message)}

  }
  for(const [i,b] of parts.entries()){
    if(!Object.hasOwn(b,'from'))continue
    const earlier=parts.slice(0,i).find(other=>other.id===b.from)
    expect(b.scenarios&&b.starter===''&&earlier?.scenarios&&JSON.stringify(earlier.inputs)===JSON.stringify(b.inputs),'blocks.json · '+b.id+'.from')
  }
  linkPrograms(parts)
  linkQueries(parts)
  linkModels(parts)
  return parts
}

export function compileCourse(source,m,{release=false}={}){
  try{
    fields(m,'schema id edition status title goal prerequisites minutes units authors license resources'+(Object.hasOwn(m,'chapters')?' chapters':'')+(Object.hasOwn(m,'listing')?' listing':''))
    listing(m.listing,'pt')
    validateEdition(m)
    if(Object.hasOwn(m,'chapters')){
      expect(list(m.chapters)&&m.chapters[0].start===m.units[0].id,'chapters')
      const codes=new Set()
      let previous=-1
      for(const chapter of m.chapters){
        fields(chapter,'code start title')
        const at=m.units.findIndex(u=>u.id===chapter.start)
        expect(at>previous&&typeof chapter.code==='string'&&/^[A-Z][0-9]{2}$/.test(chapter.code)&&!codes.has(chapter.code),'chapter order / code')
        local(chapter.title,'pt')
        previous=at
        codes.add(chapter.code)
      }
    }
    if(release){
      expect(m.status==='published','Edição sem aprovação')
      for(const u of m.units)expect(u.status==='published',u.id+' sem aprovação')
      for(const r of m.resources)expect(r.status==='published',r.ref+' sem aprovação')
    }
  }catch(e){throw Error(join(source,'course.json')+' · '+e.message)}
  const result={}
  const raw=new Map(m.units.map(({id})=>[id,loadBlocks(source,id,m,release)]))
  for(const lang of languages){
    const index={...m,title:local(m.title,lang),goal:local(m.goal,lang),prerequisites:local(m.prerequisites,lang),
      units:m.units.map(u=>({...u,title:local(u.title,lang),criteria:local(u.criteria,lang)}))}
    delete index.listing
    if(index.chapters){
      index.chapters=index.chapters.map(c=>({...c,title:c.title[lang]}))
      let current
      for(const u of index.units){
        current=index.chapters.find(c=>c.start===u.id)??current
        u.chapter=current.code
      }
    }
    if(index.id==='data-engineering'){
      index.areas=areas.map(a=>({key:a.key,title:a[lang],number:a.number}))
      for(const u of index.units){
        const source=curriculum.get(u.id)
        if(!source)continue
        u.area=source.area
        u.optional=source.optional
        if(source.recommended)u.recommended=source.recommended
        u.range=[source.min,source.max]
        u.reference=reference(u.id,lang)
      }
    }
    const units={}
    for(const {id,guided} of m.units){
      try{
        units[id]=lesson(read(join(source,id,lang+'.md')),raw.get(id),lang)
        if(m.id==='data-engineering'&&curriculum.get(id)?.area>=6){
          const steps=units[id].filter(b=>b.type==='engineering')
          expect(steps.length===4&&steps.every((b,i)=>b.unit===id&&b.i===i&&b.id==='step-'+(i+1)),'Etapas da área')
        }
        if(m.id==='data-engineering'&&/^P(0[1-9]|1[012])$/.test(id)){
          const first=units[id].find(b=>id==='P05'?b.preset==='incident':id==='P01'?b.mode==='audit':b.test===id+'-1')
          if(id==='P04')units[id].find(b=>b.assessed).title=index.units.find(u=>u.id===id).title
          first.review=reviewSamples(id,lang)
        }
        if(guided){
          const parts=units[id]
          expect(parts[0].type==='heading'&&parts.every((p,i)=>p.type!=='heading'||(p.body.trim()&&parts[i+1]&&parts[i+1].type!=='heading')),'Etapa sem título ou conteúdo')
          let editors=0
          for(const part of parts){
            if(part.type==='heading')editors=0
            if(part.kind||['python','sql','algorithm','collection','desk','sandbox'].includes(part.type))expect(++editors===1,'Use um editor por etapa')
          }
        }
        // Keep prose in the same teaching slot, but let each language choose
        // how many paragraphs it needs between headings and activities.
        const keys=parts=>parts.filter((b,i)=>b.type!=='text'||parts[i-1]?.type!=='text').map(b=>[b.type,b.id])
        if(lang==='en')expect(JSON.stringify(keys(units[id]))===JSON.stringify(keys(result.pt.units[id])),'Estrutura PT/EN diferente')
      }catch(error){throw Error(m.id+'/'+m.edition+'/'+id+'/'+lang+': '+error.message)}
    }
    resolveReadingLinks(index,units)
    if(!release)index.tracking=tracking(index,units)
    result[lang]={index,units,raw,listing:listing(m.listing,lang)}
  }
  return result
}

export function build(destination,source=join(root,'courses'),{release=false,rehearsal=false}={}){
  const bundle=new Map()
  for(const course of readdirSync(source).sort()){
    for(const version of readdirSync(join(source,course)).sort()){
      const path=join(source,course,version),m=json(join(path,'course.json'))
      expect(m.id===course&&m.edition===version,'Diretório incompatível com o manifesto')
      bundle.set(course+'/'+version,compileCourse(path,m,{release}))
    }
  }
  expect(bundle.size,'Nenhum curso encontrado')
  if(!destination)return bundle
  mkdirSync(destination)
  function save(name,data){
    const path=join(destination,name)
    mkdirSync(dirname(path),{recursive:true})
    writeFileSync(path,JSON.stringify(data)+'\n')
  }
  for(const lang of languages){
    const catalog=[],search=[],browse={}
    const samples=new Map()
    for(const [key,entry] of bundle){
      const {index,units,raw}=entry[lang]
      if(entry[lang].listing)browse[key]={...entry[lang].listing,prerequisites:index.prerequisites}
      search.push(discover(index,units,(path,block)=>save('content/'+lang+'/'+path+'.json',block)))
      catalog.push({...describe(index),labs:search.at(-1).items.filter(i=>i.type==='lab').length})
      if(rehearsal||release)delete index.tracking
      save('content/'+lang+'/'+key+'/index.json',index)
      if(key==='python-foundations/2026.12'&&units.P12)save('content/'+lang+'/'+key+'/loans.json',loanKit(lang))
      for(const [unit,parts] of Object.entries(units)){
        save('content/'+lang+'/'+key+'/'+unit+'.json',parts)
        const {title,guided}=index.units.find(u=>u.id===unit)
        if(parts.some(b=>b.preset==='incident'))save('content/'+lang+'/light.json',lightKit(lang))
        if(release||rehearsal)continue
        let step=0
        for(const part of parts){
          if(guided&&part.type==='heading')step++
          if(samples.has(part.type))continue
          const deps=[part.ledger,part.dataset,part.id].filter(Boolean)
          const source=Object.fromEntries(deps.map(k=>[k,raw.get(unit)[k]]))
          const markdown=part.id?deps.map(k=>':::'+k).join('\n\n'):(part.type==='heading'?'## ':'')+part.body
          samples.set(part.type,{type:part.type,unit,key,title,step})
          save('content/'+lang+'/examples/'+part.type+'.json',{part,source,markdown})
        }
      }
    }
    save('content/'+lang+'/paths.json',paths(lang))
    save('content/'+lang+'/path-content.json',pathContent(lang))
    save('content/'+lang+'/library.json',materials(join(root,'library'),destination,lang))
    save('content/'+lang+'/browse.json',browse)
    save('content/'+lang+'/catalog.json',catalog)
    publishSearch(lang,catalog,search,(file,data)=>save('content/'+lang+'/find/'+file+'.json',data))
    save('content/'+lang+'/labs.json',search.map(g=>({...g,items:g.items.filter(i=>i.type==='lab')})))
    if(!release&&!rehearsal)save('content/'+lang+'/examples.json',[...samples.values()])
  }
  const docs=join(root,'docs')
  if([...bundle.values()].some(e=>e.pt.index.areas)){packageMaterials(destination,docs);packageLabs(destination,docs)}
  cpSync(join(root,'framework'),join(destination,'framework'),{recursive:true})
  if(rehearsal||release)for(const file of ['gallery','draft'])rmSync(join(destination,'framework',file+'.mjs'))
  writeFileSync(join(destination,'framework/zip.mjs'),read(join(docs,'assets/zip.js'))+'\nexport {kitZip}\n')
  writeFileSync(join(destination,'framework/join.mjs'),read(join(docs,'locale.js'))+'\n'+read(join(docs,'assets/join.js'))+'\nexport {CaseFormat,drawJoin}\n')
  writeFileSync(join(destination,'framework/ingestion-data.mjs'),ingestionData()+'\n')
  writeFileSync(join(destination,'framework/field-labs.mjs'),fieldLabs()+'\n')
  writeFileSync(join(destination,'framework/model-data.mjs'),'export const modelAssets='+JSON.stringify(modelAssets)+'\n')
  writeFileSync(join(destination,'framework/sql-data.mjs'),read(join(docs,'sql/files.js'))+'\nexport {sqlFiles}\nexport const setup='+JSON.stringify(querySetup)+'\n')
  writeFileSync(join(destination,'framework/sql-sources.mjs'),'export function sources(lang,t){\n'+read(join(docs,'sql/lab.js'))+'\nreturn SqlLab\n}\n')
  const art=['porto','observatorio','arquivo'].map(file=>read(join(docs,'assets/'+file+'.js')))
  writeFileSync(join(destination,'framework/art.mjs'),art.join('\n')+'\nexport {portArt,observatoryArt,sqlArt}\n')
  if(bundle.has('applied-python-data/2026.12'))execFileSync('python3',['-I','-B',join(here,'bikes.py'),'--build',join(destination,'content')])
  if(bundle.has('python-foundations/2026.12'))execFileSync('python3',['-I','-B',join(here,'terminal.py'),join(destination,'content')])
  const hashes={}
  for(const language of ['python','sql']){
    const bytes=readFileSync(join(docs,language,'runtime.js'))
    hashes[language]=createHash('sha256').update(bytes).digest('hex')
  }
  writeFileSync(join(destination,'hashes.js'),'const runtimeHashes='+JSON.stringify(hashes)+', authorPreview='+!(release||rehearsal))
  for(const file of ['portal.css','temas.css','appearance.js','assets/icon.svg','assets/open-data.png','assets/farol.js','assets/basket.js','assets/dm-sans.woff2','assets/dm-sans-LICENSE.txt','assets/space-grotesk.woff2','assets/space-grotesk-LICENSE.txt','runtime-cache.js','python/editor.js','sql/editor.js','python/runner.js','sql/runner.js','python/runtime.js','sql/runtime.js'])
    cpSync(join(docs,file),join(destination,file))
  const csp=read(join(here,'policy.html')).trim()
  writeFileSync(join(destination,'index.html'),read(join(here,'index.html')).replace('<!--CSP-->',csp))
  return bundle
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const release=process.argv.includes('--public')
  const destination=process.argv.slice(2).find(x=>!x.startsWith('--'))
  try{
    const bundle=build(destination,undefined,{release,rehearsal:process.argv.includes('--rehearsal')})
    console.log((release?'Pacote público validado · ':'Prévia validada · ')+[...bundle.keys()].join(', ')+' · PT/EN')
  }catch(e){
    console.error(e.message)
    process.exitCode=1
  }
}
