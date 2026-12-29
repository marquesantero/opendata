// Closed instruction set. Neither programs nor drafts contain executable source.
export const tasks=['inspect','count','first','group']
export const variables=['pos','run']
export const expressions=['zero','one','pos','next','run','more','start']
export const conditions=['inside','free','taken','enough']
export const maxLines=24,maxDepth=3,maxSteps=120
export const validRow=row=>typeof row==='string'&&/^[.#]{1,8}$/.test(row)
export function validProgram(program){
  let n=0
  function list(nodes,depth){
    if(!Array.isArray(nodes)||depth>maxDepth)return false
    return nodes.every(node=>{
      if(!Array.isArray(node)||++n>maxLines)return false
      const [op,a,b,c]=node
      if(op==='set')return node.length===3&&variables.includes(a)&&expressions.includes(b)
      if(op==='return')return node.length===2&&expressions.includes(a)
      if(op==='while')return node.length===3&&conditions.includes(a)&&list(b,depth+1)
      return op==='if'&&node.length===4&&conditions.includes(a)&&list(b,depth+1)&&list(c,depth+1)
    })
  }
  return list(program,0)
}
export function lines(program){
  const map=new Map()
  function visit(nodes){
    for(const node of nodes){
      map.set(node,map.size+1)
      if(node[0]==='if'||node[0]==='while')visit(node[2])
      if(node[0]==='if')visit(node[3])
    }
  }
  visit(program)
  return map
}
export function execute(program,row,need){
  if(!validProgram(program)||!validRow(row)||!Number.isInteger(need)||need<1||need>4)throw Error('Invalid algorithm input')
  const ids=lines(program)
  const frames=[],seen=new Map(),memory={pos:null,run:null}
  let stopped=false
  function push(kind,line,value=null){
    frames.push({kind,line,value,...memory})
    if(['cycle','limit','bounds','unset','return','missing'].includes(kind))stopped=true
  }
  push('begin',0)
  function read(key,line){
    const value=memory[key]
    if(value===null)push('unset',line,key)
    return value
  }
  function expression(name,line){
    switch(name){
      case 'zero':return 0
      case 'one':return 1
      case 'pos':return read('pos',line)
      case 'next':return read('pos',line)+1
      case 'run':return read('run',line)
      case 'more':return read('run',line)+1
      case 'start':{
        const pos=read('pos',line)
        return stopped?null:pos-read('run',line)+1
      }
    }
  }
  function test(name,line){
    if(name==='enough')return read('run',line)>=need
    const pos=read('pos',line)
    if(stopped)return
    const inside=pos>=1&&pos<=row.length
    if(name==='inside')return inside
    if(!inside){push('bounds',line,pos);return}
    return row[pos-1]===(name==='free'?'.':'#')
  }
  function walk(nodes){
    for(const node of nodes){
      const [op,a,b,c]=node,line=ids.get(node)
      do{
        if(frames.length>maxSteps){push('limit',line);return}
        // Each instruction has a unique static continuation. Same line and
        // registers on an immutable input imply the same future execution.
        const key=[line,memory.pos,memory.run].join('/')
        if(seen.has(key)){push('cycle',line,seen.get(key));return}
        seen.set(key,frames.length)
        if(op==='set'||op==='return'){
          const result=expression(op==='set'?b:a,line)
          if(stopped)return
          if(op==='set')memory[a]=result
          push(op,line,result)
        }else{
          const hit=test(a,line)
          if(stopped)return
          push(op,line,hit)
          if(op==='while'&&!hit)break
          walk(hit?b:c)
        }
        if(stopped)return
      }while(op==='while')
    }
  }
  walk(program)
  if(!stopped)push('missing',0)
  return frames
}
export function expected(task,row,need){
  if(task==='inspect')return Number(row[0]==='.')
  if(task==='count')return row.split('.').length-1
  return row.indexOf('.'.repeat(task==='first'?1:need))+1
}
export function* cases(task){
  for(let length=1;length<=8;length++){
    for(let bits=0;bits<2**length;bits++){
      const row=Array.from({length},(_,i)=>bits&(1<<i)?'#':'.').join('')
      for(let need=1;need<=(task==='group'?4:1);need++)yield {row,need}
    }
  }
}
export function check(program,task){
  let tested=0
  for(const {row,need} of cases(task)){
    const last=execute(program,row,need).at(-1),answer=expected(task,row,need)
    tested++
    if(last.kind!=='return'||last.value!==answer)return {tested,row,need,answer,last}
  }
  return {tested}
}
