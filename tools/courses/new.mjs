import {writeFileSync,renameSync,mkdirSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {validId,readJSON} from './edition.mjs'
import {compileCourse} from './build.mjs'
import {registry} from '../../framework/registry.mjs'

const encode=data=>JSON.stringify(data,null,2)+'\n'
export function createUnit(folder,id,type='choice'){
  if(!validId(id)||!registry.has(type))throw Error('Use um ID como 04.01 ou P02 e um tipo do registro.')
  const file=join(folder,'course.json')
  const m=readJSON(file)
  if(m.status==='published')throw Error('Abra uma edição de prévia antes de editar.')
  if(m.units.some(unit=>unit.id===id))throw Error('Unidade já existente: '+id)
  const course=compileCourse(folder,m)
  const blocks={}
  const body={}
  for(const lang of ['pt','en']){
    const {units}=course[lang]
    const ref=Object.keys(units).find(key=>units[key].some(part=>part.type===type))
    if(!ref)throw Error('Tipo sem exemplo nesta edição. Consulte a galeria.')
    const sample=units[ref].find(b=>b.type===type)
    const ids=[sample.dataset,sample.ledger,sample.id].filter(Boolean)
    for(const key of ids)blocks[key]=readJSON(join(folder,ref,'blocks.json'))[key]
    body[lang]=ids.length?ids.map(key=>':::'+key).join('\n\n'):(type==='heading'?'## ':'')+sample.body
  }
  const unit={id,title:{pt:'Nova prática',en:'New practice'},requires:[],status:'draft',minutes:5,
    criteria:{pt:'Descreva a decisão que o aluno deve conseguir tomar.',en:'Describe the decision a learner should be able to make.'}}
  const path=join(folder,id),next=file+'.'+process.pid+'.tmp'
  mkdirSync(path)
  try{
    for(const lang of ['pt','en'])writeFileSync(join(path,lang+'.md'),body[lang]+'\n')
    writeFileSync(join(path,'blocks.json'),encode(blocks))
    m.units.push(unit)
    m.minutes+=unit.minutes
    compileCourse(folder,m)
    writeFileSync(next,encode(m),{flag:'wx'})
    renameSync(next,file)
  }catch(e){
    rmSync(path,{recursive:true,force:true})
    rmSync(next,{force:true})
    throw e
  }
  return path
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [, ,folder,id,type]=process.argv
  if(!folder||!id)throw Error('node tools/courses/new.mjs courses/data-engineering/2026.12 04.01 chart')
  console.log('Rascunho criado em '+createUnit(folder,id,type))
}
