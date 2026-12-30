import {el,button,link} from './dom.mjs'

export function schedule(units,track,hours){
  if(![2,4,6,8].includes(hours)||!['sql','core','all'].includes(track))throw Error('Unknown schedule')
  const selected=new Set()
  const byId=new Map(units.map(u=>[u.id,u]))
  function include(id){
    if(selected.has(id))return
    selected.add(id)
    byId.get(id).requires.forEach(include)
  }
  if(track==='sql')include('P03')
  const weeks=[],budget=hours*60
  let min=0,max=0
  for(const u of units){
    if(track==='sql'?!selected.has(u.id):track==='core'&&u.optional)continue
    const [low,high]=u.range??[u.minutes,u.minutes]
    min+=low
    max+=high
    // Keep each activity together unless it exceeds a full week.
    const parts=Math.ceil(high/budget)
    for(let part=1;part<=parts;part++){
      const minutes=Math.min(budget,high-budget*(part-1))
      if(!weeks.length||weeks.at(-1).used+minutes>budget)weeks.push({used:0,items:[]})
      const week=weeks.at(-1)
      week.items.push({id:u.id,minutes,part,parts})
      week.used+=minutes
    }
  }
  return {weeks,min,max}
}

const time=m=>[m>=60?Math.floor(m/60)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ')
export function planner({index,courses,root,t,lang}){
  const key=c=>c.id+'/'+c.edition
  const url=root+'courses/plan/'
  const lesson=root+key(index)+'/'
  const units=index.units.filter(u=>!u.id.startsWith('X'))
  const titles=new Map(units.map(u=>[u.id,u.title]))
  const engineering=index.id==='data-engineering'
  const panel=el('section','weeklyPlan',link(t('← Ver o curso','← Course outline'),root+'courses/'+key(index),'returnLink'),
    el('h1','',t('Meu plano semanal','My weekly plan')),
    el('p','',t('Escolha quanto tempo você tem por semana. Use o plano como uma estimativa e reserve tempo para rever as aulas e praticar.','Choose how much time you have each week. Use the schedule as a guide and leave room for review and practice.')))
  const params=new URLSearchParams(location.hash.split('?')[1])
  const fields=el('div','planOptions')
  function field(label,name,list,initial){
    const select=el('select')
    select.dataset[name]=''
    for(const [value,title] of list)select.add(new Option(title,value))
    const requested=params.get(name)
    select.value=list.some(([v])=>v===requested)?requested:initial
    fields.append(el('label','',label,select))
    return select
  }
  const course=field(t('Curso','Course'),'course',courses.map(c=>[key(c),c.title+' · '+c.edition]),key(index))
  course.value=key(index)
  const options=[['all',t('Curso completo','Full course')]]
  if(engineering)options.unshift(['core',t('Formação essencial','Core curriculum')],['sql',t('Primeiro relatório SQL','First SQL report')])
  const track=field(t('Percurso','Study goal'),'track',options,engineering?'core':'all')
  if(options.length===1)track.parentElement.hidden=true
  const hours=field(t('Horas por semana','Hours per week'),'hours',[2,4,6,8].map(n=>[String(n),n+' h']),'4')
  const total=el('p','planTotal')
  total.setAttribute('role','status')
  const milestones=el('div','planProjects')
  const week=el('select'),list=el('ol','planLessons')
  week.dataset.week=''
  let weeks
  const weekTitle=i=>t('Semana ','Week ')+(i+1)
  const title=x=>x.id+' · '+titles.get(x.id)+(x.parts>1?t(' · parte ',' · part ')+x.part+'/'+x.parts:'')
  const prev=button(t('← Anterior','← Previous'),()=>show(week.selectedIndex-1))
  const next=button(t('Próxima →','Next →'),()=>show(week.selectedIndex+1))
  function show(i){
    week.selectedIndex=i
    prev.disabled=i===0
    next.disabled=i===weeks.length-1
    list.replaceChildren(...weeks[i].items.map(x=>el('li','',link(title(x),lesson+x.id),el('span','',time(x.minutes)))))
    // Render runs before the page is mounted. Only explicit changes update the address.
    if(panel.isConnected)history.replaceState(history.state,'',url+key(index)+'?track='+track.value+'&hours='+hours.value+'&week='+(i+1))
  }
  function update(initial=false){
    const result=schedule(units,track.value,Number(hours.value))
    weeks=result.weeks
    total.textContent=weeks.length+t(weeks.length===1?' semana':' semanas',weeks.length===1?' week':' weeks')+' · '+
      time(result.min)+(result.max!==result.min?' – '+time(result.max):'')
    week.replaceChildren(...weeks.map((w,i)=>new Option(weekTitle(i)+' · '+time(w.used),String(i+1))))
    milestones.replaceChildren()
    weeks.forEach((w,i)=>{
      for(const x of w.items){
        if(!x.id.startsWith('P')||x.part!==x.parts)continue
        const jump=button(x.id+' · '+weekTitle(i),()=>{show(i);week.focus()})
        jump.title=titles.get(x.id)
        milestones.append(jump)
      }
    })
    const n=Number(params.get('week'))
    show(initial&&Number.isInteger(n)&&n>=1&&n<=weeks.length?n-1:0)
  }
  function download(){
    const lines=['# '+index.title+' · '+index.edition,'',track.selectedOptions[0].text+' · '+hours.value+t(' h por semana',' h per week'),total.textContent,
      t('Reserve tempo extra para revisões e laboratórios externos.','Allow extra time for review and external labs.')]
    weeks.forEach((w,i)=>{
      lines.push('','## '+weekTitle(i)+' · '+time(w.used),'')
      for(const x of w.items)lines.push('- [ ] ['+title(x).replace(/[\[\]\\]/g,'\\$&')+']('+new URL(lesson+x.id,location.origin+location.pathname).href+') · '+time(x.minutes))
    })
    const a=link('',URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/markdown;charset=utf-8'})))
    a.download=[index.id,index.edition,track.value,hours.value+'h',lang].join('-')+'.md'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  course.onchange=()=>{location.hash=url+course.value+'?hours='+hours.value}
  hours.onchange=track.onchange=()=>update()
  week.onchange=()=>show(week.selectedIndex)
  panel.append(fields,total,el('p','',t('Se uma atividade ocupar mais de uma semana, guarde os arquivos para continuar de onde parou.','If an activity spans several weeks, keep your files so you can pick up where you left off.')),
    el('div','planWeek',prev,el('label','',t('Ver semana','View week'),week),next),list,
    el('h2','',t('Quando vou entregar cada projeto?','When is each project due?')),milestones,
    button(t('Baixar plano completo (.md)','Download full plan (.md)'),download,'btn'))
  update(true)
  return panel
}
