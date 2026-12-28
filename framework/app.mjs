import {registry} from './registry.mjs'
import {el,link,button} from './dom.mjs'

const header=document.querySelector('header'),main=document.querySelector('main')
const sessions=new Map()
const indexes=new Map()
let controller
function navigation(lang,t){
  const logo=el('img')
  logo.src='assets/icon.svg'
  logo.alt=''
  const brand=link('Open Data','#/'+lang,'logo')
  brand.prepend(logo)
  const theme=el('select')
  theme.setAttribute('aria-label',t('Tema','Theme'))
  for(const [key,text] of [['light',t('Claro','Light')],['dark',t('Escuro','Dark')],['pink',t('Rosa','Pink')]])
    theme.add(new Option(text,key))
  theme.value=document.documentElement.dataset.theme
  theme.onchange=()=>appearance.choose(theme.value)
  const languages=el('div','lang')
  for(const code of ['pt','en']){
    const control=button(code.toUpperCase(),()=>{location.hash='#/'+code+location.hash.split('/').slice(2).map(v=>'/'+v).join('')})
    control.setAttribute('aria-pressed',String(code===lang))
    languages.append(control)
  }
  header.replaceChildren(brand,el('span','preview',t('Prévia do curso','Course preview')),el('div','tools',theme,languages))
  if(authorPreview)header.insertBefore(link(t('Componentes','Components'),'#/'+lang+'/@blocks/chart','galleryLink'),header.lastChild)
}
function sidebar(index,unit,base,t){
  const art=el('div','shore')
  // The lighthouse is a fixed, trusted illustration from the portal.
  art.append(new DOMParser().parseFromString(coast(),'image/svg+xml').documentElement)
  const rail=el('aside','rail',art,el('strong','courseName',index.title))
  const nav=el('nav','lessons')
  nav.setAttribute('aria-label',t('Práticas','Practice'))
  for(const u of index.units){
    const a=link(u.title,base+u.id)
    a.prepend(el('span','',u.id))
    if(u.id===unit)a.setAttribute('aria-current','page')
    nav.append(a)
  }
  const toggle=button(t('Ver práticas','Show practice'),()=>{
    const expanded=toggle.getAttribute('aria-expanded')!=='true'
    toggle.setAttribute('aria-expanded',String(expanded))
    toggle.textContent=expanded?t('Fechar','Close'):t('Ver práticas','Show practice')
  },'expand')
  toggle.setAttribute('aria-expanded','false')
  nav.id='lesson-menu'
  toggle.setAttribute('aria-controls',nav.id)
  rail.append(toggle,nav,el('p','notice',t('Suas tentativas ficam nesta página até você recarregá-la.','Your attempts stay on this page until you reload it.')))
  const u=index.units.find(u=>u.id===unit)
  if(u.criteria)rail.append(el('details','goals',el('summary','',t('Objetivo','Goal')+' · '+u.minutes+' min'),el('p','',u.criteria)))
  return rail
}

async function render(){
  controller?.abort()
  controller=new AbortController()
  const {signal}=controller
  const [,language,course,edition,unit,...extra]=location.hash.split('/')
  const lang=language==='en'?'en':'pt'
  const t=(pt,en)=>lang==='en'?en:pt
  document.documentElement.lang=t('pt-BR','en')
  navigation(lang,t)
  main.replaceChildren(el('p','',t('Abrindo a prática…','Loading practice…')))
  main.setAttribute('aria-busy','true')
  async function load(path,cache=false){
    const key=lang+'/'+path
    if(cache&&indexes.has(key))return indexes.get(key)
    const response=await fetch('content/'+lang+'/'+path+'.json',{signal,credentials:'omit',redirect:'error',mode:'same-origin'})
    if(!response.ok)throw Error('Content unavailable')
    const value=await response.json()
    if(cache)indexes.set(key,value)
    return value
  }
  try{
    if(course==='@blocks'&&authorPreview){
      const {gallery}=await import('./gallery.mjs')
      const demo=await gallery({type:edition,lang,t,signal,load})
      if(!signal.aborted)main.replaceChildren(demo)
      return
    }
    const catalog=await load('catalog',true)
    const entry=course?catalog.find(c=>c.id===course&&c.edition===edition):catalog[0]
    if(!entry||extra.length||(!course&&(edition||unit)))throw Error('Course unavailable')
    const prefix=entry.id+'/'+entry.edition+'/'
    const index=await load(prefix+'index',true)
    const pos=unit?index.units.findIndex(u=>u.id===unit):0
    if(pos<0)throw Error('Unit unavailable')
    const current=index.units[pos]
    const base='#/'+lang+'/'+prefix
    const parts=await load(prefix+current.id)
    const modules=await Promise.all(parts.map(b=>registry.get(b.type)()))
    if(signal.aborted)return
    const rail=sidebar(index,current.id,base,t)
    const article=el('article','lesson',el('h1','',current.title))
    const session=JSON.stringify([entry.id,entry.edition,current.id])
    if(!sessions.has(session))sessions.set(session,new Map())
    const records=sessions.get(session)
    const checks=parts.filter(b=>['choice','number','order','sql','python','compare'].includes(b.type))
    const count=el('span','')
    function update(){
      const n=checks.filter(b=>records.get(b.id)?.passed).length
      count.textContent=t(n+' de '+checks.length+' desafios resolvidos',n+' of '+checks.length+' challenges solved')
      if(checks.length===1)count.textContent=t(n?'Desafio resolvido':'1 desafio para resolver',n?'Challenge solved':'1 challenge to solve')
      count.hidden=!checks.length
    }
    parts.forEach((block,i)=>{
      if(block.id&&!records.has(block.id))records.set(block.id,{})
      const state=records.get(block.id)
      const context={lang,t,signal,state,report(pass){if(!signal.aborted){state.passed=pass;update()}}}
      const node=modules[i].mount(block,context)
      if(block.id)node.dataset.activity=block.id
      article.append(node)
    })
    update()
    const bottom=el('div','paging',count)
    const next=index.units[pos+1]
    if(next)bottom.append(link(next.title+' →',base+next.id,'btn'))
    else bottom.append(link(t('Voltar ao início','Back to the start'),base+index.units[0].id,'btn'))
    article.append(bottom)
    if(catalog.length>1){
      const select=el('select')
      select.setAttribute('aria-label',t('Curso','Course'))
      for(const c of catalog)select.add(new Option(c.title+' · '+c.edition,c.id+'/'+c.edition))
      select.value=entry.id+'/'+entry.edition
      select.onchange=()=>{location.hash='#/'+lang+'/'+select.value}
      rail.prepend(select)
    }
    main.replaceChildren(el('div','layout',rail,article))
    document.title=current.title+' · '+index.title+' · Open Data'
  }catch(error){
    if(signal.aborted)return
    document.title=t('Prática indisponível','Practice unavailable')+' · Open Data'
    main.replaceChildren(el('h1','',t('Não conseguimos abrir a prática.','We couldn’t load the activity.')),
      button(t('Tentar novamente','Retry'),render,'btn'),link(t('Voltar ao início','Back to the start'),'#/'+lang))
  }finally{
    if(!signal.aborted){
      main.removeAttribute('aria-busy')
      main.focus({preventScroll:true})
      scrollTo(0,0)
    }
  }
}
window.addEventListener('hashchange',render)
render()
