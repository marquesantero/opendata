import {button,el,link} from './dom.mjs'
import {normalize} from './search-index.mjs'
import {coastRoute} from './course-coast.mjs'
import {icon} from './illustrations.mjs'

const size=6
const minimum=c=>c.hours?c.hours[0]*60:c.minutes
const modes={
  grid:'<path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>',
  list:'<path d="M3 4h4v4H3zm0 6h4v4H3zm0 6h4v4H3zM10 5h11v2H10zm0 6h11v2H10zm0 6h11v2H10z"/>'
}
function control(name,options,initial){
  const select=el('select')
  select.setAttribute('aria-label',name)
  for(const [id,label] of options)select.add(new Option(label,id))
  if(initial&&options.some(([id])=>id===initial))select.value=initial
  return select
}

export function courseGuide({t,guide,detail,illustration,description,question=t('O que você quer aprender?','What do you want to learn?')}){
  const modal=el('dialog','courseDialog')
  modal.setAttribute('aria-labelledby','guideTitle')
  const close=button('×',()=>modal.close(),'closeGuide')
  close.setAttribute('aria-label',t('Fechar','Close'))
  modal.onclick=e=>{if(e.target===modal)modal.close()}
  const show=(title,body)=>{
    const h=el('h2','',title)
    h.id='guideTitle'
    h.tabIndex=-1
    modal.replaceChildren(h,close,body)
    if(!modal.open)modal.showModal()
    body.scrollTop=0
    h.focus({preventScroll:true})
  }
  function suggestion(item,start){
    const {c,prerequisites}=item
    const actions=el('div','guideActions',
      link(t('Ver curso','View course'),detail(c),'btn'),
      button(t('Escolher outra opção','Choose again'),()=>choose(start)))
    show(c.title,el('div','recommendation',illustration(c),el('p','',c.goal),
      el('strong','',t('Antes de começar','Before you start')),el('p','',prerequisites),
      el('small','',description(c)),actions))
  }
  function choose(start=0){
    const choices=el('div','courseSituations')
    for(const item of guide.slice(start,start+size)){
      const pick=button(item.situation,()=>suggestion(item,start))
      pick.append(el('span','direction','→'))
      choices.append(pick)
    }
    const body=el('div','',choices)
    if(guide.length>size){
      const prev=button(t('← Voltar','← Back'),()=>choose(start-size))
      const next=button(t('Mais opções →','More options →'),()=>choose(start+size))
      prev.disabled=start===0
      next.disabled=start+size>=guide.length
      body.append(el('div','coursePages',prev,next))
    }
    show(question,body)
  }
  return {modal,show,choose}
}

export function browse({t,lang,root,page,catalog,courses,meta,scene,artwork,detail,duration,remember}){
  const params=new URLSearchParams(location.hash.split('?')[1])
  const entries=new Map(),editions=new Map()
  for(const c of catalog)editions.set(c.id,1+(editions.get(c.id)??0))
  for(const c of courses){
    const info=meta[c.id+'/'+c.edition]??{}
    const topics=info.topics??[]
    entries.set(c.id,{c,...info,topics,words:normalize([c.title,c.goal,info.keywords,...topics.map(x=>x[1])].join(' '))})
  }
  const compareTitle=(a,b)=>a.c.title.localeCompare(b.c.title,lang)
  const recommended=(a,b)=>(a.order??Infinity)-(b.order??Infinity)||compareTitle(a,b)
  const all=[...entries.values()].sort(recommended)
  const illustration=c=>scene(artwork(c))
  const description=c=>duration(c)+(editions.get(c.id)>1?' · '+editions.get(c.id)+t(' edições',' editions'):'')
  const guide=all.filter(item=>item.situation)
  const intro=el('div','sailIntro',el('h1','catalogTop',t('Cursos','Courses')))
  const banner=el('div','sailBanner',intro,scene(coastRoute,'xMaxYMid'))
  const {modal,show,choose}=courseGuide({t,guide,detail,illustration,description})
  if(guide.length){
    const help=button(t('Qual curso escolher?','Help me choose'),()=>choose(),'chooseCourse')
    help.prepend(icon(0))
    help.setAttribute('aria-haspopup','dialog')
    intro.append(help)
  }
  page.append(banner,modal)

  const query=el('input')
  query.type='search'
  query.placeholder=t('Curso ou palavra-chave','Course name or keyword')
  query.maxLength=100
  query.value=(params.get('q')??'').slice(0,100)
  query.setAttribute('aria-label',t('Filtrar cursos','Filter courses'))
  const facets=new Map(all.flatMap(item=>item.topics))
  const levels=new Map(all.filter(item=>item.level).map(item=>item.level))
  const topic=control(t('Assunto','Topic'),[['',t('Assunto','Topic')],...[...facets].sort((a,b)=>a[1].localeCompare(b[1],lang))],params.get('topic'))
  const level=control(t('Conhecimento prévio','Prior knowledge'),[['',t('Conhecimento prévio','Prior knowledge')],...levels],params.get('level'))
  const length=control(t('Duração','Duration'),[['',t('Duração','Duration')],['short',t('Até 20 h','Up to 20 h')],['medium',t('Mais de 20 até 50 h','Over 20 to 50 h')],['long',t('Mais de 50 h','Over 50 h')]],params.get('length'))
  const filters=el('div','courseFilters',el('div','courseTerm',query),topic,level,length)
  const sorts=control(t('Ordenar por','Sort by'),[['',t('Ordem sugerida','Suggested order')],['title',t('Nome (A–Z)','Name (A–Z)')],['duration',t('Menor duração','Shortest first')]],params.get('sort'))
  const count=el('span','courseCount')
  count.tabIndex=-1
  count.setAttribute('role','status')
  const reset=button(t('Limpar filtros','Clear filters'),clear,'resetCourses')
  const views=el('div','courseViews')
  const toolbar=el('div','courseBar',el('div','countInfo',count,reset),el('div','courseOrder',sorts,views))
  const grid=el('div','courseShelf'),pager=el('div','coursePages')
  const tray=el('div','compareTray')
  page.append(filters,toolbar,grid,pager,tray)
  let number=Math.max(1,Number.parseInt(params.get('page'),10)||1)
  let view=params.get('view')==='list'?'list':'grid'
  const selected=new Set(params.getAll('compare').filter(id=>entries.has(id)).slice(0,2))
  for(const [id,name] of [['grid',t('Exibir em grade','Grid view')],['list',t('Exibir em lista','List view')]]){
    const b=button('',()=>{view=id;layout();save()})
    b.setAttribute('aria-label',name)
    b.title=name
    b.dataset.view=id
    b.append(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">'+modes[id]+'</svg>','image/svg+xml').documentElement)
    views.append(b)
  }
  function layout(){
    grid.dataset.view=view
    for(const b of views.children)b.setAttribute('aria-pressed',String(b.dataset.view===view))
  }
  function save(){
    const state=new URLSearchParams()
    for(const [key,value] of Object.entries({q:query.value,topic:topic.value,level:level.value,length:length.value,sort:sorts.value,view:view==='list'?view:'',page:number>1?number:''})){
      if(value)state.set(key,value)
    }
    for(const id of selected)state.append('compare',id)
    const hash=root+'courses'+(state.size?'?'+state:'')
    if(hash!==location.hash)history.replaceState({...history.state},'',hash)
    remember(hash)
  }

  function compare(){
    const columns=el('div','courseCompare')
    for(const id of selected){
      const {c,prerequisites,topics}=entries.get(id)
      const column=el('section','',illustration(c),el('h3','',c.title),el('small','',description(c)))
      if(topics.length)column.append(el('p','',topics.map(x=>x[1]).join(' · ')))
      if(prerequisites)column.append(el('strong','',t('Antes de começar','Before you start')),el('p','',prerequisites))
      column.append(el('strong','',t('O que você vai fazer','What you’ll do')),el('p','',c.goal),link(t('Ver curso','View course'),detail(c),'btn'))
      columns.append(column)
    }
    show(t('Comparar cursos','Compare courses'),columns)
  }
  function syncSelection(){
    for(const input of grid.querySelectorAll('input[type=checkbox]')){
      input.checked=selected.has(input.value)
      input.disabled=!input.checked&&selected.size===2
    }
    tray.hidden=!selected.size
    tray.replaceChildren()
    if(!selected.size)return
    const items=el('div','pickedCourses')
    for(const id of selected){
      const name=entries.get(id).c.title
      const remove=button(el('span','',name),()=>{
        selected.delete(id)
        syncSelection()
        save()
        ;(tray.querySelector('button')??count).focus()
      })
      remove.append(' ×')
      remove.title=name
      remove.setAttribute('aria-label',t('Remover ','Remove ')+name)
      items.append(remove)
    }
    tray.append(items,selected.size===2?button(t('Comparar','Compare'),compare,'btn'):
      el('span','',t('Escolha mais um curso.','Choose one more course.')))
  }
  function card({c,level}){
    const row=el('article','courseEntry')
    const a=link('',detail(c),'volume')
    const info=el('div','courseInfo')
    if(level)info.append(el('small','requirement',level[0]==='start'?level[1]:t('Pré-requisito · ','Prerequisite · ')+level[1]))
    info.append(el('h2','',c.title),el('p','',c.goal),el('small','courseStats',description(c)))
    a.append(illustration(c),info)
    const check=el('input')
    check.type='checkbox'
    check.value=c.id
    check.setAttribute('aria-label',t('Comparar ','Compare ')+c.title)
    check.onchange=()=>{
      if(check.checked)selected.add(c.id)
      else selected.delete(c.id)
      syncSelection()
      save()
    }
    const mark=el('label','compareChoice',check,t('Comparar','Compare'))
    const more=el('span','moreCourse',t('Ver curso →','View course →'))
    more.setAttribute('aria-hidden','true')
    row.append(a,el('div','entryActions',mark,more))
    return row
  }

  function draw(){
    const words=normalize(query.value).trim().split(/\s+/).filter(Boolean)
    const matches=all.filter(item=>{
      const {c}=item
      const minutes=minimum(c)
      const range=minutes<=1200?'short':minutes<=3000?'medium':'long'
      return (!topic.value||item.topics.some(([id])=>id===topic.value))&&
        (!level.value||item.level?.[0]===level.value)&&(!length.value||length.value===range)&&
        words.every(w=>item.words.includes(w))
    })
    if(sorts.value==='duration')matches.sort((a,b)=>minimum(a.c)-minimum(b.c)||compareTitle(a,b))
    if(sorts.value==='title')matches.sort(compareTitle)
    const total=matches.length,pages=Math.max(1,Math.ceil(total/size))
    number=Math.min(number,pages)
    const offset=(number-1)*size
    const results=matches.slice(offset,offset+size)
    const filtered=words.length||topic.value||level.value||length.value
    reset.hidden=!filtered
    const range=pages>1?(offset+1)+'–'+(offset+results.length)+t(' de ',' of '):''
    count.textContent=range+total+t(total===1?' curso':' cursos',total===1?' course':' courses')
    grid.replaceChildren(...results.map(card))
    if(!total){
      grid.append(el('div','emptyShelf',el('h2','',t('Nenhum curso encontrado','No courses found')),
        el('p','',t('Tente outra palavra ou remova um dos filtros. Para encontrar uma aula específica, use a busca do menu.','Try another keyword or remove a filter. To find a specific lesson, use the search in the menu.'))))
    }
    pager.replaceChildren()
    if(pages>1){
      const previous=button(t('← Anterior','← Previous'),()=>turn(-1))
      const next=button(t('Próxima →','Next →'),()=>turn(1))
      previous.disabled=number===1
      next.disabled=number===pages
      pager.append(previous,el('span','',t('Página ','Page ')+number+t(' de ',' of ')+pages),next)
    }
    syncSelection()
    save()
  }
  function turn(delta){
    number+=delta
    draw()
    count.focus({preventScroll:true})
    toolbar.scrollIntoView({block:'start'})
  }
  function change(){number=1;draw()}
  function clear(){
    query.value=topic.value=level.value=length.value=''
    change()
    query.focus()
  }
  filters.oninput=change
  sorts.onchange=change
  layout()
  draw()
}
