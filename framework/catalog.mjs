import {ticketOffice} from './ticket-office.mjs'
import {el,link,button} from './dom.mjs'
import {sandbox,examples,owner,shelf,getBook} from './study.mjs'
import {ferry} from './ferry.mjs'
import {observatoryArt,portArt,sqlArt} from './art.mjs'
import {registry} from './registry.mjs'

const key=c=>c.id+'/'+c.edition
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')

const scene=art=>{
  const source=art.includes('xmlns=')?art:art.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
  // Trusted portal illustrations only. Course content is rendered as text.
  const svg=new DOMParser().parseFromString(source,'image/svg+xml').documentElement
  svg.setAttribute('preserveAspectRatio','xMidYMid slice')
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
const artwork=c=>c.id==='data-engineering'?portArt:c.id==='analytics'?observatoryArt:c.id==='logic'?ferry():c.id==='python-foundations'?ticketOffice:sqlArt
function panel(title,body,art,level='h1'){
  return el('div','panorama',el('div','intro',el(level,'',title),el('p','',body)),scene(art))
}
function line(title,meta,url,tag=''){
  const a=link('',url,'listing')
  if(tag)a.append(el('span','kind',tag))
  a.append(el('span','subject',el('strong','',title),el('small','',meta)),el('span','direction','→'))
  return a
}

export async function directory({lang,t,signal,catalog,load,portalRoot,route,edition,unit,extra}){
  const toolName=type=>({sql:'SQL',python:'Python',logic:t('Lógica','Logic'),algorithm:t('Algoritmos','Algorithms'),collection:t('Coleções','Collections'),desk:t('Conferência','Reconciliation')})[type]
  const root='#/'+lang+'/'
  const portal=portalRoot+root
  const page=el('section','directory')
  const courses=latest(catalog)
  const searchIndex=()=>load(examples?'demo-search':'search',true)
  const labIndex=()=>load(examples?'demo-labs':'labs',true)
  const library=()=>load('library',true)
  const detail=c=>root+'courses/'+key(c)
  const label={practice:t('Prática extra','Extra practice'),lesson:t('Aula','Lesson'),project:t('Projeto','Project'),lab:t('Laboratório','Lab'),notebook:'Notebook',course:t('Curso','Course')}
  const time=minutes=>[minutes>=60?Math.floor(minutes/60)+' h':'',minutes%60?minutes%60+' min':''].filter(Boolean).join(' ')
  const duration=c=>[c.lessons+' '+t(c.lessons===1?'aula':'aulas',c.lessons===1?'lesson':'lessons'),
    c.projects?c.projects+' '+t(c.projects===1?'projeto':'projetos',c.projects===1?'project':'projects'):'',c.optional?c.optional+t(' aulas opcionais',' optional lessons'):'',c.extras?c.extras+t(c.extras===1?' prática extra':' práticas extras',c.extras===1?' extra exercise':' extra exercises'):'',c.hours?c.hours.join('–')+' h':time(c.minutes)].filter(Boolean).join(' · ')
  const back=(text,path)=>link('← '+text,root+path,'returnLink')
  const entry=unit?catalog.find(c=>c.id===edition&&c.edition===unit):courses.find(c=>c.id===edition)
  const exact=(c,item)=>root+key(c)+'/'+item.unit+(item.activity?'/at-'+item.activity:'')
  const related=(idx,code)=>{
    const migrated=idx?.items.find(i=>i.unit===code&&i.type!=='lab'&&i.progressKey===code)
    return migrated?exact(idx,migrated):portal+'grade/'+code
  }
  const resources=async()=>{
    const {tracks}=await library()
    page.append(el('div','subheading',el('h2','',t('Trilhas curtas','Short paths')),
      link(t('Planejar a semana →','Plan my week →'),portal+'grade/plan','returnLink')))
    const paths=el('div','pathsList')
    for(const path of tracks)paths.append(line(path.title,path.goal,root+'library/path-'+path.id))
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
    const context={lang,t,signal,solo:true,state:{},records:new Map(),report(){}}
    const content=module.mount({...b,title:''},context)
    content.dataset.activity=b.id
    page.append(back(t('Laboratório','Lab'),'lab'),el('article','lesson solo',
      el('h1','',item.title),el('p','note',t('Prática livre. Para registrar seu progresso, faça o exercício dentro do curso.','Free practice. To save your progress, work through the exercise in the course.')),
      link(entry.title+' · '+entry.edition+' · '+item.unit+' →',exact(entry,item),'returnLink'),content))
  }
  if(route==='lab'&&entry&&extra.length===1){
    await openLab()
    return page
  }
  if(extra.length||unit&&route!=='courses'||edition&&!['courses','library'].includes(route))throw Error('Invalid route')
  if(route==='courses'&&edition){
    if(!entry)throw Error('Unknown edition')
    const index=await load(key(entry)+'/index',true)
    const book=await getBook(index)
    await book?.flush()
    const study=book?.snapshot()
    const last=index.units.find(u=>u.progressKey===study?.last?.unit)
    const editions=catalog.filter(c=>c.id===entry.id)
    const banner=panel(index.title,index.goal,artwork(entry))
    const action=link(last?t('Continuar','Resume')+' · '+last.id+' →':t('Começar o curso →','Start course →'),
      root+key(entry)+'/'+(last?'resume':index.units[0].id),'btn')
    banner.firstChild.append(action)
    page.append(back(t('Cursos','Courses'),'courses'),banner)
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
    if(key(entry)==='data-engineering/2026.12')page.append(el('div','bridgeLinks',
      link(t('Grade completa e plano semanal →','Full curriculum and weekly plan →'),portal+'grade/plan'),
      link(t('Trilhas e notebooks →','Paths and notebooks →'),root+'library')))
    return page
  }
  if(route==='library'){
    const {notebooks,tracks}=await library()
    const path=tracks.find(p=>'path-'+p.id===edition)
    if(path){
      const idx=(await searchIndex()).find(g=>key(g)==='data-engineering/2026.12')
      page.append(back(t('Biblioteca','Library'),'library'),panel(path.title,path.goal,coast()))
      page.querySelector('.intro').append(link(t('Abrir trilha →','Open path →'),portal+path.id,'btn'))
      page.append(el('h2','sectionTitle',t('Aulas para praticar','Practice lessons')))
      for(const item of path.units)page.append(line(item.title,t('Engenharia de Dados','Data Engineering'),related(idx,item.id),item.id))
    }else if(edition){
      const book=notebooks.find(b=>b.id===edition)
      if(!book)throw Error('Unknown notebook')
      const idx=(await searchIndex()).find(g=>key(g)==='data-engineering/2026.12')
      page.append(back(t('Biblioteca','Library'),'library'),panel(book.title,
        t('Abra o notebook no GitHub ou escolha um módulo para praticar o assunto aqui.','Open the notebook on GitHub or choose a module to practice here.'),sqlArt))
      page.querySelector('.intro').append(link(t('Abrir notebook ↗','Open notebook ↗'),
        'https://github.com/marquesantero/'+t('Cursos','DataCourses')+'/blob/main/'+book.source,'btn'))
      for(const m of book.modules)page.append(line(m.title,t('Praticar na aula ','Practice in lesson ')+m.unit,related(idx,m.unit),m.code))
    }else{
      page.append(panel(t('Biblioteca','Library'),t('Os notebooks reúnem exemplos para rodar no Databricks. Cada módulo também leva a uma prática no portal.','These notebooks contain examples to run in Databricks. Each module also links to practice here.'),sqlArt),
        el('h2','sectionTitle','Notebooks'))
      for(const b of notebooks)page.append(line(b.title,b.modules.length+t(' módulos',' modules'),root+'library/'+b.id,'Databricks'))
      await resources()
    }
    return page
  }
  if(route==='search'||route==='lab'){
    const labs=route==='lab'
    const groups=await (labs?labIndex():searchIndex())
    page.append(labs?panel(t('Laboratório','Lab'),t('Teste regras de embarque, escreva uma consulta ou rode um programa. Aqui você pode recomeçar sem alterar seu progresso no curso.','Try boarding rules, write a query or run a program. Start over whenever you like without changing your course progress.'),observatoryArt):el('h1','',t('Buscar','Search')))
    const rows=[]
    const byCourse=new Map(groups.map(group=>[key(group),group.items]))
    for(const c of catalog){
      if(!labs)rows.push({c,type:'course',title:c.title,body:c.goal,url:detail(c)})
      for(const i of byCourse.get(key(c))??[]){
        if(labs&&i.type!=='lab')continue
        rows.push({...i,c,url:i.type==='lab'?root+'lab/'+key(c)+'/'+i.unit+'-'+i.activity:exact(c,i)})
      }
    }
    if(!labs)for(const b of (await library()).notebooks){
      rows.push({type:'notebook',title:b.title,body:'Databricks',url:root+'library/'+b.id})
      for(const m of b.modules)rows.push({type:'notebook',title:m.title,body:b.title+' · '+m.code,url:portal+b.id+'/m'+m.code})
    }
    const q=el('input')
    q.type='search'
    q.placeholder=labs?t('Buscar um exercício','Find an exercise'):t('Ex. Python, pedidos, SQL…','Try Python, orders, SQL…')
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
    const type=select(labs?t('Todas as ferramentas','All tools'):t('Todos os tipos','All types'))
    const category=r=>labs?r.tool:r.type
    for(const k of new Set(rows.map(category)))type.add(new Option(labs?toolName(k)||t('Simulação','Simulation'):label[k],k))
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
        labs?toolName(r.tool)||t('Simulação','Simulation'):label[r.type])))
    }
    const change=()=>{
      history.replaceState({directory:{hash:location.hash,values:filtersState()}},'')
      draw()
    }
    filters.oninput=change
    filters.append(button(t('Limpar','Clear'),()=>{q.value=scope.value=type.value='';change();q.focus()}))
    page.append(filters,count,list)
    draw()
    return page
  }

  const learning=route==='learning'
  let saved=[]
  try{saved=await shelf(catalog)}catch{
    page.append(el('p','note',t('Não foi possível consultar o progresso neste navegador.','Could not read progress in this browser.')))
  }
  if(learning){
    page.append(el('h1','',t('Meu aprendizado','My learning')))
    if(saved.length&&sandbox)page.append(el('p','guideNote',t('As barras contam aulas e projetos essenciais. As atividades opcionais ficam na ficha de cada curso.','The bars count core lessons and projects. See each course outline for optional activities.')))
  }
  if(saved.length&&(learning||route==='home')){
    const groups=await searchIndex()
    const recent=saved.filter(s=>s.last)
    if(!learning&&recent.length)page.append(el('h1','',t('Continue de onde parou','Pick up where you left off')))
    const reviews=[]
    for(const row of learning?saved:recent.slice(0,1)){
      const c=row.entry
      const units=groups.find(g=>key(g)===key(c))?.items.filter(i=>i.type!=='lab')??[]
      const current=units.find(i=>i.progressKey===row.last?.unit)
      const counted=units.filter(i=>!i.optional&&i.type!=='practice')
      const done=counted.filter(i=>row.completed?.includes(i.progressKey)).length
      const note=current?current.unit+' · '+current.title:t('Ver atividades disponíveis','View available activities')
      const a=line(c.title+' · '+c.edition,note,current?root+key(c)+'/resume':detail(c))
      const info=a.querySelector('.subject')
      if(row.completed){
        const meter=el('progress')
        meter.max=counted.length||1
        meter.value=done
        meter.setAttribute('aria-label',t('Atividades concluídas','Completed activities'))
        info.append(el('small','courseMeter',meter,t(done+' de '+counted.length+' atividades essenciais concluídas',done+' of '+counted.length+' core activities completed')))
      }
      a.lastChild.textContent=current?t('Continuar →','Resume →'):t('Ver curso →','View course →')
      const block=el('div','bookmark',scene(artwork(c)),a)
      if(row===recent[0])block.classList.add('topPick')
      page.append(block)
      for(const [id,when] of row.reviews??[]){
        const u=units.find(i=>i.progressKey===id)
        if(u)reviews.push({when,u,c})
      }
    }
    if(reviews.length){
      page.append(el('h2','sectionTitle',t('Revisões','Reviews')))
      for(const {when,c,u} of reviews.sort((a,b)=>a.when-b.when)){
        const date=new Date(when).toLocaleDateString(t('pt-BR','en-US'))
        page.append(line(u.title,c.title+' · '+c.edition,exact(c,u),when<=Date.now()?t('Hoje','Today'):date))
      }
    }
    if(learning){
      page.append(link(t('Ver todos os cursos →','Browse all courses →'),root+'courses','returnLink'))
    }
  }
  if(learning){
    if(!saved.length){
      const visitor=sandbox&&!owner()
      const welcome=panel(t('Por onde começar?','Where to start?'),
        visitor?t('Escolha um perfil de teste para salvar suas atividades neste navegador. Como visitante, você também pode fazer as aulas.','Choose a test profile to save your work in this browser. Guests can also take lessons.'):
        !sandbox?t('As aulas estão abertas para visitantes. O progresso por conta está disponível apenas na prévia local.','Lessons are open to guests. Account progress is available only in the local preview.'):t('Depois da primeira tentativa, você poderá voltar à atividade por aqui.','Once you try an activity, you can return to it here.'),coast(),'h2')
      welcome.firstChild.append(visitor?button(t('Escolher perfil','Choose profile'),()=>document.querySelector('.studyTrigger').click(),'btn'):link(t('Ver cursos →','Browse courses →'),root+'courses','btn'))
      page.append(welcome)
    }
    return page
  }
  const heading=page.querySelector('h1')?'h2':'h1'
  const title=el(heading,'',t('Cursos','Courses'))
  const find=link(t('Buscar aulas, projetos e notebooks','Find lessons, projects and notebooks'),root+'search','findAll')
  find.append(el('kbd','','/'))
  page.append(el('div','catalogTop',title,find))
  const grid=el('div','collection')
  for(const c of courses){
    const editions=catalog.filter(i=>i.id===c.id)
    const a=link('',detail(c),'volume')
    a.append(scene(artwork(c)),el('div','bookTitle',el('h2','',c.title),el('span','direction','→')),
      el('p','',c.goal),el('small','',duration(c)+(editions.length>1?' · '+editions.length+t(' edições',' editions'):'')))
    grid.append(a)
  }
  page.append(grid)
  const shortcut=link('',root+'lab','labDoor')
  shortcut.append(scene(coast()),el('div','',el('h2','',t('Só quer praticar?','Just here to practice?')),
    el('p','',t('Pratique lógica, Python e SQL direto no navegador.','Practice logic, Python and SQL in your browser.'))),
    el('strong','',t('Abrir laboratório →','Open lab →')))
  page.append(shortcut)
  await resources()
  return page
}
