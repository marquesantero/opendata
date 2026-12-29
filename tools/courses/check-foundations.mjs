import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {compileCourse,lesson} from './build.mjs'
import {ledger} from '../../framework/components/loan-desk.mjs'
import {assignments} from '../../framework/components/program.mjs'

const path='courses/python-foundations/2026.12'
const manifest=JSON.parse(readFileSync(path+'/course.json'))
const answers=JSON.parse(readFileSync('tools/courses/foundation-solutions.json'))
const course=compileCourse(path,manifest)
assert.equal(manifest.id,'python-foundations')
assert.equal(manifest.status,'published')
assert.throws(()=>compileCourse(path,{...manifest,chapters:manifest.chapters.slice().reverse()}),/chapters/)
assert.throws(()=>compileCourse(path,{...manifest,chapters:[manifest.chapters[0],manifest.chapters[0]]}),/order/)
assert.throws(()=>compileCourse(path,{...manifest,status:'preview'},{release:true}),/sem aprovação/)
compileCourse(path,manifest,{release:true})
const durations=manifest.chapters.map(()=>0)
manifest.units.forEach((u,i)=>{
  durations[Number(u.id.replace('P','').slice(0,2))-1]+=u.minutes
  assert.deepEqual(u.requires,i?[manifest.units[i-1].id]:[])
})
assert.deepEqual(durations,[120,180,240,300,240,180,240,240,240,240,240,300])
const count=(line,capacity,skip)=>{
  let calls=0,aboard=0
  for(const [size,ticket] of line){
    calls++
    if(!ticket)continue
    if(aboard+size<=capacity)aboard+=size
    else if(!skip)break
  }
  return [calls,aboard,capacity-aboard].join(' ')
}
// The fixtures use simple strings without quotes, matching Python's list display.
const show=values=>'['+values.map(v=>typeof v==='string'?"'"+v+"'":v).join(', ')+']'
const bool=v=>v?'True':'False'
const report=(items,rejected)=>'['+items.slice().sort().map(([k,n])=>"('"+k+"', "+n+")").join(', ')+'] '+show(rejected)
function move(old,action,max){
  if(old===null)return action==='OUT'?[0,true]:[null,false]
  if(action==='IN')return [null,true]
  if(action==='EXT'&&old<max)return [old+1,true]
  return [old,false]
}
const ids=new Set()
let runs=0
for(const lang of ['pt','en']){
  const {index,units}=course[lang]
  assert.equal(index.units.length,55)
  assert.deepEqual(index.chapters.map(c=>index.units.filter(u=>u.chapter===c.code).length),[4,4,5,5,5,4,5,5,4,4,5,5])
  for(const [unit,parts] of Object.entries(units)){
    assert.equal(parts.filter(p=>p.type==='heading').length,3)
    for(const b of parts.filter(p=>p.scenarios)){
      ids.add(unit+'/'+b.id)
      assert(answers[unit+'/'+b.id][lang])
      assert.equal(index.tracking.rules[unit].drafts[b.id],'code')
      if(unit.startsWith('P'))assert.equal(b.starter,'')
      for(const [i,c] of b.scenarios.entries()){
        assert(!assignments(b,i).includes('null'))
        const [a,d,e]=c.values
        let result
        switch(b.id){
          case 'display':result=a-d;break
          case 'timing':result=a-d-e;break
          case 'syntax':case 'name':result=a+'\n'+d;break
          case 'average':result=Number.isInteger(a/d)?(a/d).toFixed(1):a/d;break
          case 'receipt':case 'sale':result=a+' '+(d===''?(lang==='pt'?'REVER':'CHECK'):Number(d)*e);break
          case 'absence':result=(a===null?'True':'False')+' '+(a===''?'True':'False');break
          case 'gate':
            if(unit==='03.01')result=(lang==='pt'?['PULAR','EMBARCAR','PARAR']:['SKIP','BOARD','STOP'])[!a?0:d<=e?1:2]
            else{
              result=0
              for(const [n,ok] of a.filter(g=>g[1])){
                if(ok&&n>d)break
                result+=n
              }
            }
            break
          case 'count':result=a.length+' '+a.reduce((s,n)=>s+n,0);break
          case 'walk':result=a.reduce((s,n)=>s+n,0);break
          case 'boarding':case 'tomorrow':result=count(d,a,b.id==='tomorrow');break
          case 'window':result=show(a.slice(d,d+e));break
          case 'alias':result=show(a)+' '+show([...a,d])+' False';break
          case 'nested':result=show(a[0])+' '+show([a[0][0],a[0][1]+1])+' False';break
          case 'stock':{
            const totals=new Map()
            for(const [key,size] of a)totals.set(key,(totals.get(key)??0)+size)
            result=totals.size+' '+(totals.get(d)??0)
            break
          }
          case 'catalog':result=show([...new Set(a)])+' '+show(a.filter((x,j)=>j!==a.indexOf(x)));break
          case 'balance':result=(a<d?a:a-d)+' '+a;break
          case 'scope':result=a*d+' '+d;break
          case 'register':result=[show([a]),show([d]),show([...e,a]),'True False'].join(' ');break
          case 'policy':result=[a.filter(n=>n%2===0),a.filter(n=>n>=4),a].map(show).join(' ');break
          case 'reserve':case 'limited':{
            const booking=(seats,keep,target,max=Infinity)=>{
              const chosen=[]
              for(const n of a)if(n<=max&&n+keep<=seats&&(!target||target===n)){
                chosen.push(n)
                seats-=n
              }
              return '('+show(chosen)+', '+seats+')'
            }
            if(b.id==='limited'){
              result=booking(d,0,null,2)+'\n'+(e<=Math.min(2,d)?'True':'False')
              break
            }
            result=[booking(d,0),booking(d,1),booking(d,0,e),booking(d,0),show(a)].join('\n')
            break
          }
          case 'diagnose':result=Number(a)*d;break
          case 'lookup':result=({A:3,B:0}[a]??'None')+' 3';break
          case 'convert':result=a===null?'TypeError':Number.isNaN(Number(a))?'None':Number(a);break
          case 'report':{
            const accepted=[],issues=[]
            for(const [j,[,text]] of a.entries()){
              if(text===null){result='TypeError';break}
              if(Number(text)>0)accepted.push(Number(text))
              else issues.push(lang==='pt'?'Linha '+(j+1)+' · quantidade inválida':'Line '+(j+1)+' · invalid quantity')
            }
            result??='('+show(accepted)+', '+show(issues)+')'
            break
          }
          case 'paths':result=a+' '+d+' '+(d.includes('.')?d.slice(d.lastIndexOf('.')):'-');break
          case 'encoding':result=[...a].length+' '+Buffer.byteLength(a)+' True';break
          case 'lines':{
            const lines=a.match(/[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+$/g)??[]
            result='('+lines.length+', '+lines.filter(line=>line.trim()).length+')'
            break
          }
          case 'csvrows':case 'roundtrip':{
            // Manually transcribed records independent of Python's CSV and JSON readers.
            const rows=new Map([
              ['id,name,n\n007,"Lee, Jo",2\n008,Zoë,3\n',["['007', 'Lee, Jo', 2]","['008', 'Zoë', 3]"]],
              ['id,name,n\r\n003,"A\nB",4\r\n',["['003', 'A\\nB', 4]"]],
              ['id,name,n\n',[]],['',[]],['id,name,n\n001,"O""Neil",0',["['001', 'O\"Neil', 0]"]]
            ]).get(a)
            assert(rows)
            result=(b.id==='roundtrip'?'('+rows.length+', '+rows.length+', True)\n':'')+'['+rows.join(', ')+']'
            break
          }
          case 'positive':result=show(a.filter(n=>n>0));break
          case 'cursor':case 'sales':{
            const list=b.id==='cursor'?a:a.filter(n=>n>0)
            result=(list[0]??'None')+' '+show(list.slice(1))+(b.id==='cursor'?' []':'')
            break
          }
          case 'batches':result='['+Array.from({length:Math.ceil(a.length/d)},(_,j)=>show(a.slice(j*d,(j+1)*d))).join(', ')+']';break
          case 'sample':{
            const sales=a.flatMap((n,j)=>n>0?[{n,j}]:[]).slice(0,d)
            result=show(sales.map(s=>s.n))+' '+(!d?0:sales.length<d?a.length:sales.at(-1).j+1)
            break
          }
          case 'imports':result=Math.ceil(a/d);break
          case 'entry':result=(a?(lang==='pt'?'Viagens ':'Trips ')+Math.ceil(d/e)+'\n':'')+Math.ceil(d/e);break
          case 'environment':result=a!==d&&(e>3||e===3&&c.values[3]>=10)?'True':'False';break
          case 'versions':{
            const actual=new Map(a).get('od-fares')
            result=actual===d?'OK':actual??'None'
            break
          }
          case 'preview':result=(d>0&&d<=a?a-d:a)+' 0';break
          case 'record':result=a+' '+d+' '+bool(d===e)+'\nTrue';break
          case 'shelves':{
            const take=d>0&&d<=a,left=take?a-d:a,back=e>0&&left+e<=a
            result=bool(take)+' '+left+' 1\n'+bool(back)+' '+(back?left+e:left)+' 1\nTrue'
            break
          }
          case 'renew':result=show([1,2,1].map(n=>a+Number(a<n)));break
          case 'matrix':result=show(a.flatMap(([n,max,answer],j)=>answer===(d?n<=max:n<max)?[]:[j+1]));break
          case 'boundary':result=bool(a!==0);break
          case 'clock':result=new Date(Date.parse(a+'T00:00:00Z')+d*86400000).toISOString().slice(0,10)+' 1';break
          case 'isolated':result=a===null?'None':show(a.split('\n').map(v=>v.trim()).filter(Boolean));break
          case 'auditlog':{
            const errors=a.flatMap(([,code],i)=>['IN','OUT','EXT'].includes(code)?[]:['WARNING '+(lang==='pt'?'Linha ':'Row ')+(i+1)])
            result=(a.length-errors.length)+' '+show(errors)
            break
          }
          case 'movements':result='True ['+a.trimEnd().split(/\r?\n/).slice(1).map(line=>{
            const [id,action]=line.split(',').map(x=>x.trim())
            return "('"+id+"', '"+action+"')"
          }).join(', ')+']';break
          case 'transition':{
            const [value,ok]=move(a,d,e)
            result='('+(value??'None')+', '+bool(ok)+')'
            break
          }
          case 'publish':result=report(a,d);break
          case 'loans':{
            const state=new Map(),errors=[]
            const frames=ledger(a,d)
            for(const [j,[code,action]] of a.entries()){
              const [value,ok]=move(state.get(code)??null,action,d)
              if(!code||!ok)errors.push(j+1)
              else if(value===null)state.delete(code)
              else state.set(code,value)
              assert.deepEqual(frames[j].active,state)
              assert.deepEqual(frames[j].rejected,errors)
            }
            const final=report([...state],errors)
            result=final+'\n'+final
            break
          }
          case 'handoff':{
            const rows=a?a.split('\n'):[]
            if(rows.at(-1)==='')rows.pop()
            const convert=v=>/^\d+$/.test(v.trim())&&Number(v)>0?Number(v):'None'
            const pairs=rows.slice(0,d).map((v,i)=>'('+(i+1)+', '+convert(v)+')')
            result=convert(e)+'\n['+pairs.join(', ')+']\n'+(d<rows.length?"'"+rows[d]+"'":'None')
            break
          }
          default:assert.fail(b.id)
        }
        assert.equal(String(result),c.expected,unit+'/'+b.id+' '+c.label)
        runs++
      }
    }
  }
}
assert.deepEqual([...ids].sort(),Object.keys(answers).sort())
const {boarding,tomorrow}=JSON.parse(readFileSync(path+'/P03/blocks.json'))
const parse=b=>lesson(':::boarding\n\n:::tomorrow',{boarding:b,tomorrow},'pt')
for(const invalid of [{inputs:{pt:['capacidade','for'],en:['capacity','line']}},{starter:{pt:'x',en:''}},
  {preserve:'true'},{probe:'eval'},{probe:'reserve'},{probe:'constructor'},
  {scenarios:[boarding.scenarios[0],boarding.scenarios[0]]},{from:'tomorrow'},{scenarios:[]}]){
  assert.throws(()=>parse({...boarding,...invalid}))
}
assert.throws(()=>lesson(':::tomorrow',{tomorrow},'en'),/from/)
console.log('Foundations ·',ids.size,'programs,',runs,'expected results checked independently, PT/EN, timing, inputs and draft boundaries OK')
