// A bounded decision list. A rule is a pair of tokens, never executable text.
export const tests=['fits','small','large','valid','missing','both','either','always']
export const actions=['board','wait','close']
export const policies=['space','tickets','queue']
export const limit=6
export const validRule=r=>Array.isArray(r)&&r.length===2&&tests.includes(r[0])&&actions.includes(r[1])
export function validCase(c){
  return c&&typeof c==='object'&&Object.keys(c).sort().join(' ')==='capacity groups'
    &&Number.isInteger(c.capacity)&&c.capacity>=1&&c.capacity<=8
    &&Array.isArray(c.groups)&&c.groups.length<=8
    &&c.groups.every(g=>Array.isArray(g)&&g.length===2&&Number.isInteger(g[0])&&g[0]>=1&&g[0]<=9&&typeof g[1]==='boolean')
}
export function evaluate(test,n,valid,free){
  switch(test){
    case 'fits':return n<=free
    case 'small':return n<free
    case 'large':return n>free
    case 'valid':return valid
    case 'missing':return !valid
    case 'both':return valid&&n<=free
    case 'either':return valid||n<=free
    case 'always':return true
    default:throw Error('Unknown condition')
  }
}
export function trace({capacity,groups},rules){
  let free=capacity,closed=false
  const decisions=[],frames=[]
  function log(kind,i,rule=-1,result=null){
    frames.push({kind,i,rule,result,free,decisions:[...decisions]})
  }
  log('start',-1)
  for(const [i,[n,valid]] of groups.entries()){
    if(closed)break
    log('read',i)
    let action='wait',matched=-1
    for(const [j,[test,then]] of rules.entries()){
      const hit=evaluate(test,n,valid,free)
      log('test',i,j,hit)
      if(hit){matched=j;action=then;break}
    }
    if(action==='board'&&n>free){
      log('overflow',i,matched)
      return frames
    }
    if(action==='board')free-=n
    if(action==='close')closed=true
    decisions.push(action)
    log(action,i,matched)
  }
  log('end',groups.length)
  return frames
}
// Independent policy oracle, deliberately separate from the learner's tests.
export function diagnose(input,rules,policy){
  const frames=trace(input,rules)
  let free=input.capacity
  for(const [i,[n,valid]] of input.groups.entries()){
    const wanted=policy!=='space'&&!valid?'wait':n<=free?'board':policy==='queue'?'close':'wait'
    const at=frames.findIndex(f=>f.i===i&&[...actions,'overflow'].includes(f.kind))
    const actual=frames[at]?.kind
    if(actual!==wanted)return {at,i,free,wanted,actual}
    if(actual==='close')break
    if(actual==='board')free-=n
  }
  return null
}
