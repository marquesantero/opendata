import {curriculum} from './syllabus.mjs'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

// Fixed portal sources only. Course files never supply executable code or URLs.
const read=name=>readFileSync(new URL('../../docs/'+name+'.js',import.meta.url),'utf8')
const {tracks,Study}=runInNewContext(
  ['curriculo','grade/edition','grade/study'].map(read).join('\n;')+'\n;({tracks,Study})')
export function paths(lang){
  const n=Number(lang==='en')
  return Object.entries(tracks).map(([id,row])=>({id,title:row[n],goal:row[2+n],
    units:Study.short[id].map(code=>({id:code,title:curriculum.get(code)[lang][0]}))}))
}

export function describe(index){
  const {id,edition,title,goal,minutes,units}=index
  const extras=units.filter(u=>u.id==='X01').length
  const projects=units.filter(u=>u.id.startsWith('P')&&(!u.progressKey||u.id===u.progressKey)).length
  const graded=units.filter(u=>u.area)
  const hours=graded.length&&graded.every(u=>u.range)?[0,1].map(i=>Math.round(graded.reduce((n,u)=>n+u.range[i],0)/60)):undefined
  const optional=graded.filter(u=>u.optional).length
  return {id,edition,title,goal,minutes,hours,projects,extras,optional:optional||undefined,lessons:units.length-projects-extras-optional}
}
export function discover(index,units,save){
  const {id,edition}=index
  const items=[]
  for(const {id:unit,title,progressKey,optional} of index.units){
    items.push({unit,title,progressKey:progressKey??unit,optional:optional||undefined,type:unit==='X01'?'practice':unit.startsWith('P')?'project':'lesson'})
    for(const b of units[unit]){
      // Only self-contained activities. Handoff requires evidence from earlier steps.
      if(!b.title||!(b.kind||['sql','python','algorithm','collection','desk'].includes(b.type)||b.preset==='incident'||b.type==='logic'&&b.assessed))continue
      const tool=b.kind||b.type
      items.push({unit,title:b.title,type:'lab',activity:b.id,tool})
      save(id+'/'+edition+'/labs/'+unit+'-'+b.id,b)
    }
  }
  return {id,edition,items}
}
