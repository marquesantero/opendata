import {readFileSync,writeFileSync,mkdirSync,readdirSync,cpSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {registry} from '../../framework/registry.mjs'

const here=dirname(fileURLToPath(import.meta.url)), root=resolve(here,'../..')
const languages=['pt','en']
const read=f=>readFileSync(f,'utf8')
const json=f=>JSON.parse(read(f))
function expect(value,message){if(!value)throw Error(message)}
function fields(obj,names){
  const keys=names.split(' ').sort()
  expect(obj&&obj.constructor===Object&&JSON.stringify(Object.keys(obj).sort())===JSON.stringify(keys),'Campos esperados: '+names)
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
  note:'body',reveal:'title body',choice:'title options correct',number:'title expected hint feedback',
  order:'title items hint feedback',receipt:'store orders',dataset:'title columns rows',
  python:'title starter hint feedback expected',sql:'title starter hint feedback dataset expected'
}
function activity(id,source,lang){
  const type=source?.type
  expect(slug(id)&&registry.has(type)&&Object.hasOwn(shape,type),'Componente inválido: '+id)
  fields(source,'type '+shape[type])
  const b={...source,id}
  for(const key of ['title','body','hint','feedback','store'])if(key in b)b[key]=local(b[key],lang)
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
  const parts=markdown.trim().split(/\r?\n\s*\n/).map(paragraph=>{
    const line=paragraph.trim()
    if(line.startsWith(':::')){
      const id=line.slice(3)
      expect(!used.has(id)&&Object.hasOwn(blocks,id),'Atividade ausente ou duplicada: '+id)
      used.add(id)
      return activity(id,blocks[id],lang)
    }
    expect(!line.includes(':::')&&!/^#(?!# )/m.test(line),'Separe os blocos com uma linha vazia')
    if(line.startsWith('## '))return {type:'heading',body:line.slice(3)}
    return {type:'text',body:line.replace(/\s*\n/g,' ')}
  })
  expect(used.size===Object.keys(blocks).length,'Atividade sem referência')
  for(const b of parts.filter(part=>part.type==='sql')){
    const table=parts.find(part=>part.type==='dataset'&&part.id===b.dataset)
    const name=v=>/^[a-z][a-z0-9_]*$/.test(v)
    expect(table&&name(table.id)&&table.columns.every(name)&&new Set(table.columns).size===table.columns.length,'Tabela SQL incompatível')
    const literal=v=>typeof v==='number'?String(v):"'" + v.replaceAll("'","''") + "'"
    const values=table.rows.map(row=>'('+row.map(literal).join(',')+')')
    b.setup='CREATE TABLE "'+table.id+'" AS SELECT * FROM (VALUES '+values.join(',')+') AS t('+table.columns.map(v=>'"'+v+'"').join(',')+');'
  }
  return parts
}

export function compileCourse(source,manifest){
  const m=manifest
  fields(m,'schema id edition status title goal prerequisites minutes units')
  expect(m.schema===1&&slug(m.id)&&/^\d{4}\.\d{2}$/.test(m.edition)&&m.status==='preview'&&list(m.units),'Manifesto de prévia inválido')
  expect(Number.isSafeInteger(m.minutes)&&m.minutes>0,'Duração inválida')
  const result={},ids=new Set()
  for(const u of m.units){
    fields(u,'id title requires')
    expect(text(u.id)&&/^(?:\d{2}\.\d{2}|P\d{2})$/.test(u.id)&&!ids.has(u.id),'Unidade inválida ou repetida')
    expect(Array.isArray(u.requires)&&u.requires.every(v=>ids.has(v)),'Pré-requisito ausente ou fora de ordem')
    ids.add(u.id)
  }
  for(const lang of languages){
    const index={...m,title:local(m.title,lang),goal:local(m.goal,lang),prerequisites:local(m.prerequisites,lang),
      units:m.units.map(u=>({...u,title:local(u.title,lang)}))}
    const units={}
    for(const {id} of m.units){
      try{
        units[id]=lesson(read(join(source,id,lang+'.md')),json(join(source,id,'blocks.json')),lang)
        const keys=parts=>parts.map(b=>b.id||b.type)
        if(lang==='en')expect(JSON.stringify(keys(units[id]))===JSON.stringify(keys(result.pt.units[id])),'Estrutura PT/EN diferente')
      }catch(error){throw Error(m.id+'/'+m.edition+'/'+id+'/'+lang+': '+error.message)}
    }
    result[lang]={index,units}
  }
  return result
}

export function build(destination,source=join(root,'courses')){
  const bundle=new Map()
  for(const course of readdirSync(source).sort()){
    for(const version of readdirSync(join(source,course)).sort()){
      const path=join(source,course,version),m=json(join(path,'course.json'))
      expect(m.id===course&&m.edition===version,'Diretório incompatível com o manifesto')
      bundle.set(course+'/'+version,compileCourse(path,m))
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
    const catalog=[]
    for(const [key,entry] of bundle){
      const {index,units}=entry[lang]
      const {id,edition,title,goal,minutes}=index
      catalog.push({id,edition,title,goal,minutes})
      save('content/'+lang+'/'+key+'/index.json',index)
      for(const [unit,parts] of Object.entries(units))save('content/'+lang+'/'+key+'/'+unit+'.json',parts)
    }
    save('content/'+lang+'/catalog.json',catalog)
  }
  const docs=join(root,'docs')
  cpSync(join(root,'framework'),join(destination,'framework'),{recursive:true})
  const hashes={}
  for(const language of ['python','sql']){
    const bytes=readFileSync(join(docs,language,'runtime.js'))
    hashes[language]=createHash('sha256').update(bytes).digest('hex')
  }
  writeFileSync(join(destination,'hashes.js'),'const runtimeHashes='+JSON.stringify(hashes))
  for(const file of ['portal.css','temas.css','appearance.js','assets/icon.svg','assets/farol.js','assets/dm-sans.woff2','assets/space-grotesk.woff2','runtime-cache.js','python/runner.js','sql/runner.js','python/runtime.js','sql/runtime.js'])
    cpSync(join(docs,file),join(destination,file))
  const csp=read(join(docs,'navegacao.html')).match(/<meta http-equiv="Content-Security-Policy"[^>]+>/)[0]
  writeFileSync(join(destination,'index.html'),read(join(here,'index.html')).replace('<!--CSP-->',csp.replace(/connect-src [^;]+;/,"connect-src 'self' blob:;")))
  return bundle
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const bundle=build(process.argv[2])
  console.log('Prévia validada · '+[...bundle.keys()].join(', ')+' · PT/EN')
}
