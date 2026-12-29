// Codes identify physical copies. Positions are one-based arrival numbers.
export const modes=['find','tally','compare','order']
export const validCodes=(list,max=8)=>Array.isArray(list)&&list.length<=max&&list.every(n=>Number.isInteger(n)&&n>=10&&n<=99)
export function parseCodes(text,max=8){
  if(!text.trim())return []
  if(!/^\s*\d{2}(?:(?:\s*,\s*|\s+)\d{2})*\s*$/.test(text))return null
  const codes=text.trim().split(/[\s,]+/).map(Number)
  return validCodes(codes,max)?codes:null
}
export function validCollection({mode,codes,queries}){
  return modes.includes(mode)&&validCodes(codes)&&validCodes(queries,5)&&
    (mode==='compare'?queries.length>0:queries.length===(mode==='find'?1:0))
}
export function ordered(codes,sort){
  const list=codes.map((code,i)=>({code,arrival:i+1}))
  return sort?list.sort((a,b)=>a.code-b.code||a.arrival-b.arrival):list
}
// A read of the input and a lookup in the index are deliberately separate counters.
export function runCollection({mode,codes,queries},sort=false){
  const items=ordered(codes,mode==='order'&&sort)
  const log=[],index=new Map(),answers=[]
  let reads=0,lookups=0,duplicate=null
  function record(kind,i=-1,q=-1,found=null){
    log.push({kind,i,q,found,reads,lookups,duplicate,answers:[...answers],
      entries:Array.from(index,([code,entry])=>({code,...entry}))})
  }
  record('start')
  if(mode==='find'||mode==='compare'){
    for(const [q,target] of queries.entries()){
      let found=0
      for(const [i,item] of items.entries()){
        reads++
        if(item.code===target)found=item.arrival
        if(found||i===items.length-1)answers.push(found)
        record('scan',i,q,found)
        if(found)break
      }
      if(!items.length){answers.push(0);record('empty',-1,q,0)}
    }
    if(mode==='find')return {items,log}
  }
  for(const [i,item] of items.entries()){
    const previous=index.get(item.code)
    index.set(item.code,{first:previous?.first??item.arrival,count:(previous?.count??0)+1})
    if(previous&&!duplicate)duplicate={code:item.code,arrival:item.arrival,position:i+1}
    record(previous?'again':'new',i)
  }
  if(mode==='compare'){
    for(const [q,code] of queries.entries()){
      const found=index.get(code)?.first??0
      lookups++
      record('lookup',-1,q,found)
    }
  }
  if(!items.length&&mode!=='compare')record('empty')
  return {items,log}
}
export function validDesk({mode,roster,arrivals,other}){
  if(!['audit','transfer'].includes(mode)||![roster,arrivals,other].every(a=>validCodes(a)&&a.length))return false
  const unique=new Set(roster)
  if(unique.size!==roster.length||arrivals.join()===other.join()||[...arrivals].sort().join()!==[...other].sort().join())return false
  const a=reconcile(roster,arrivals),b=reconcile(roster,other)
  if(mode==='transfer')return a.accepted.length>2&&a.accepted.slice(0,2).join()!==b.accepted.slice(0,2).join()
  return a.missing.length>0&&a.kinds.includes('outside')&&a.kinds.includes('repeat')&&a.firstRepeat!==b.firstRepeat
}
export function reconcile(roster,arrivals){
  const seen=new Set(),eligible=new Set(roster)
  let firstRepeat=null
  const kinds=arrivals.map(code=>{
    if(!eligible.has(code))return 'outside'
    if(seen.has(code)){firstRepeat??=code;return 'repeat'}
    seen.add(code)
    return 'accept'
  })
  return {kinds,accepted:[...seen],missing:roster.filter(n=>!seen.has(n)),firstRepeat}
}
