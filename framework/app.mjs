import {waterfront} from './bikes.mjs'
import {ticketOffice} from './ticket-office.mjs'
import {sandbox,examples,owner,getBook,account,accountPage,startStep} from './study.mjs'
import {markResumed} from './progress.mjs'
import {registry} from './registry.mjs'
import {el,link,button} from './dom.mjs'

const header=document.querySelector('header'),main=document.querySelector('main')
const sessions=new Map()
const indexes=new Map()
let controller
const policies=['terms','privacy','licenses']
function footer(lang,t,route){
  const labels=[t('Termos de uso','Terms of use'),t('Privacidade','Privacy'),t('Licenças','Licenses')]
  const links=el('div','policyLinks')
  for(const [i,topic] of policies.entries()){
    const a=link(labels[i],'#/'+lang+'/'+topic)
    if(route===topic)a.setAttribute('aria-current','page')
    links.append(a)
  }
  const external=(label,path='')=>{
    const a=link(label+' ↗','https://github.com/marquesantero/opendata'+path)
    a.target='_blank'
    a.rel='noopener noreferrer'
    a.setAttribute('aria-label',label+t(' (nova aba)',' (new tab)'))
    return a
  }
  links.append(external(t('Sobre o projeto','About the project'),'/blob/main/'+t('README.pt.md','README.md')),
    external(t('Contribuir','Contribute'),'/blob/main/CONTRIBUTING.md'))
  const repo=external('GitHub')
  document.querySelector('.siteFooter').replaceChildren(
    el('span','','© 2026 Open Data'),links,repo)
}
function navigation(lang,t){
  const logo=el('img')
  logo.src='assets/icon.svg'
  logo.alt=''
  const brand=link('Open Data','#/'+lang,'logo')
  brand.prepend(logo)
  if(!location.hash.split('/')[2]||location.hash.split('/')[2]==='home')brand.setAttribute('aria-current','page')
  // The shared illustration contains only fixed theme labels and SVG assets.
  const theme=new DOMParser().parseFromString(appearance.control(t),'text/html').body.firstElementChild
  const languages=el('div','lang')
  for(const code of ['en','pt']){
    const control=button(code.toUpperCase(),()=>{location.hash='#/'+code+location.hash.split('/').slice(2).map(v=>'/'+v).join('')})
    control.dataset.lang=code
    control.setAttribute('aria-label',code==='en'?'EN · English':'PT · Português')
    control.setAttribute('aria-pressed',String(code===lang))
    languages.append(control)
  }
  const jump=document.querySelector('.jump')
  jump.textContent=t('Pular para o conteúdo','Skip to content')
  jump.onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()}
  const nav=el('nav','destinations')
  nav.setAttribute('aria-label',t('Principal','Main'))
  const route=location.hash.split('?')[0].split('/')[2]
  footer(lang,t,route)
  for(const [key,title] of [['courses',t('Cursos','Courses')],['learning',t('Meu aprendizado','My learning')],['lab',t('Laboratório','Lab')],['library',t('Biblioteca','Library')]]){
    const item=link(title,'#/'+lang+'/'+key)
    if(key===route||key==='courses'&&/^\d{4}\./.test(location.hash.split('/')[3]))item.setAttribute('aria-current','page')
    nav.append(item)
  }
  const search=link('','#/'+lang+'/search','lookup search')
  const label=route==='courses'&&!location.hash.split('?')[0].split('/')[3]?t('Buscar aulas','Find lessons'):t('Buscar','Search')
  search.setAttribute('aria-label',label)
  search.append(el('span','',label),el('kbd','','/'))
  if(route==='library'){
    search.href='#/'+lang+'/library'
    search.onclick=event=>{
      const field=main.querySelector('.library input')
      if(field){event.preventDefault();field.focus()}
    }
  }
  header.replaceChildren(brand,nav,el('div','tools',search,theme,languages))
  appearance.apply()
  if(authorPreview)header.insertBefore(link(t('Componentes','Components'),'#/'+lang+'/@blocks/chart','galleryLink'),header.lastChild)
}
function sidebar(index,unit,base,t,lang,illustration){
  const art=el('div','shore')
  // These illustrations are trusted local SVGs.
  art.append(new DOMParser().parseFromString(index.id==='applied-python-data'?waterfront():index.id==='python-foundations'?ticketOffice:illustration??coast(),'image/svg+xml').documentElement)
  const rail=el('aside','rail',art,link(index.title,'#/'+lang+'/courses/'+index.id+'/'+index.edition,'courseName'))
  const nav=el('nav','lessons')
  nav.setAttribute('aria-label',t('Práticas','Practice'))
  const active=index.units.find(u=>u.id===unit)
  const chapter=index.chapters?.find(c=>c.code===active.chapter)
  if(chapter)rail.append(el('p','chapterName',chapter.code+' · '+chapter.title))
  const list=chapter?index.units.filter(u=>u.chapter===active.chapter):active.area?index.units.filter(u=>u.area===active.area||active.area===1&&u.id==='X01'):active.id==='X01'?index.units.filter(u=>u.area===1||u.id==='X01'):index.units
  for(const u of list){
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
  if(active.area&&active.area<=5)rail.append(link(t('Ver no mapa','Show on map'),'#/'+lang+'/courses/map/area-'+index.areas[active.area-1].key,'portalLink mapLink'))
  return rail
}

// Guest drafts may be copied into a fresh editor on sign-in. Never copy an
// account's answers or draft text back to a guest or to the next account.
const transferred=new WeakSet()
function changeAccount(previous){
  const [,,course,edition,unit]=location.hash.split('?')[0].split('/')
  if(previous===undefined)sessions.clear()
  else for(const [scope,values] of [...sessions]){
    const key=JSON.parse(scope)
    if(key[0])sessions.delete(scope)
    else if(!previous&&owner()&&key.length===4&&key[1]===course&&key[2]===edition&&key[3]===unit&&!transferred.has(values)){
      // Carry only the current guest editor into the first account that signs in.
      transferred.add(values)
      const text=[...values].filter(([,item])=>typeof item?.source==='string')
      if(text.length)sessions.set(JSON.stringify([owner(),...key.slice(1)]),new Map(text.map(([id,{source}])=>[id,{source}])))
    }
  }
  render()
}

async function render(reuse){
  controller?.abort()
  controller=new AbortController()
  const {signal}=controller
  const [,language,course,edition,unit,...extra]=location.hash.split('?')[0].split('/')
  const lang=language==='pt'?'pt':'en'
  const t=(pt,en)=>lang==='en'?en:pt
  if(course==='library'&&edition!==undefined){
    // Old notebook and path bookmarks now open the materials shelf.
    location.replace('#/'+lang+'/library')
    return
  }
  document.documentElement.lang=t('pt-BR','en')
  navigation(lang,t)
  main.replaceChildren(el('p','',t('Carregando…','Loading…')))
  main.setAttribute('aria-busy','true')
  async function load(path,cache=false,requestSignal=signal){
    const key=lang+'/'+path
    if(cache&&indexes.has(key))return indexes.get(key)
    const response=await fetch('content/'+lang+'/'+path+'.json',{signal:requestSignal,credentials:'omit',redirect:'error',mode:'same-origin'})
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
    if(policies.includes(course)){
      const {legalPage}=await import('./legal.mjs')
      if(signal.aborted)return
      const page=legalPage(course,t,sandbox)
      main.replaceChildren(page)
      accountPage({page,route:course,edition,lang,t,signal,rerender:()=>render()})
      document.title=page.querySelector('h1').textContent+' · Open Data'
      return
    }
    const catalog=await load(examples?'demo':'catalog',true)
    if(signal.aborted)return
    if(course!=='search'){
      const show=async()=>{
        const {openSearch}=await import('./search.mjs')
        openSearch({lang,t,signal,catalog,load})
      }
      const launch=event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
        event.preventDefault()
        show()
      }
      if(course!=='library')header.querySelector('.lookup').onclick=launch
      if(history.state?.lookup?.modal&&history.state.lookup.hash===location.hash)show()
    }else header.querySelector('.lookup').onclick=event=>{event.preventDefault();main.querySelector('.finder input')?.focus()}
    const entry=catalog.find(c=>c.id===course&&c.edition===edition)
    if(!entry&&[undefined,'','home','courses','learning','library','lab','search'].includes(course)){
      const {directory}=await import('./catalog.mjs')
      if(signal.aborted)return
      if(sandbox){
        const controls=account({lang,t,signal,catalog,reset:changeAccount})
        header.querySelector('.tools').append(controls.trigger)
      }
      const page=await directory({lang,t,signal,catalog,load,route:course||'home',edition,unit,extra})
      if(signal.aborted)return
      for(const a of page.querySelectorAll('a[href]')){
        if(a.hasAttribute('download')||a.getAttribute('href').startsWith('#'))continue
        a.target='_blank'
        a.rel='noopener noreferrer'
        a.title=t('Abre em outra aba','Opens in a new tab')
      }
      main.replaceChildren(page)
      accountPage({page,route:course||'home',edition,lang,t,signal,rerender:()=>render()})
      document.title=page.querySelector('h1').textContent+' · Open Data'
      if(course==='search')page.querySelector('input').focus()
      return
    }
    if(!entry||extra.length>1||(!course&&(edition||unit)))throw Error('Course unavailable')
    const prefix=entry.id+'/'+entry.edition+'/'
    const index=await load(prefix+'index',true)
    if(unit==='resume'){
      const saved=await getBook(index)
      if(signal.aborted)return
      const last=saved?.snapshot().last
      const target=last?.unit&&index.units.find(u=>u.progressKey===last.unit)
      if(target){
        try{await markResumed(owner(),index,last)}catch{ /* The saved position remains usable. */ }
        if(signal.aborted)return
      }
      const suffix=target&&last.activity?'/at-'+last.activity:''
      location.replace('#/'+lang+'/'+prefix+(target??index.units[0]).id+suffix)
      return
    }
    const pos=unit?index.units.findIndex(u=>u.id===unit):0
    if(pos<0)throw Error('Unit unavailable')
    const current=index.units[pos]
    const base='#/'+lang+'/'+prefix
    const parts=Array.isArray(reuse)?reuse:await load(prefix+current.id)
    if(signal.aborted)return
    const ingestion=current.area===5?await import('./components/ingestion-labs.mjs'):null
    const modeling=current.area===4?(await import('./model-data.mjs')).modelAssets:null
    if(signal.aborted)return
    const simulation=parts.find(b=>b.type==='engineering')
    const lab=simulation?await (await registry.get('engineering')()).prepare(simulation,signal):null
    if(signal.aborted)return
    const rail=sidebar(index,current.id,base,t,lang,modeling?.art??ingestion?.art??lab?.art)
    const article=el('article','lesson',el('h1','',current.title))
    const book=await getBook(index)
    if(signal.aborted)return
    const unitKey=current.progressKey
    const savedUnits=book?.snapshot().units
    const previous=savedUnits?.[unitKey]
    const session=JSON.stringify([owner(),entry.id,entry.edition,unitKey??current.id])
    let live
    if(sandbox&&index.tracking){
      const controls=account({book,index,unit:current,base,lang,t,signal,catalog,
        reset:changeAccount,
        resume(){location.hash=base+'resume'}})
      header.querySelector('.tools').append(controls.trigger)
      live=controls.live
      if(book&&rail){
        rail.querySelector('.notice').textContent=controls.notice??t('Perfil de teste · '+owner()+'. Progresso local por curso e edição.','Test profile · '+owner()+'. Progress is local to this course and edition.')
        article.append(controls.live)
      }
    }
    if(ingestion&&extra[0]==='files'){
      const key=JSON.stringify([owner(),entry.id,entry.edition,'ingestion',lang])
      if(!sessions.has(key))sessions.set(key,new Map())
      const lab=await ingestion.fileLab({index,book,profile:owner(),lang,t,signal,base,id:current.id,memory:sessions.get(key)})
      if(signal.aborted)return
      main.replaceChildren(el('div','layout',rail,lab))
      document.title=lab.querySelector('h1').textContent+' · Open Data'
      return
    }
    if(ingestion&&current.id==='05.03'&&extra[0]==='api')extra[0]='step-4'
    const projectLab=current.area>=5&&current.id.startsWith('P')&&['labs','servers'].includes(extra[0])
    const sqlLab=(current.area===3||modeling)&&['lab','world','ibge'].includes(extra[0])
    if(sqlLab){
      const {openLab}=await import('./components/sql-labs.mjs')
      if(signal.aborted)return
      const key=JSON.stringify([owner(),entry.id,entry.edition,'sql-labs',current.area,lang])
      if(!sessions.has(key))sessions.set(key,new Map())
      const lab=await openLab(extra[0],{lang,t,signal,modeling,href:base+current.id,memory:sessions.get(key)})
      if(signal.aborted)return
      main.replaceChildren(el('div','layout',rail,lab))
      document.title=lab.querySelector('h1').textContent+' · Open Data'
      return
    }
    if(!sessions.has(session))sessions.set(session,new Map())
    const records=sessions.get(session)
    const steps=[]
    for(const block of parts){
      if(block.seedUnit){
        const key=block.id+':'+lang
        const scope=JSON.stringify([owner(),entry.id,entry.edition,block.seedUnit])
        const seed=sessions.get(scope)?.get(key)?.source??savedUnits?.[block.seedUnit]?.drafts[block.id]?.[lang]
        if(!records.has(key)&&previous?.drafts[block.id]?.[lang]===undefined&&seed!==undefined){
          records.set(key,{source:seed,seeded:true})
        }
      }
      if(!steps.length||current.guided&&block.type==='heading')steps.push([])
      steps.at(-1).push(block)
    }
    if(extra.length&&!projectLab){
      const match=/^step-([1-9][0-9]*)$/.exec(extra[0])
      const target=/^at-([a-z][a-z0-9-]*)$/.exec(extra[0])
      const requested=target?steps.findIndex(blocks=>blocks.some(b=>b.id===target[1])):match&&current.guided?Number(match[1])-1:-1
      if(!steps[requested])throw Error('Step unavailable')
      records.set('@step',requested)
    }
    const step=records.get('@step')??0
    const shown=steps[step]
    const modules=await Promise.all(shown.map(b=>registry.get(b.type)()))
    if(signal.aborted)return
    const checks=parts.filter(b=>b.assessed||['choice','number','order','sql','python','compare'].includes(b.type))
    const count=el('span','')
    function recordKey(b){
      const separate=b.type==='engineering'||b.type==='ingest'||b.draft||b.kind||b.type==='sandbox'||b.scenarios||['collection','desk','python','sql','logic','algorithm'].includes(b.type)
      return separate?b.id+':'+lang:b.id
    }
    const earned=new Set(previous?.passed??[])
    const passed=b=>earned.has(b.id)||records.get(recordKey(b))?.passed
    const picker=el('select')
    const diagnosis=entry.id==='python-foundations'&&current.id==='01.01'&&step===2?el('section','startAdvice'):null
    function update(){
      if(diagnosis){
        const gap=checks.find(b=>!passed(b))
        const path={balance:'01.03',stop:'03.03',transfer:'P04'}[gap?.id]
        const more=path&&catalog.find(c=>c.id==='logic'&&c.edition===entry.edition)
        diagnosis.replaceChildren(el('strong','',t('Seu próximo passo','Where to go next')),
          el('p','',gap?t('Se quiser praticar antes de escrever código, reveja a decisão que ficou em aberto. Você também pode seguir para a próxima aula.','For more practice before writing code, revisit the decision you still need to check. You can also go straight to the next lesson.'):t('Você acompanhou o saldo e adaptou a regra. Agora vamos escrever a primeira instrução em Python.','You tracked the balance and adapted the rule. Now let’s write your first Python instruction.')))
        if(more)diagnosis.append(link(t('Praticar em Lógica · ','Practice in Programming Logic · ')+path,'#/'+lang+'/logic/'+more.edition+'/'+path,'portalLink'))
      }
      const n=checks.filter(passed).length
      count.textContent=t(n+' de '+checks.length+' desafios resolvidos',n+' of '+checks.length+' challenges solved')
      if(checks.length===1)count.textContent=t(n?'Desafio resolvido':'1 desafio para resolver',n?'Challenge solved':'1 challenge to solve')
      count.hidden=!checks.length
      if(current.guided)steps.forEach((blocks,i)=>{
        const tasks=blocks.filter(b=>checks.includes(b))
        const done=tasks.length&&tasks.every(passed)
        picker.options[i].textContent=(done?'✓ ':'')+(i+1)+' · '+blocks[0].body
      })
    }
    function openStep(i){
      history.replaceState(null,'',base+current.id+'/step-'+(i+1))
      startStep(index,unitKey)
      records.set('@step',i)
      render(parts)
    }
    if(current.guided){
      picker.setAttribute('aria-label',t('Etapa da aula','Lesson step'))
      steps.forEach((_,i)=>picker.add(new Option('',String(i))))
      picker.value=String(step)
      picker.onchange=()=>openStep(Number(picker.value))
      const track=el('div','stepTrack')
      for(let i=0;i<steps.length;i++)track.append(el('span',i===step?'here':i<step?'earlier':''))
      article.append(el('div','stepBar',picker,el('span','',t('Etapa ','Step ')+(step+1)+' / '+steps.length),track))
    }
    const execution={}
    if(simulation){
      const scope=JSON.stringify([owner(),entry.id,entry.edition,'engineering',current.area,lang])
      if(!sessions.has(scope))sessions.set(scope,new Map())
      execution.evidence=sessions.get(scope)
    }
    shown.forEach((block,i)=>{
      const key=recordKey(block)
      if(block.id&&!records.has(key)){
        const seed=block.from?(records.get(block.from+':'+lang)?.source??previous?.drafts[block.from]?.[lang]):undefined
        const draft=previous?.drafts[block.id]?.[lang]??seed
        records.set(key,typeof draft==='string'?{source:draft}:{})
      }
      if(block.shared){
        const original=records.get(block.shared+':'+lang)?.source??previous?.drafts[block.shared]?.[lang]
        if(records.get(key)?.source!==original)records.set(key,{source:original})
      }
      const state=records.get(key)
      if(block.preset==='handoff'&&previous?.drafts[block.id]?.[lang])state[lang]??=previous.drafts[block.id][lang]
      let mounting=true
      const context={lang,t,signal,state,records,openStep,execution,base,index,current,prepared:lab,completed:passed(block),
        draftFor:id=>records.get(id+':'+lang)?.source??previous?.drafts[id]?.[lang],course:index.id,edition:index.edition,report(pass,options={}){
        if(signal.aborted)return
        const paired=!block.assessed&&block.pair
        const credit=paired||block.id
        const target=paired?records.get(paired+':'+lang):state
        if(target)target.passed=pass
        if(block.shared&&state.source!==undefined){
          const original=block.shared+':'+lang
          if(records.get(original)?.source!==state.source)records.set(original,{source:state.source})
        }
        if(book&&!mounting){
          if(pass)earned.add(credit)
          const draft=block.preset==='handoff'?Array.from({length:4},(_,n)=>state[lang][n]??''):state.source
          book.record({unit:unitKey,activity:block.id,lang,draft,passed:pass,submit:options.submit})
        }
        update()
      }}
      const node=modules[i].mount(block,context)
      mounting=false
      if(block.id)node.dataset.activity=block.id
      article.append(node)
    })
    update()
    const bottom=el('div','paging',count)
    const next=current.id==='X01'?null:index.units[pos+1]
    if(step)bottom.prepend(button(t('← Voltar','← Back'),()=>openStep(step-1),'backStep'))
    if(step+1<steps.length)bottom.append(button(t('Continuar →','Continue →'),()=>openStep(step+1),'btn'))
    else if(next)bottom.append(link(next.title+' →',base+next.id,'btn'))
    else bottom.append(link(t('Ver o curso','Course outline'),'#/'+lang+'/courses/'+prefix.slice(0,-1),'btn'))
    const ref=current.reference
    if(ref){
      const related=(label,id)=>link(label,base+id,'portalLink')
      const details=el('details','reveal',el('summary','',t('Para praticar e revisar','Practice and review')))
      for(const value of [ref.goal,ref.practice,ref.challenge,ref.criteria])details.append(el('p','',value))
      for(const id of ref.previous)details.append(related(t('Antes desta aula · ','Before this lesson · ')+id,id))
      if(ref.next)details.append(related(ref.next.id+' · '+ref.next.title,ref.next.id))
      article.append(details)
    }
    if(execution.note)article.append(execution.note)
    if(execution.resources)article.append(execution.resources)
    if(ingestion)article.append(ingestion.guide({base,id:current.id,lang,t}))
    if(current.area===3||modeling){
      const {links,guide}=await import('./components/sql-labs.mjs')
      if(signal.aborted)return
      article.append(links(base+current.id,lang,t),guide(t))
    }
    if(current.area===2){
      const {guide}=await import('./components/program-guide.mjs')
      if(signal.aborted)return
      article.append(guide(base,t))
    }
    if(current.area===1){
      const files=el('details','reveal',el('summary','',t('Arquivos da loja para praticar fora do site','Store files for offline practice')),
        el('p','',t('Os dados da Farol são fictícios. Você pode fazer tudo aqui ou abrir os arquivos em um editor de texto. Em um CSV, cada linha é um registro e, nestes arquivos, a vírgula separa as colunas. Se usar uma planilha, importe store_id como texto.','Farol data is fictional. Work here or open the files in a text editor. Each CSV line is a record. In these files, commas separate columns. If using a spreadsheet, import store_id as text.')))
      for(const name of ['orders.csv','items.csv']){
        const a=link('↓ '+name,'caso/'+name,'portalLink')
        a.download=name
        files.append(a)
      }
      article.append(files)
    }
    if(diagnosis)article.append(diagnosis)
    article.append(bottom)
    if(catalog.length>1){
      const select=el('select')
      select.setAttribute('aria-label',t('Curso','Course'))
      for(const c of catalog)select.add(new Option(c.title+' · '+c.edition,c.id+'/'+c.edition))
      select.value=entry.id+'/'+entry.edition
      select.onchange=()=>{location.hash='#/'+lang+'/'+select.value}
      rail.prepend(select)
    }
    const scenarios=parts.find(b=>b.review?.samples)?.review
    if(scenarios){
      const {review}=await import('./components/review.mjs')
      if(signal.aborted)return
      const key='@review:'+lang
      if(!records.has(key))records.set(key,{})
      article.append(review(scenarios,{base,t,index,state:records.get(key)}))
    }
    if(current.area>=5&&(current.id.startsWith('P')||['08.06','09.05','11.05'].includes(current.id))){
      const {practice}=await import('./engineering/practice.mjs')
      if(signal.aborted)return
      await practice({article,key:current.id,lang,t,signal,base,records})
      if(signal.aborted)return
    }
    main.replaceChildren(el('div','layout',rail,article))
    document.title=current.title+' · '+index.title+' · Open Data'
  }catch(error){
    if(signal.aborted)return
    if(sandbox)console.warn(error.message)
    document.title=t('Prática indisponível','Practice unavailable')+' · Open Data'
    main.replaceChildren(el('h1','',t('Não conseguimos abrir a prática.','We couldn’t load the activity.')),
      button(t('Tentar novamente','Retry'),()=>location.reload(),'btn'),link(t('Voltar ao início','Back to the start'),'#/'+lang))
  }finally{
    if(!signal.aborted){
      main.removeAttribute('aria-busy')
      document.querySelector('.routeName').textContent=document.title
      if(!document.querySelector('dialog[open],header [aria-expanded=true]')&&!main.contains(document.activeElement))main.focus({preventScroll:true})
      const lab=['labs','servers'].includes(extra[0])&&main.querySelector('.labAccess')
      const area=course==='courses'&&edition==='map'&&unit&&document.getElementById(unit)
      if(area&&main.contains(area)){
        area.querySelector('summary')?.focus({preventScroll:true})
        area.scrollIntoView({block:'start'})
      }else if(lab){
        lab.querySelector('[data-mode][aria-pressed=true]')?.focus({preventScroll:true})
        lab.scrollIntoView({block:'start'})
      }else scrollTo(0,0)
    }
  }
}
window.addEventListener('keydown',event=>{
  if(event.key!=='/'||event.altKey||event.metaKey||event.ctrlKey||document.querySelector('dialog[open]')||
     event.target.closest('input,select,textarea,[contenteditable]'))return
  event.preventDefault()
  const field=main.querySelector('.finder input')
  if(field)field.focus()
  else header.querySelector('.lookup').click()
})
window.addEventListener('hashchange',render)
render()
