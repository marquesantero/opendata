import {template} from '../engineering/template.mjs'
import {el,button,styleSheet,link} from '../dom.mjs'
import {prepare as loadScript} from './scripts.mjs'
import {fieldLabs} from '../field-labs.mjs'
import {skillGuide} from '../engineering/guide.mjs'
import {download} from './lab.mjs'
import {mount as python} from './file-program.mjs'
import {sqlDesk} from './ingest.mjs'
import {details,listing,table,prose} from './query-results.mjs'

const modules={
  processing:()=>import('../engineering/processing.mjs'),
  delivery:()=>import('../engineering/delivery.mjs'),
  trust:()=>import('../engineering/trust.mjs'),
  security:()=>import('../engineering/security.mjs'),
  infra:()=>import('../engineering/infra.mjs'),
  arch:()=>import('../engineering/arch.mjs'),
  product:()=>import('../engineering/product.mjs')
}
export async function prepare(b,signal){
  const styles=['grade/grade.css','aulas/aulas.css','ingest/course.css','framework/engineering/'+b.name+'.css']
  const [area]=await Promise.all([modules[b.name](),...styles.map(path=>styleSheet(path,signal)),
    ...(['trust','product'].includes(b.name)?[loadScript('python/runner.js')]:[])])
  return area
}

export function mount(b,ctx){
  const {lang,t,state,signal,prepared:area,base,index,execution}=ctx
  const en=Number(lang==='en')
  const evidence=execution?.evidence??new Map()
  const get=(key,fallback='')=>evidence.get(key)??fallback
  const set=(key,value)=>{if(!signal.aborted)evidence.set(key,value)}
  const courseLink=key=>base+key
  const relatedUnit=key=>{
    const title=index?.units.find(u=>u.id===key)?.title
    return link(title?key+' · '+title:key,courseLink(key),'portalLink').outerHTML
  }
  const {LabAccess}=fieldLabs(t,en,k=>base+k.slice(6),location)
  const lab=area.create({lang:en,t,courseLink,relatedUnit,LabAccess,
    projectTitle:ctx.current?.title,skillGuide:(key,kind)=>skillGuide(t,relatedUnit,key,kind),
    table:(columns,rows)=>table({columns,rows},t).outerHTML,
    PythonRunner:{launch:(task,notify)=>PythonRunner.launch({...task,english:!!en},e=>{if(!signal.aborted)notify(e)})}})
  const d=lab.initialize(b,get,state)
  const wrapper=el('div','engineering '+area.style)
  const box=el('div','workshop')
  const host=el('div','igPanel')
  const {before,after}=lab.resources(d)
  // Only the registered modules produce HTML. Learner input stays in controls
  // or is rendered through the shared table builder and text nodes.
  wrapper.replaceChildren(template(before))
  const links=el('div','engineering resources '+area.style)
  links.replaceChildren(template(after))
  if(execution)execution.resources=links
  if(b.memo)set(b.memo+en,state.source??get(b.memo+en))
  function credit(){
    if(b.delivery)ctx.report(host.querySelector('[data-accepted]')?.dataset.accepted==='true')
  }
  function draw(){
    if(signal.aborted)return
    host.replaceChildren(template(lab.panel(d,get)??''))
    credit()
  }
  if(b.memo){
    const input=Object.assign(el('textarea'),{value:state.source??'',rows:5,maxLength:5000})
    input.oninput=()=>{
      state.source=input.value
      set(b.memo+en,input.value)
      if(b.delivery)draw()
      else ctx.report(false)
    }
    const note=el('label','benchField',t('Suas anotações','Your notes'),input)
    if(b.delivery||!execution)box.append(note)
    else execution.note=note
  }
  if(b.panel){
    wrapper.append(host)
    draw()
    lab.mount(host,d,get,set,draw)
    if(b.delivery)host.addEventListener('input',credit,{signal})
    signal.addEventListener('abort',()=>{d.request?.abort();d.cancel?.();d.state.busy=false},{once:true})
  }
  if(wrapper.childNodes.length)box.append(wrapper)
  if(b.kind){
    const files=lab.files(get)
    for(const name of b.files??[])box.append(details(name,listing(files[name]),download(name,files[name])))
    const report=pass=>{
      if(signal.aborted)return
      const source=state.source??b.starter
      set('draft-'+d.id,source)
      if(b.unit==='P08')lab.verify(d,source,pass,set,draw)
      if(b.unit==='P06'){set('proc-audit',pass&&lab.ready(get)?source:'');draw()}
      if(b.unit==='P07'){set('ops-pass',pass&&lab.ready(get)?source:'');draw()}
      ctx.report(pass&&b.assessed)
    }
    const task={...b,assessed:true}
    if(b.kind==='python')box.append(python({...task,files,args:[],outputs:[],script:t('programa.py','program.py')},{...ctx,report}))
    else box.append(sqlDesk(task,{...ctx,report},()=>({files:lab.files(get)})))
  }else box.append(details(t('Dica','Hint'),prose(b.hint)))
  if(b.reflection){
    const done=button(t('Conferi minha resposta','I reviewed my answer'),()=>{ctx.report(true);done.disabled=true},'btn')
    done.disabled=!!ctx.completed
    box.append(el('div','reflection',el('p','',ctx.current.criteria),done))
  }
  return box
}
