// Only the course directory needs these facets. IDs stay stable across languages.
const topics={
  logic:['Lógica','Logic'],algorithms:['Algoritmos','Algorithms'],python:['Python','Python'],
  sql:['SQL','SQL'],analysis:['Análise de dados','Data analysis'],engineering:['Engenharia de dados','Data engineering'],
  files:['Arquivos e CSV','Files and CSV'],testing:['Testes','Testing'],pipelines:['Pipelines','Pipelines'],
  modeling:['Modelagem de dados','Data modeling']
}
const levels={
  start:['Sem pré-requisitos','No experience needed'],
  logic:['Noções de lógica','Basic programming logic'],
  python:['Fundamentos de Python','Python fundamentals']
}
export function listing(meta,lang){
  if(meta===undefined)return
  const check=(ok,key)=>{if(!ok)throw Error('listing.'+key)}
  check(meta?.constructor===Object&&Object.keys(meta).sort().join(' ')==='keywords level order situation topics','fields')
  const {level,order,situation,keywords}=meta
  check(Number.isSafeInteger(order)&&order>0,'order')
  const label=(map,id,key)=>{
    check(typeof id==='string'&&Object.hasOwn(map,id),key)
    return [id,map[id][Number(lang==='en')]]
  }
  for(const key of ['situation','keywords']){
    const field=meta[key]
    check(field?.constructor===Object&&Object.keys(field).sort().join(' ')==='en pt',key)
    for(const code of ['pt','en'])check(typeof field[code]==='string'&&field[code].trim(),key+'.'+code)
  }
  check(Array.isArray(meta.topics)&&meta.topics.length&&new Set(meta.topics).size===meta.topics.length,'topics')
  return {level:label(levels,level,'level'),order,situation:situation[lang],keywords:keywords[lang],
    topics:meta.topics.map(id=>label(topics,id,'topics'))}
}
