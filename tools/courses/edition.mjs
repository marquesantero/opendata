import {readFileSync} from 'node:fs'
import {join} from 'node:path'

export function readJSON(path){
  try{return JSON.parse(readFileSync(path,'utf8'))}
  catch(error){throw Error(path+' · '+error.message)}
}
export function requireField(condition,name){
  if(!condition)throw Error('Confira o campo '+name)
}
export const validId=s=>typeof s==='string'&&/^(?:\d{2}\.\d{2}|P\d{2}|X01)$/.test(s)
const positive=n=>Number.isSafeInteger(n)&&n>0
const nonempty=s=>typeof s==='string'&&s.trim().length>0
function bilingual(value,path){
  for(const k of ['pt','en'])requireField(nonempty(value?.[k]),path+'.'+k)
}
function credits(m,path){
  requireField(Array.isArray(m.authors)&&m.authors.length&&m.authors.every(nonempty),path+'.authors')
  requireField(nonempty(m.license),path+'.license')
}
export function validateEdition(m){
  requireField(m.schema===2,'schema')
  requireField(['preview','review','published'].includes(m.status),'status')
  requireField(typeof m.id==='string'&&/^[a-z][a-z0-9-]*$/.test(m.id),'id')
  requireField(/^\d{4}\.(0[1-9]|1[0-2])$/.test(m.edition),'edition')
  requireField(Array.isArray(m.units)&&m.units.length,'units')
  credits(m,'course')
  for(const key of ['title','goal','prerequisites'])bilingual(m[key],key)
  const ids=new Set()
  for(const [i,u] of m.units.entries()){
    const key='units['+i+']'
    requireField(u?.constructor===Object&&Object.keys(u).sort().join(' ')===(u.workshop===true?'criteria id minutes requires status title workshop':u.guided===true?'criteria guided id minutes requires status title':'criteria id minutes requires status title'),key)
    requireField(validId(u.id)&&!ids.has(u.id),key+'.id')
    requireField(['draft','review','published'].includes(u.status),key+'.status')
    requireField(Array.isArray(u.requires)&&u.requires.every(id=>ids.has(id)),key+'.requires')
    requireField(positive(u.minutes),key+'.minutes')
    bilingual(u.title,key+'.title')
    bilingual(u.criteria,key+'.criteria')
    ids.add(u.id)
  }
  requireField(m.units.reduce((n,u)=>n+u.minutes,0)===m.minutes,'minutes')
  requireField(Array.isArray(m.resources),'resources')
  const refs=new Set()
  for(const [i,r] of m.resources.entries()){
    const key='resources['+i+']'
    requireField(r?.constructor===Object&&Object.keys(r).sort().join(' ')==='authors license ref status',key)
    requireField(typeof r.ref==='string'&&/^[a-z][a-z0-9-]*@[1-9]\d*$/.test(r.ref)&&!refs.has(r.ref),key+'.ref')
    credits(r,key)
    requireField(['draft','review','published'].includes(r.status),key+'.status')
    refs.add(r.ref)
  }
}
export function loadBlocks(path,unit,m,release){
  const blocks=readJSON(join(path,unit,'blocks.json'))
  for(const [id,b] of Object.entries(blocks)){
    if(b?.resource===undefined)continue
    const entry=m.resources.find(r=>r.ref===b.resource)
    requireField(entry&&Object.keys(b).length===1&&(!release||entry.status==='published'),unit+'/blocks.json · '+id+'.resource')
    const data=readJSON(join(path,'shared',entry.ref+'.json'))
    requireField(data?.type==='dataset',entry.ref+'.type')
    blocks[id]=data
  }
  return blocks
}
