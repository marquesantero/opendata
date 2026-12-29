// Bridge for the fixed Farol components. Course JSON cannot name scripts, set
// HTML or provide a renderer. A fresh instance owns its listeners and state.
import {el,button,link} from './dom.mjs'
import {prepare} from './components/code.mjs'
import {checkpoint} from './progress.mjs'

const styles=['aulas','python','sql','model','ingest','processing','delivery','trust','security','infra','arch','product']
const labels=['stage','pyStep','sqlStep','igStep']
function css(area,signal){
  const names=['grade/grade.css','aulas/aulas.css']
  if(area>=2)for(const n of new Set([...(area>=4?[3]:[]),...(area>=6?[5]:[]),area]))names.push(styles[n-1]+'/course.css')
  return Promise.all(names.map(href=>new Promise((resolve,reject)=>{
    const sheet=el('link')
    sheet.rel='stylesheet'
    sheet.href=href
    sheet.onload=resolve
    sheet.onerror=reject
    signal.addEventListener('abort',()=>{sheet.remove();resolve()},{once:true})
    document.head.append(sheet)
  })))
}

function storage(area,id,lang,memory,step,previous,change){
  const prefix=['open-data.farol.1','open-data.code.v1.','open-data.sql.v1.','open-data.sql.v1.','open-data.ingestion.1.'][Math.min(4,area-1)]
  const stage=prefix+id
  if(step!==undefined){
    if(area===1){
      const state=JSON.parse(memory.get(prefix)||'{}')
      state['stage'+id]=step
      memory.set(prefix,JSON.stringify(state))
    }else memory.set(stage,String(step))
  }
  function slot(key){
    if(!key.startsWith(prefix)||area===1)return
    const name=key.slice(prefix.length)
    if(id==='P02'&&['programa','program-en'].includes(name)||id==='P03'&&name==='report')return 1
    const tag=(area>=5?'draft-':'')+id+'-'
    if(!name.startsWith(tag))return
    const [n,variant]=name.slice(tag.length).split('-')
    if(area>=3&&area<=4&&variant)return
    if(/^[0-3]$/.test(n))return Number(n)
  }
  return {
    getItem(key){
      const n=slot(key)
      const draft=n===undefined?null:previous?.drafts['step-'+(n+1)]?.[lang]
      return memory.get(key)??draft??null
    },
    setItem(key,value){
      memory.set(key,String(value))
      const n=slot(key)
      if(n!==undefined)change(String(value),n)
    },
    removeItem:key=>memory.delete(key)
  }
}

function scopedDocument(main,signal){
  return {
    querySelector:q=>main.querySelector(q),
    getElementById:id=>main.querySelector('#'+CSS.escape(id)),
    createElement:tag=>document.createElement(tag),
    addEventListener:(type,handler)=>main.addEventListener(type,handler,{signal}),
    get activeElement(){return document.activeElement}
  }
}
function stepOf(main){
  return Math.max(0,[...main.querySelectorAll('.pathway button')].findIndex(b=>b.getAttribute('aria-current')==='step'))
}

export async function mountWorkshop({index,unit,part,signal,lang,t,book,profile,memory,base,portalRoot,extra,live}){
  const {id,area}=unit
  if(!Number.isInteger(area)||area<1||area>12||part.area!==area)throw Error('Unknown workshop')
  const project=id.startsWith('P'),support=project||id==='09.05'
  const mode=extra[0]
  const match=/^(?:at-)?step-([1-4])$/.exec(mode)
  const special=mode&&((area===3||area===4)&&['lab','ibge','world'].includes(mode)||id==='05.02'&&mode==='files'||id==='05.03'&&mode==='api'||project&&area>=5&&['labs','servers'].includes(mode))
  if(mode&&!match&&!special)throw Error('Unknown step')
  const standalone=special&&!['api','labs','servers'].includes(mode)
  const [core,module,desk,projects,kits]=await Promise.all([
    import('../workshops/common.mjs'),import('../workshops/'+area+'.mjs'),
    area>=5?import('../workshops/desk.mjs'):null,support?import('../workshops/projects.mjs'):null,
    area>=5?import('../workshops/kits.mjs'):null,css(area,signal),area===2||area>=5?prepare('python/runner.js'):null,area>=3?prepare('sql/runner.js'):null
  ])
  if(signal.aborted)return
  const main=el('div','workshopShell')
  const root='#/'+lang+'/',portal=portalRoot+root
  const href=root+'courses/'+index.id+'/'+index.edition
  const top=el('div','workshopTop',link('← '+index.title,href,'returnLink'),el('span','',index.areas[area-1].title+' · '+id))
  const progress=el('span','workshopProgress')
  progress.setAttribute('role','status')
  const footer=el('div','workshopFoot')
  const before=book?.snapshot().units[id]
  const acquired=new Set(before?.passed??[]),required=part.checks.length?part.checks:['reflection']
  let active=false,ready=false
  const status=()=>{
    const done=required.filter(k=>acquired.has(k)).length
    progress.textContent=standalone?t('Prática livre','Free practice'):before?.level===3||done===required.length?t('Concluído','Completed'):
      required.length===1?t('1 verificação pendente','1 check left'):t(done+' de '+required.length+' verificações',done+' of '+required.length+' checks')
  }
  function record({credit,passed=false,draft,step=stepOf(main)}={}){
    if(!ready||!active||standalone||signal.aborted)return
    if(passed&&credit)acquired.add(credit)
    book?.record({unit:id,activity:'step-'+(step+1),credit,passed,lang,draft})
    status()
  }
  const facade=book?{
    workbench:(currency,apply)=>checkpoint(profile,index,currency,apply),
    due:key=>book.snapshot().units[key]?.reviewAt??0,
    schedule:(key,when)=>{if(!signal.aborted&&key===id)book.review(id,when)}
  }:null
  const Learning={
    get book(){return signal.aborted?null:facade},
    labNotice:()=>t('Baixe os arquivos que quiser guardar antes de sair.','Download any files you want to keep before leaving.'),
    mark:key=>{if(key===id)record()},
    assess(key,part){
      const credit=String(part)
      return passed=>{if(key===id&&required.includes(credit))record({credit,passed:!!passed})}
    }
  }
  const grade=Object.fromEntries(index.areas.map(a=>[a.key,{units:index.units.filter(u=>u.area===a.number).map(u=>({
    id:u.id,requires:u.requires,pt:[u.reference?.title??u.title],en:[u.reference?.title??u.title]
  }))}]))
  const route={
    get hash(){return root+'grade/'+id+(special&&window.location.hash.endsWith('/'+mode)?'/'+mode:'')},
    set hash(value){window.location.hash=value}
  }
  const env={main,document:scopedDocument(main,signal),location:route,Learning,render,lang:Number(lang==='en'),t,
    url:k=>k==='grade'?base.slice(0,-1):k.startsWith('grade/')?base+k.slice(6):portal+k,portalRepo:'https://github.com/marquesantero/opendata',
    sessionStorage:storage(area,id,lang,memory,match?Number(match[1])-1:undefined,before,(draft,step)=>record({draft,step}))}
  if(area===2||area>=5){
    env.PythonRunner={...PythonRunner,launch(task,notify){
      const cancel=PythonRunner.launch({...task,english:lang==='en'},e=>{if(!signal.aborted)notify(e)})
      signal.addEventListener('abort',cancel,{once:true})
      return cancel
    }}
    signal.addEventListener('abort',()=>PythonRunner.release(),{once:true})
  }
  if(area>=3)signal.addEventListener('abort',()=>SqlEngine.stop(),{once:true})
  const common=core.common(env,grade)
  const shared=desk?.desk(env,common,kits.kits(env))
  const component=module.workshop(env,common,shared)
  const additions=projects?.projects(env,common,shared??component)
  function guide(){
    const travel=main.querySelector('.travel')
    if(!travel)return
    if(!part.checks.length&&!standalone&&stepOf(main)===3){
      const finish=button(t('Conferi minha resposta','I reviewed my answer'),()=>{
        record({credit:'reflection',passed:true})
        finish.disabled=true
      },'btn')
      finish.disabled=acquired.has('reflection')||before?.level===3
      travel.before(el('div','reflection',el('p','',part.criteria),finish))
    }
    const details=el('details','material workshopNotes',el('summary','',t('Objetivo e critérios','Goal and criteria')))
    for(const text of [part.goal,part.practice,part.challenge,part.criteria])details.append(el('p','',text))
    for(const code of part.previous)details.append(link(t('Pré-requisito · ','Prerequisite · ')+code,base+code,'portalLink'))
    for(const code of unit.recommended??[])details.append(link(t('Revisão opcional · ','Optional refresher · ')+code,base+code,'portalLink'))
    for(const module of unit.notebooks??[])details.append(link(module.title+' · '+module.code,root+'library/'+module.id,'portalLink'))
    travel.after(details)
  }
  function render(){
    if(signal.aborted)return
    ready=false
    // Only a reviewed component produces this markup, including its escaping
    // of user data. Keep course and account labels outside this boundary.
    const html=component.course.page(id,'')
    const tree=new DOMParser().parseFromString(html,'text/html')
    main.replaceChildren(...tree.body.childNodes)
    component.course.mount?.()
    additions?.Review.mount(id)
    additions?.Field.mount(id)
    if(id==='08.06'||id==='11.05')component.extra.mount()
    guide()
    for(const a of main.querySelectorAll('a[href]')){
      if(a.getAttribute('href')===base.slice(0,-1))a.href=href
      if(a.getAttribute('href').startsWith(portalRoot)){a.target='_blank';a.rel='noopener noreferrer'}
    }
    ready=true
    status()
  }
  for(const event of ['input','change','click'])main.addEventListener(event,e=>{
    if(e.target.closest('a'))return
    active=true
    const button=e.target.closest('button')
    const n=button&&labels.map(key=>button.dataset[key]).find(v=>v!==undefined)
    if(n!=null&&!standalone){
      history.replaceState(null,'',base+id+'/step-'+(Number(n)+1))
      record({step:Number(n)})
    }
    // An experiment counts as a visit, never as a correct answer.
    if(n==null&&button?.closest('.activity')&&button.hasAttribute('aria-pressed')&&!standalone)record()
    if(area===1&&button)queueMicrotask(()=>{
      if(!signal.aborted&&!main.querySelector('.workshopNotes'))guide()
    })
  },{capture:true,signal})
  render()
  if(book&&!standalone)top.append(live)
  top.append(progress)
  const original=link(t('Abrir versão de referência ↗','Open reference version ↗'),portal+'grade/'+id,'portalLink')
  original.target='_blank'
  original.rel='noopener noreferrer'
  footer.append(original,link(t('Ver o curso →','Course outline →'),href,'portalLink'))
  return el('div','workshopUnit',top,main,footer)
}

// P05 uses the guided replay renderer and the same independent review and
// downloadable field labs as the other projects.
export async function projectPractice({index,lang,t,signal,base,memory}){
  const [projects,kits]=await Promise.all([import('../workshops/projects.mjs'),import('../workshops/kits.mjs'),css(1,signal)])
  if(signal.aborted)return
  const main=el('div','study projectPractice',el('article'))
  const env={main,document:scopedDocument(main,signal),lang:Number(lang==='en'),t,
    Learning:{book:null},portalRepo:'https://github.com/marquesantero/opendata',location:window.location,
    url:k=>base+k.slice(6),sessionStorage:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}}
  const support=kits.kits(env)
  const relatedUnit=id=>{
    const unit=index.units.find(u=>u.id===id)
    return unit?link(id+' · '+unit.title,base+id).outerHTML:''
  }
  const tools=projects.projects(env,{...support,relatedUnit},support)
  tools.Review.mount('P05')
  tools.Field.mount('P05')
  return main
}
