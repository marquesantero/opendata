import {el,button,link} from './dom.mjs'
import {mount} from './components/practice.mjs'
import {CaseFormat,drawJoin} from './join.mjs'

function joinDiagram(t,n){
  const art=el('div'),controls=el('div','pathSteps')
  function show(after){
    const svg=new DOMParser().parseFromString(drawJoin(after,n,t,CaseFormat),'text/html').querySelector('svg')
    art.replaceChildren(svg)
    Array.from(controls.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(after))))
  }
  controls.append(button(t('Antes do JOIN','Before the JOIN'),()=>show(false)),button(t('Depois do JOIN','After the JOIN'),()=>show(true)))
  art.setAttribute('aria-live','polite')
  show(true)
  return el('div','scene',art,controls)
}

function payments(t,n){
  const table=el('table','bill')
  table.append(el('thead','',el('tr','',...[t('Pedido','Order'),t('Banco','Bank'),t('Loja','Store')].map(label=>el('th','',label)))))
  table.append(el('tbody','',...[[101,110,120],[102,90,80]].map(([id,bank,shop])=>
    el('tr','',el('td','','#'+id),el('td','',CaseFormat.money(bank,n)),el('td','',CaseFormat.money(shop,n))))))
  return table
}

export function pathLesson({path,data,t,lang}){
  const n=Number(lang==='en'),{before,after,steps}=data.paths[path.id]
  const tabs=el('div','pathSteps'),content=el('div'),choices=new Map()
  const intro=el('section','pathLesson',el('strong','',t('Antes de começar','Before you start')),el('p','',before),tabs,content)
  const read=()=>steps.indexOf(new URLSearchParams(location.hash.split('?')[1]).get('step'))
  function show(i,move){
    const id=steps[i],topic=data.topics[id]
    const title=el('h2','',topic.title)
    title.tabIndex=-1
    content.replaceChildren(title,el('p','',topic.body))
    if(topic.example)content.append(el('p','note',topic.example))
    if(id==='join')content.append(joinDiagram(t,n))
    if(id==='money')content.append(payments(t,n))
    if(topic.quiz){
      if(!choices.has(id))choices.set(id,{})
      content.append(mount({type:'choice',...topic.quiz},{state:choices.get(id),t,report(){}}))
    }
    for(const g of data.guides.filter(g=>g.topics.includes(id))){
      const guide=el('details','reveal',el('summary','',g.title+' · '+g.goal),el('p','',g.body))
      if(g.code)guide.append(el('pre','',el('code','',g.code)))
      if(g.expected)guide.append(el('p','',g.expected))
      guide.append(link(t('Documentação','Documentation')+' ↗',g.url))
      content.append(guide)
    }
    Array.from(tabs.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
    if(i+1<steps.length)content.append(button(t('Continuar →','Continue →'),()=>show(i+1,true),'btn'))
    else content.append(el('h2','',t('Para concluir','To finish')),el('p','',after))
    if(move){
      history.replaceState(history.state,'',location.hash.split('?')[0]+'?step='+id)
      title.focus()
    }
  }
  steps.forEach((id,i)=>{
    const b=button(String(i+1)+' · '+data.topics[id].title,()=>show(i,true))
    b.dataset.topic=id
    tabs.append(b)
  })
  show(Math.max(0,read()),false)
  return intro
}

export function areaMap({index,root,data,tracks,t,focus,Teacher}){
  const key=index.id+'/'+index.edition,base=root+'courses/map/'
  const page=el('section','areaGuide',link('← '+index.title,root+'courses/'+key,'returnLink'),
    el('h1','',t('Mapa da formação','Curriculum map')),
    el('p','',t('Abra uma área para conferir os pré-requisitos, conhecer o desafio e escolher uma aula.','Open an area to check prerequisites, see the challenge, and pick a lesson.')))
  const teaching=new DOMParser().parseFromString(Teacher.guide(),'text/html').body.firstElementChild
  teaching.querySelector('[data-print]').onclick=Teacher.print
  const files=el('details','',el('summary','',t('Arquivos e regras do caso','Case files and rules')))
  for(const file of ['orders.csv','items.csv','payments.csv','events.jsonl','runs.csv']){
    const a=link('↓ '+file,'caso/'+file)
    a.download=file
    files.append(a)
  }
  const how=el('details','',el('summary','',t('Como estudar e avaliar os projetos','How to study and assess projects')))
  for(const step of data.phases)how.append(el('strong','',step.title),el('p','',step.body))
  how.append(...data.method.map(line=>el('p','',line)))
  files.append(...data.notes.map(line=>el('p','',line)))
  page.append(link(t('Planejar a semana →','Plan my week →'),root+'courses/plan/'+key),files,how,teaching)
  let phase
  for(const area of data.areas){
    if(phase!==area.phase){phase=area.phase;page.append(el('h2','',phase))}
    const detail=el('details','',el('summary','',area.title),el('p','',area.body),
      el('strong','',t('Desafio da área','Practice challenge')),el('p','',area.challenge))
    detail.id='area-'+area.id
    detail.open=focus===detail.id
    const deps=el('div','',t('Pré-requisitos · ','Prerequisites · '))
    for(const id of area.requires)deps.append(link(data.areas.find(a=>a.id===id).title,base+'area-'+id))
    if(!area.requires.length)deps.append(t('Nenhum','None'))
    detail.append(deps)
    const units=index.units.filter(u=>u.area===index.areas.find(a=>a.key===area.id).number)
    const q=area.assessment
    const message=el('p','')
    message.setAttribute('role','status')
    const questions=el('details','areaTest',el('summary','',t('Teste seus conhecimentos','Check your understanding')),el('p','',q.title))
    const options=el('div','pathSteps')
    q.options.forEach((text,i)=>options.append(button(text,()=>{
      const ok=i===q.correct
      const target=ok?units.at(-1):index.units.find(u=>u.id===q.review)
      Array.from(options.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
      message.replaceChildren(q.feedback+' ',ok?t('Quer tentar sem o roteiro? ','Ready to try without guidance? '):t('Vale rever ','Review '),
        link(target.id+' · '+target.title,root+key+'/'+target.id))
    })))
    questions.append(options,message)
    detail.append(el('p','',area.environment),questions)
    const lessons=el('ol')
    for(const u of units)lessons.append(el('li','',link(u.id+' · '+u.title,root+key+'/'+u.id)))
    detail.append(lessons)
    const added=new Set()
    for(const id of area.paths){
      const guide=data.guides.find(g=>g.title===({python:'Python',sqlguide:'PostgreSQL',spark:'Apache Spark'})[id])
      const step=guide?.topics[0]??id
      const track=tracks.find(p=>p.id===id)??tracks.find(p=>data.paths[p.id].steps.includes(step))
      const href=track?root+'courses/path-'+track.id+(id===track.id?'':'?step='+step):root+'library'
      if(!added.has(href))detail.append(link(guide?.title??data.topics[id]?.title??track?.title??t('Biblioteca','Library'),href))
      added.add(href)
    }
    page.append(detail)
  }
  return page
}
