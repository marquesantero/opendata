import {waterfront} from './bikes.mjs'
import {kinds,toolNames,normalize as norm} from './search-index.mjs'
import {ticketOffice} from './ticket-office.mjs'
import {el,link,button,styleSheet} from './dom.mjs'
import {sandbox,examples,owner,shelf,getBook} from './study.mjs'
import {ferry} from './ferry.mjs'
import {observatoryArt,portArt,sqlArt} from './art.mjs'
import {registry} from './registry.mjs'

let catalogReturn
const key=c=>c.id+'/'+c.edition

const scene=(art,align='xMidYMid')=>{
  const source=art.includes('xmlns=')?art:art.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
  // Trusted portal illustrations only. Course content is rendered as text.
  const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement
  svg.setAttribute('preserveAspectRatio',align+' slice')
  return el('div','landscape',svg)
}
function latest(catalog){
  const map=new Map()
  for(const c of catalog){
    const prev=map.get(c.id)
    if(!prev||(!c.demo&&prev.demo)||!!prev.demo===!!c.demo&&prev.edition<c.edition)map.set(c.id,c)
  }
  return [...map.values()]
}
const artwork=c=>c.id==='data-engineering'?portArt:c.id==='analytics'?observatoryArt:c.id==='logic'?ferry():c.id==='applied-python-data'?waterfront():c.id==='python-foundations'?ticketOffice:sqlArt
function panel(title,body,art,level='h1'){
  return el('div','panorama',el('div','intro',el(level,'',title),el('p','',body)),scene(art))
}
function line(title,meta,url,tag=''){
  const a=link('',url,'listing')
  if(tag)a.append(el('span','kind',tag))
  a.append(el('span','subject',el('strong','',title),el('small','',meta)),el('span','direction','→'))
  return a
}

export async function directory({lang,t,signal,catalog,load,route,edition,unit,extra}){
  const tools=toolNames(t)
  const toolName=type=>tools[type]
  const root='#/'+lang+'/'
  const page=el('section','directory')
  const courses=latest(catalog)
  const labIndex=()=>load(examples?'demo-labs':'labs',true)
  const detail=c=>root+'courses/'+key(c)
  const label=kinds(t)
  const time=minutes=>[minutes>=60?Math.floor(minutes/60)+' h':'',minutes%60?minutes%60+' min':''].filter(Boolean).join(' ')
  const duration=c=>[c.lessons+' '+t(c.lessons===1?'aula':'aulas',c.lessons===1?'lesson':'lessons'),
    c.projects?c.projects+' '+t(c.projects===1?'projeto':'projetos',c.projects===1?'project':'projects'):'',c.optional?c.optional+t(' aulas opcionais',' optional lessons'):'',c.extras?c.extras+t(c.extras===1?' prática extra':' práticas extras',c.extras===1?' extra exercise':' extra exercises'):'',c.hours?c.hours.join('–')+' h':time(c.minutes)].filter(Boolean).join(' · ')
  const back=(text,path)=>link('← '+text,root+path,'returnLink')
  const entry=unit?catalog.find(c=>c.id===edition&&c.edition===unit):courses.find(c=>c.id===edition)
  const exact=(c,item)=>root+key(c)+'/'+item.unit+(item.activity?'/at-'+item.activity:'')
  const engineering=catalog.find(c=>key(c)==='data-engineering/2026.12')
  const plan=c=>root+'courses/plan/'+key(c)
  if(route==='courses'&&edition==='plan'&&extra.length<=1){
    const selected=unit?catalog.find(c=>c.id===unit&&c.edition===extra[0]):engineering??courses[0]
    if(!selected)throw Error('Unknown course')
    const [{planner},index]=await Promise.all([import('./planner.mjs'),load(key(selected)+'/index',true)])
    return planner({index,courses:catalog,root,t,lang})
  }
  if(route==='courses'&&edition==='map'&&engineering&&!extra.length){
    const [{areaMap},index,data,tracks,{orientation}]=await Promise.all([import('./paths.mjs'),load(key(engineering)+'/index',true),
      load('path-content',true),load('paths',true),import('./orientation.mjs')])
    const {Teacher}=orientation(t,Number(lang==='en'),root+key(engineering)+'/')
    return areaMap({index,root,data,tracks,t,focus:unit,Teacher})
  }
  const resources=async(standalone=false)=>{
    const tracks=await load('paths',true)
    page.append(el('div','subheading',el(standalone?'h1':'h2','',t('Trilhas curtas','Short paths')),
      link(t('Planejar a semana →','Plan my week →'),root+'courses/plan','returnLink')))
    const paths=el('div','pathsList')
    for(const path of tracks)paths.append(line(path.title,path.goal,root+'courses/path-'+path.id))
    page.append(paths)
  }
  const openLab=async()=>{
    const [id]=extra
    const group=(await labIndex()).find(g=>key(g)===key(entry))
    const item=group?.items.find(i=>i.type==='lab'&&i.unit+'-'+i.activity===id)
    if(!item)throw Error('Unknown activity')
    const b=await load(key(entry)+'/labs/'+id)
    const module=await registry.get(b.type)()
    if(signal.aborted)return
    // Standalone exercises need their verdict for feedback, but never update a course.
    const state={}
    const context={lang,t,signal,solo:true,state,records:new Map(),report(pass){state.passed=pass}}
    const content=module.mount({...b,title:''},context)
    content.dataset.activity=b.id
    page.append(back(t('Laboratório','Lab'),'lab'),el('article','lesson solo',
      el('h1','',item.title),el('p','note',t('Prática livre. Para ver a explicação e os exemplos, abra a aula deste exercício.','Free practice. Open the lesson for the explanation and examples.')),
      link(entry.title+' · '+entry.edition+' · '+item.unit+' →',exact(entry,item),'returnLink'),content))
  }
  if(route==='lab'&&entry&&extra.length===1){
    await openLab()
    return page
  }
  if(extra.length||unit&&route!=='courses'||edition&&!['courses','library'].includes(route))throw Error('Invalid route')
  if(route==='library'){
    const {renderLibrary}=await import('./library.mjs')
    return renderLibrary({t,items:await load('library',true)})
  }
  if(route==='courses'&&edition==='paths'&&!unit){
    page.append(back(t('Cursos','Courses'),'courses'))
    await resources(true)
    return page
  }
  if(route==='courses'&&edition?.startsWith('path-')&&!unit){
    const path=(await load('paths',true)).find(p=>'path-'+p.id===edition)
    if(!path)throw Error('Unknown path')
    const [{pathLesson},data]=await Promise.all([import('./paths.mjs'),load('path-content',true)])
    page.append(back(t('Trilhas curtas','Short paths'),'courses/paths'),panel(path.title,path.goal,coast()),
      pathLesson({path,data,t,lang}))
    if(engineering){
      page.append(el('h2','sectionTitle',t('Aulas para praticar','Practice lessons')))
      for(const item of path.units)page.append(line(item.title,engineering.title,exact(engineering,{unit:item.id}),item.id))
    }
    return page
  }
  if(route==='courses'&&edition){
    if(!entry)throw Error('Unknown edition')
    const index=await load(key(entry)+'/index',true)
    const book=await getBook(index)
    await book?.flush()
    const study=book?.snapshot()
    const last=study?.last?.unit&&index.units.find(u=>u.progressKey===study.last.unit)
    const editions=catalog.filter(c=>c.id===entry.id)
    const banner=panel(index.title,index.goal,artwork(entry))
    const action=link(last?t('Continuar','Resume')+' · '+last.id+' →':t('Começar o curso →','Start course →'),
      root+key(entry)+'/'+(last?'resume':index.units[0].id),'btn')
    banner.firstChild.append(action)
    const returnLink=back(t('Cursos','Courses'),'courses')
    if(catalogReturn?.startsWith(root))returnLink.href=catalogReturn
    const options=el('div','bridgeLinks',link(t('Planejar a semana →','Plan my week →'),plan(entry)))
    if(entry===engineering)options.append(link(t('Mapa da formação →','Curriculum map →'),root+'courses/map'))
    page.append(returnLink,banner,options)
    if(key(entry)==='applied-python-data/2026.12'){
      const kit=link(t('Baixar kit da rede de bicicletas (.zip)','Download the bike network kit (.zip)'),
        'content/'+lang+'/'+key(entry)+'/bikes.zip','terminalKit')
      kit.download='bikes-'+lang+'.zip'
      page.append(el('div','bridgeLinks',kit,link(t('Diagnóstico de Fundamentos','Foundations exit challenge'),root+'python-foundations/2026.12/12.04')))
    }
    const tabs=el('div','editions',el('strong','',t('Edição','Edition')))
    for(const c of editions){
      const a=link(c.edition+(c.demo?t(' · teste',' · test'):''),detail(c))
      if(c===entry)a.setAttribute('aria-current','page')
      tabs.append(a)
    }
    page.append(tabs,el('p','requirements',el('strong','',t('Antes de começar  ','Before you start  ')),index.prerequisites))
    page.append(el('div','subheading',el('h2','',t('Conteúdo do curso','Course outline')),el('span','',duration(entry))))
    const sections=new Map()
    if(index.areas||index.chapters){
      const areas=index.chapters??[...index.areas,{number:0,title:t('Prática extra','Extra practice')}]
      for(const area of areas){
        const sectionId=area.code??area.number
        const units=index.units.filter(u=>(u.chapter??u.area??0)===sectionId)
        if(!units.length)continue
        const complete=units.filter(u=>study?.units[u.progressKey]?.level===3).length
        const name=(sectionId?String(sectionId).padStart(2,'0')+' · ':'')+area.title
        const total=study?complete+' / '+units.length:area.code?time(units.reduce((n,u)=>n+u.minutes,0)):units.length+t(units.length===1?' atividade':' atividades',units.length===1?' activity':' activities')
        const section=el('details','areaList',el('summary','',el('strong','',name),el('span','',total)))
        section.open=units.includes(last??index.units[0])
        sections.set(sectionId,section)
        page.append(section)
      }
    }
    for(const u of index.units){
      const progress=study?.units[u.progressKey]
      const state=progress?.level===3?t('Feito','Complete'):progress?.level===2?t('Em andamento','In progress'):''
      const target=root+key(entry)+'/'+(last===u?'resume':u.id)
      const row=line(u.title,[u.progressKey&&u.progressKey!==u.id?label.practice:'',u.optional?t('Opcional','Optional'):'',u.range?u.range.join('–')+' min':u.minutes+' min',state,u.criteria].filter(Boolean).join(' · '),target,u.id)
      if(last===u)row.classList.add('recentUnit')
      ;(sections.get(u.chapter??u.area??0)??page).append(row)
    }
    return page
  }
  if(route==='search'){
    const {searchView}=await import('./search.mjs')
    return searchView({lang,t,catalog,load,signal})
  }
  if(route==='lab'){
    const groups=await labIndex()
    page.append(panel(t('Laboratório','Lab'),t('Teste regras de embarque, escreva uma consulta ou rode um programa. Você pode repetir os exercícios quantas vezes quiser.','Try boarding rules, write a query or run a program. Repeat each exercise as often as you like.'),observatoryArt))
    const rows=[]
    const byCourse=new Map(groups.map(group=>[key(group),group.items]))
    for(const c of catalog){
      for(const i of byCourse.get(key(c))??[]){
        rows.push({...i,c,url:root+'lab/'+key(c)+'/'+i.unit+'-'+i.activity})
      }
    }
    const q=el('input')
    q.type='search'
    q.placeholder=t('Buscar um exercício','Find an exercise')
    q.setAttribute('aria-label',t('Termo de busca','Search term'))
    const filters=el('div','finder',q)
    const select=name=>{
      const box=el('select')
      box.setAttribute('aria-label',name)
      box.add(new Option(name,''))
      filters.append(box)
      return box
    }
    const scope=select(t('Todos os cursos','All courses'))
    for(const c of catalog)scope.add(new Option(c.title+' · '+c.edition,key(c)))
    const type=select(t('Todas as ferramentas','All tools'))
    const category=r=>r.tool
    for(const k of new Set(rows.map(category)))type.add(new Option(toolName(k)||t('Simulação','Simulation'),k))
    const count=el('p','matches')
    count.setAttribute('role','status')
    const list=el('div','matchesList')
    const filtersState=()=>[q.value,scope.value,type.value]
    const previous=history.state?.directory
    if(previous&&previous.hash===location.hash)[q.value,scope.value,type.value]=previous.values
    const draw=()=>{
      const words=norm(q.value).trim().split(/\s+/)
      const matches=rows.filter(r=>{
        if(scope.value&&(!r.c||key(r.c)!==scope.value)||type.value&&category(r)!==type.value)return false
        const terms=norm([label[r.type],r.title,r.body,r.unit,r.c?.title,r.c?.edition,toolName(r.tool)].join(' '))
        return words.every(w=>terms.includes(w))
      })
      count.textContent=matches.length?t(matches.length===1?'1 resultado':matches.length+' resultados',matches.length===1?'1 result':matches.length+' results'):
        t('Nenhum resultado. Tente outra palavra ou remova um filtro.','No results. Try another word or remove a filter.')
      list.replaceChildren(...matches.map(r=>line(r.title,
        [r.type==='course'?'':r.c?.title,r.c?.edition,r.unit,r.body].filter(Boolean).join(' · '),r.url,
        toolName(r.tool)||t('Simulação','Simulation'))))
    }
    const change=()=>{
      history.replaceState({directory:{hash:location.hash,values:filtersState()}},'')
      draw()
    }
    filters.oninput=change
    filters.append(button(t('Limpar','Clear'),()=>{q.value=scope.value=type.value='';change();q.focus()}))
    if(engineering){
      const extra=el('details','courseWorkshops',el('summary','',t('Oficinas de Engenharia de Dados','Data Engineering workshops')))
      extra.ontoggle=async()=>{
        if(!extra.open||extra.childElementCount>1)return
        const status=el('p','',t('Carregando…','Loading…'))
        status.setAttribute('role','status')
        extra.append(status)
        try{
          const {orientation}=await import('./orientation.mjs')
          if(signal.aborted)return
          const {labDirectory}=orientation(t,Number(lang==='en'),root+key(engineering)+'/')
          const sections=new DOMParser().parseFromString(labDirectory(),'text/html')
          status.replaceWith(...sections.body.children)
        }catch{
          status.replaceChildren(t('Não foi possível abrir as oficinas. ','Couldn’t load the workshops. '),
            button(t('Recarregar página','Reload page'),()=>location.reload()))
        }
      }
      page.append(extra)
    }
    page.append(filters,count,list)
    draw()
    return page
  }

  const learning=route==='learning'
  let saved=[]
  try{if(learning||route==='home')saved=await shelf(catalog)}catch{
    page.append(el('p','note',t('Não foi possível consultar o progresso neste navegador.','Could not read progress in this browser.')))
  }
  if(learning){
    page.append(el('h1','',t('Meu aprendizado','My learning')))
    if(saved.length&&sandbox)page.append(el('p','guideNote',t('As barras contam aulas e projetos essenciais. As atividades opcionais ficam na ficha de cada curso.','The bars count core lessons and projects. See each course outline for optional activities.')))
  }
  const home=route==='home'
  const recent=saved.filter(s=>s.last)
  let suggested
  if(saved.length&&(learning||home)){
    const returning=home&&recent.length>0
    const heading=el('h1','',t('Continue de onde parou','Pick up where you left off'))
    if(returning){
      const status=el('small','homeSave',t('Progresso neste navegador','Progress on this browser'))
      status.setAttribute('role','status')
      page.append(heading,el('div','homeShelf',status,link(t('Meu aprendizado →','My learning →'),root+'learning','caseLink')))
    }
    const tomorrow=new Date()
    tomorrow.setHours(24,0,0,0)
    const reviews=[],finished=[]
    const visible=new Set(learning?saved:recent.slice(0,3))
    // Choose the dates before fetching outlines. A long review queue should
    // never force the home page to fetch the student's entire course history.
    const agenda=saved.flatMap(row=>(row.reviews??[]).map(([id,when])=>({row,id,when})))
      .filter(({when})=>learning||returning&&when>0&&when<tomorrow)
      .sort((a,b)=>a.when-b.when)
    const selected=learning?agenda:agenda.slice(0,3)
    const scheduled=new Map()
    for(const item of selected){
      if(!scheduled.has(item.row))scheduled.set(item.row,[])
      scheduled.get(item.row).push(item)
    }
    for(const row of new Set([...visible,...scheduled.keys()])){
      const c=row.entry
      const units=await load(key(c)+'/outline',true)
      for(const {id,when} of scheduled.get(row)??[]){
        const u=units.find(i=>i.progressKey===id)
        if(u)reviews.push({when,u,c})
      }
      if(!visible.has(row))continue
      const current=row.last?.unit&&units.find(i=>i.progressKey===row.last.unit)
      const counted=units.filter(i=>!i.optional&&i.type!=='practice')
      const done=counted.filter(i=>row.completed?.includes(i.progressKey)).length
      const complete=returning&&done>0&&done===counted.length
      if(complete)finished.push(c)
      const note=complete?t('Você concluiu as atividades essenciais.','You finished all core activities.'):current?current.unit+' · '+current.title:t('Ver atividades disponíveis','View available activities')
      const a=line(c.title+' · '+c.edition,note,current&&!complete?root+key(c)+'/resume':detail(c))
      const info=a.querySelector('.subject')
      if(row.completed){
        const meter=el('progress')
        meter.max=counted.length||1
        meter.value=done
        meter.setAttribute('aria-label',t('Atividades concluídas','Completed activities'))
        info.append(el('small','courseMeter',meter,t(done+' de '+counted.length+' atividades essenciais concluídas',done+' of '+counted.length+' core activities completed')))
      }
      a.lastChild.textContent=complete?t('Rever curso →','Revisit course →'):current?t('Continuar →','Resume →'):t('Ver curso →','View course →')
      const block=el('div','bookmark',scene(artwork(c)),a)
      if(row===recent[0])block.classList.add('topPick')
      page.append(block)
    }
    if(reviews.length){
      page.append(el('h2','sectionTitle',learning?t('Revisões','Reviews'):t('Para revisar hoje','Review today')))
      reviews.sort((a,b)=>a.when-b.when)
      for(const {when,c,u} of reviews){
        const date=new Date(when).toLocaleDateString(t('pt-BR','en-US'))
        page.append(line(u.title,c.title+' · '+c.edition,exact(c,u),when<tomorrow?t('Hoje','Today'):date))
      }
      if(!learning&&agenda.length>3)page.append(link(t('Ver todas as revisões →','View all reviews →'),root+'learning','caseLink'))
    }
    if(returning&&finished.length){
      if(finished.length===recent.length)heading.textContent=t('Cursos concluídos','Completed courses')
      const next={
        logic:['python-foundations',t('Use em Python a lógica que você praticou com blocos.','Turn the logic you practiced with blocks into Python code.')],
        'python-for-data':['python-foundations',t('Aprenda a dividir seus programas em funções e a testá-las.','Learn to break your programs into functions and test them.')],
        'python-foundations':['applied-python-data',t('Use funções e testes para investigar falhas nos sensores de bicicletas.','Use functions and tests to investigate gaps in bike station readings.')],
        'applied-python-data':['data-engineering',t('Acompanhe os dados desde a origem até o relatório de vendas.','Follow the data from its source to a sales report.')]
      }
      for(const c of finished){
        const [id,reason]=next[c.id]??[]
        const target=courses.find(item=>item.id===id)
        if(!target||recent.some(row=>row.course===id))continue
        suggested=target
        page.append(el('section','homeNext',el('h2','',t('O que estudar agora?','What’s next?')),line(target.title,reason,detail(target))))
        break
      }
    }
    if(learning){
      page.append(link(t('Ver todos os cursos →','Browse all courses →'),root+'courses','returnLink'))
    }
  }
  if(learning){
    if(!saved.length){
      const visitor=sandbox&&!owner()
      const welcome=panel(sandbox?t('Por onde começar?','Where to start?'):t('Como voltar a uma aula?','How do I get back to a lesson?'),
        visitor?t('Escolha um perfil de teste para salvar suas atividades neste navegador. Como visitante, você também pode fazer as aulas.','Choose a test profile to save your work in this browser. Guests can also take lessons.'):
        !sandbox?t('Salve o link da aula nos favoritos. Como visitante, você estuda sem cadastro e o site não guarda seu histórico. Antes de sair ou recarregar a página, baixe os arquivos que quiser manter.','Bookmark your lesson to return to it. As a guest, you can study without an account, and the site won’t keep a history. Download any files you want to keep before leaving or reloading the page.'):t('Depois da primeira tentativa, você poderá voltar à atividade por aqui.','Once you try an activity, you can return to it here.'),coast(),'h2')
      welcome.firstChild.append(visitor?button(t('Escolher perfil','Choose profile'),()=>document.querySelector('.studyTrigger').click(),'btn'):link(t('Ver cursos →','Browse courses →'),root+'courses','btn'))
      page.append(welcome)
      if(!sandbox)await resources()
    }
    return page
  }
  if(home){
    const {landing}=await import('./home.mjs')
    return landing({page,t,root,courses,recent,detail,scene,artwork,duration,signal,lang,catalog,load,suggested})
  }
  const [{browse},meta]=await Promise.all([import('./browse.mjs'),load('browse',true),styleSheet('framework/browse.css',signal)])
  if(signal.aborted)return page
  browse({t,lang,root,page,catalog,courses,meta,scene,artwork,detail,duration,remember:hash=>{catalogReturn=hash}})
  const shortcut=link('',root+'lab','labDoor')
  shortcut.append(scene(coast()),el('div','',el('h2','',t('Só quer praticar?','Just here to practice?')),
    el('p','',t('Pratique lógica, Python e SQL direto no navegador.','Practice logic, Python and SQL in your browser.'))),
    el('strong','',t('Abrir laboratório →','Open lab →')))
  page.append(shortcut)
  await resources()
  return page
}
