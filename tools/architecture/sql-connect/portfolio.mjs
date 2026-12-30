// Only identifiers from the frozen course layout get a slot. User text never enters the wire format.
const blank=()=>({level:1,passed:[],reviewAt:0,completedAt:null,submittedAt:null,drafts:{}})
const valid=ok=>{if(!ok)throw Error('format')}
const stamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const first=(a,b)=>a&&b?Math.min(a,b):a||b||null
export const scope=index=>index.id+'__'+index.edition.replaceAll('.','_')
export function portfolio(layouts){
  const keys=Object.keys(layouts)
  const slots=Object.fromEntries(keys.map(k=>[k,layouts[k].units.map(([id,unit,rule])=>({
    id,unit,rule,activities:[...new Set([...rule.checks,...Object.keys(rule.drafts)])]
  }))]))
  const empty=()=>({units:{},last:null,updated:0})
  function join(key,a=empty(),b=empty()){
    const out=empty(),latest=a.updated>b.updated?a:b
    out.last=latest.last??a.last??b.last
    out.updated=Math.max(a.updated,b.updated)
    for(const {id,rule} of slots[key]){
      const left=a.units[id],right=b.units[id]
      if(!left&&!right)continue
      const u=out.units[id]=blank()
      u.level=Math.max(left?.level||0,right?.level||0)
      u.passed=rule.checks.filter(c=>left?.passed.includes(c)||right?.passed.includes(c))
      u.reviewAt=Math.max(left?.reviewAt||0,right?.reviewAt||0)
      u.completedAt=first(left?.completedAt,right?.completedAt)
      u.submittedAt=first(left?.submittedAt,right?.submittedAt)
      if(u.level<3&&!rule.manual&&rule.required.length&&rule.required.every(c=>u.passed.includes(c))){
        u.level=3
        u.completedAt=out.updated||null
      }
    }
    return out
  }
  function merge(a={},b={}){
    const out={}
    for(const key of keys)if(a[key]||b[key])out[key]=join(key,a[key],b[key])
    return out
  }
  function pack(data){
    const out={}
    for(const [key,study] of Object.entries(data)){
      const list=slots[key]
      const last=list.findIndex(s=>s.id===study.last?.unit)+1
      const activity=last?list[last-1].activities.indexOf(study.last.activity)+1:0
      let levels='',checks='',dates=''
      for(const {id,rule} of list){
        const u=study.units[id]
        levels+=u?.level||0
        for(const check of rule.checks)checks+=u?.passed.includes(check)?'1':'0'
        dates+=(u?.reviewAt||0)+':'+(u?.completedAt||0)+':'+(u?.submittedAt||0)+','
      }
      out[key]={levels,checks,dates,last,activity,updated:study.updated}
    }
    return out
  }
  function unpack(input){
    valid(input?.constructor===Object)
    const out={}
    for(const [key,value] of Object.entries(input)){
      valid(Object.hasOwn(slots,key)&&value?.constructor===Object&&Object.keys(value).length===6)
      const {levels,checks,dates,last,activity,updated}=value,list=slots[key]
      valid(typeof levels==='string'&&levels.length===list.length&&/^[0-3]+$/.test(levels))
      valid(typeof checks==='string'&&/^[01]+$/.test(checks)&&stamp(updated))
      valid(typeof dates==='string'&&dates.length<=list.length*51&&dates.endsWith(','))
      const times=dates.slice(0,-1).split(',')
      valid(times.length===list.length&&Number.isInteger(last)&&last>=0&&last<=list.length)
      valid(Number.isInteger(activity)&&activity>=0&&activity<=(last?list[last-1].activities.length:0))
      const study=out[key]={...empty(),updated}
      let offset=0
      list.forEach(({id,rule},i)=>{
        const level=Number(levels[i])
        const passed=rule.checks.filter(()=>checks[offset++]==='1')
        valid(/^[0-9]{1,16}:[0-9]{1,16}:[0-9]{1,16}$/.test(times[i]))
        const [reviewAt,completedAt,submittedAt]=times[i].split(':').map(Number)
        valid([reviewAt,completedAt,submittedAt].every(stamp))
        valid((!completedAt||level===3)&&(!submittedAt||rule.manual&&level>=2))
        valid((level||!reviewAt)&&(level>=2||!passed.length))
        if(level)study.units[id]={level,passed,reviewAt,completedAt:completedAt||null,submittedAt:submittedAt||null,drafts:{}}
      })
      valid(offset===checks.length&&(!last||levels[last-1]!=='0'))
      if(last)study.last={unit:list[last-1].id,activity:list[last-1].activities[activity-1]??null}
    }
    return out
  }
  function pending(data={},confirmed={}){
    const ids=new Set()
    for(const [key,study] of Object.entries(data)){
      const old=confirmed[key]||empty()
      for(const [id,u] of Object.entries(study.units)){
        if(!same(u,old.units[id])||study.last?.unit===id&&!same(study.last,old.last))
          ids.add(token(key,id))
      }
    }
    return [...ids]
  }
  function token(key,id){
    return key==='data-engineering__2026_12'?id:key+'/'+id
  }
  return {slots,join,merge,pack,unpack,pending,token}
}
