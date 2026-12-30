// Isolated scheduler checks with a fake clock. No SDK, browser, account or network.
import assert from 'node:assert/strict'
import {autosave} from './autosave.mjs'

globalThis.window=new EventTarget()
globalThis.document=new EventTarget()
let now=1000,next=0
const tasks=new Map()
Date.now=()=>now
globalThis.setTimeout=(fn,delay)=>{
  const id=++next
  tasks.set(id,{at:now+delay,fn})
  return id
}
globalThis.clearTimeout=id=>tasks.delete(id)
async function advance(ms){
  const end=now+ms
  while(tasks.size){
    const [id,{at,fn}]=[...tasks].sort((a,b)=>a[1].at-b[1].at)[0]
    if(at>end)break
    tasks.delete(id)
    now=at
    await fn()
  }
  now=end
}
function fixture(){
  let pending=false,watch,fail='',count=0
  const states=[]
  const book={pending:()=>pending,temporary:()=>false}
  globalThis.pilotSession={book}
  const study={
    active:()=>true,emulated:true,watch:fn=>{watch=fn},
    availableAt:async()=>now+900000,
    async sync(){
      count++
      if(fail)throw Error(fail)
      pending=false
      return 'synced'
    }
  }
  const save=autosave(study,key=>states.push(key))
  return {save,edit(){pending=true;watch()},fail(code){fail=code},
    last:()=>states.at(-1),count:()=>count}
}
const a=fixture()
await a.save.flush()
assert.equal(a.count(),1)
for(let i=0;i<44;i++){a.edit();await advance(1000)}
assert.equal(a.count(),1)
await advance(1000)
assert.equal(a.count(),2)
a.fail('unavailable')
a.edit()
await advance(8000)
assert.equal(a.last(),'retrying')
await advance(899999)
assert.equal(a.count(),3)
await advance(1)
assert.equal(a.last(),'unavailable')
assert.equal(tasks.size,0)
a.fail('')
await a.save.flush()
assert.equal(a.last(),'synced')
a.edit()
a.save.stop()
await advance(900000)
assert.equal(a.count(),5)
assert.equal(tasks.size,0)

const b=fixture()
b.fail('restricted')
await b.save.flush()
b.edit()
window.dispatchEvent(new Event('online'))
await advance(86400000)
assert.equal(b.count(),1)
assert.equal(b.last(),'restricted')
b.save.stop()
console.log('Autosave OK · batch deadline, one bounded retry, manual recovery, sign-out and revoked access')
