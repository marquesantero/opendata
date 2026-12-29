// Navigation always points to existing curriculum IDs. Keep answers out of headings.
const Study=(()=>{
 const short={
  start:['01.01','03.04','04.01'], files:['01.02','02.05','03.01'],
  events:['05.04','05.05','06.06'],systems:['06.02','06.04','10.03'],
  reliability:['07.03','08.03','08.06'],architecture:['09.02','10.06','11.01']
 }
 const modules={
  sql:'03.01 03.02 03.05 03.04 05.06 03.03 08.02 04.03 05.01 07.04 05.04 06.03 09.02 07.02 09.01 P03',
  model:'04.01 04.01 04.02 04.03 04.05 08.03 04.06 12.02 P04',
  ingest:'02.01 11.03 09.02 05.01 05.02 05.05 05.06 05.05 05.04 08.03 07.02 07.01 07.03 07.06 06.05 06.06 05.03 08.06 09.03 07.06 P05',
  quality:'08.01 08.01 08.02 05.05 08.04 08.03 08.06 08.05 02.06 08.01 08.04 08.03 08.06 09.04 P08'
 }
 const companions=Object.fromEntries(Object.entries(modules).map(([key,codes])=>[key,codes.split(' ')]))
 const companion=(course,n)=>companions[course][Number(n)]
 function mountReferences(key,catalog){
  const travel=main.querySelector('.travel')
  if(!travel)return
  const details=document.createElement('details'),summary=document.createElement('summary')
  details.className='material bridge lessonReferences'
  summary.textContent=t('Na biblioteca · Notebooks do Databricks','In the library · Databricks notebooks')
  details.append(summary)
  for(const [course,{modules}] of Object.entries(modulesByCourse)){
   const related=modules.filter(m=>companion(course,m[0])===key)
   if(!related.length)continue
   const heading=document.createElement('p')
   heading.textContent=catalog[course].title
   details.append(heading)
   for(const m of related){
    const link=document.createElement('a')
    link.href=url(course)+'/m'+m[0]
    link.textContent=t('Módulo ','Module ')+m[0]+' · '+m[lang+1]
    details.append(link)
   }
  }
  if(details.childElementCount>1)travel.after(details)
 }
 const quick=k=>short[k]?'<p class="bridge">'+t('Aulas para praticar','Practice lessons')+' '+short[k].map(code=>'<a href="'+courseLink(code)+'">'+code+'</a>').join(' · ')+'</p>':''
 const questions=[
 ['Dois pedidos têm três itens. Quantas linhas há na tabela de itens?','Two orders contain three items. How many rows are in the items table?','2','3',1,'01.01','Cada linha representa um item.','Each row represents one item.'],
 ['O preço está em 80. Depois de price = price + 5, o que print(price) mostra?','The price starts at 80. After price = price + 5, what does print(price) show?','85','80',0,'02.01','O valor calculado substitui o anterior.','The calculated value replaces the previous one.'],
 ['Uma venda tem dois itens. Quantas vezes o valor da venda aparece depois do JOIN com esses itens?','A sale has two items. How often does its total appear after joining those items?','1','2',1,'03.04','Cada item leva uma cópia do total.','Each item carries a copy of the total.'],
 ['Uma venda de janeiro foi paga em fevereiro. Em que mês entra no caixa?','A January sale was paid in February. Which month gets the cash?','Janeiro|January','Fevereiro|February',1,'04.03','A data de pagamento determina a entrada no caixa.','Payment date determines the cash period.'],
 ['Um evento idêntico chegou de novo. Quantas alterações aplico ao todo?','The exact same event arrived twice. How many changes should I apply in total?','1','2',0,'05.05','A chave e a versão permitem reconhecer o reenvio.','The key and version identify a retry.'],
 ['Uma tarefa recebe 90% dos registros. O que investigar primeiro?','One task gets 90% of rows. What do you investigate first?','Distribuição das chaves|Key distribution','Preço da máquina|Machine price',0,'06.04','Uma chave muito frequente concentra trabalho.','A frequent key can concentrate work.'],
 ['O destino gravou o lote, mas a resposta se perdeu. Qual é o próximo passo?','The destination committed a batch but the response was lost. What comes next?','Repetir o INSERT|Repeat the INSERT','Verificar o lote no destino|Check the batch at the destination',1,'07.03','Repetir sem verificar pode duplicar a carga.','A blind retry may duplicate data.'],
 ['Duas cobranças mudaram em +10 e −10. O total detecta o erro?','Two charges changed by +10 and −10. Will the total reveal the error?','Não|No','Sim|Yes',0,'08.03','Compare por pedido para evitar compensações.','Compare each order to catch offsetting errors.'],
 ['Uma pessoa precisa da contagem por loja. Qual acesso você oferece primeiro?','Someone needs counts by store. Which access do you offer first?','Pedidos individuais|Individual orders','Visão agregada|Aggregate view',1,'09.02','Comece com o menor acesso que atende à finalidade.','Start with the least access that meets the purpose.'],
 ['O custo por hora caiu pela metade e a duração triplicou. Quanto custa agora?','Hourly cost halved and duration tripled. What does a run cost now?','1,5×|1.5×','0,5×|0.5×',0,'10.02','Multiplique tarifa por duração.','Multiply rate by duration.'],
 ['A equipe tolera perder até 5 minutos de dados. Qual objetivo define essa perda?','The team accepts losing up to 5 minutes of data. Which objective defines that loss?','RTO','RPO',1,'11.06','RTO mede o tempo de recuperação. RPO mede a perda aceitável.','RTO measures recovery time. RPO describes acceptable data loss.'],
 ['Outra equipe precisa reproduzir a entrega. O que enviar?','A different team needs to reproduce the delivery. What do you send?','Entradas, versões e testes|Inputs, versions and tests','Uma foto do painel|A dashboard screenshot',0,'12.04','A reprodução exige fontes e critérios verificáveis.','Reproduction needs sources and testable criteria.']
 ]
 const extension=new Set(Edition.extensions)
 const time=(n,p)=>p?(n===11?[240,480]:n<3?[60,120]:[120,240]):n<3?[20,40]:[35,60]
 function estimate(a,full){
  const mins=a.units.filter(u=>full||!extension.has(u.id)).reduce(([l,h],u)=>{
   const [x,y]=time(a.index,u.id.startsWith('P'));return [l+x,h+y]
  },[0,0])
  return mins.map(x=>(x/60).toLocaleString(lang?'en-US':'pt-BR',{maximumFractionDigits:1})).join('–')+' h'
 }
 function area(a){
  const n=a.index,q=questions[n],project=a.units.at(-1).id
  const options=q.slice(2,4).map((v,i)=>'<button data-ready="'+n+'" data-index="'+i+'">'+(v.split('|')[lang]||v)+'</button>').join('')
  return `<div class="studyGuide"><p>${t('Essencial','Core')} · ${estimate(a,false)}${estimate(a,true)===estimate(a,false)?'':' · '+t('Com aulas opcionais','With optional lessons')+' · '+estimate(a,true)}</p>
  <details><summary>${t('Teste seus conhecimentos','Check your understanding')}</summary>
  <p>${q[lang]}</p><div class="odChoices">${options}</div><div role="status"></div></details>
  <a href="${courseLink(project)}">${t('Abrir projeto','Open project')} ${project} ↗</a></div>`
 }
 // Only the curriculum determines workload and prerequisite order. No learner data.
 function plan(track,hours){
  const short=new Set()
  function include(id){
   if(short.has(id))return
   short.add(id)
   findUnit(id).requires.forEach(include)
  }
  if(track==='sql')include('P03')
  if(!['sql','core','all'].includes(track)||![2,4,6,8].includes(hours))throw Error('plan')
  const weeks=[],budget=hours*60
  let min=0,max=0
  for(const area of outline)for(const unit of area.units){
   if(track==='sql'?!short.has(unit.id):track==='core'&&extension.has(unit.id))continue
   const [lo,hi]=time(area.index,unit.id.startsWith('P'))
   min+=lo;max+=hi
   let left=hi
   while(left){
    let week=weeks.at(-1)
    if(!week||left>budget-week.used){
     week={used:0,items:[]}
     weeks.push(week)
    }
    const minutes=Math.min(left,budget)
    week.items.push({id:unit.id,minutes,part:Math.ceil((hi-left)/budget)+1,parts:Math.ceil(hi/budget)})
    week.used+=minutes
    left-=minutes
   }
  }
  return {weeks,min,max}
 }
 const duration=m=>[m>=60?Math.floor(m/60)+' h':'',m%60?m%60+' min':''].filter(Boolean).join(' ')
 function planner(){
  return `<details class="studyPlan"><summary>${t('Montar meu plano semanal','Plan my week')}</summary>
   <div class="planFields"><label>${t('O que você quer estudar?','What would you like to study?')}
    <select data-track><option value="sql">${t('Primeiro relatório SQL','First SQL report')}</option>
     <option value="core" selected>${t('Formação essencial','Core curriculum')}</option>
     <option value="all">${t('Formação completa','Full curriculum')}</option></select></label>
   <label>${t('Horas por semana','Hours per week')}<select data-hours>${[2,4,6,8].map(n=>'<option '+(n===4?'selected':'')+' value="'+n+'">'+n+' h</option>').join('')}</select></label></div>
   <p data-total role="status"></p>
   <p>${t('O plano usa o maior tempo estimado de cada atividade. Se um projeto durar mais de uma semana, guarde os arquivos para continuar.','We use the longer estimate for each activity to give you some breathing room. If a project takes more than a week, keep working with the same files.')}</p>
   <div data-milestones class="milestones"></div>
   <div class="planFields"><label>${t('Ver semana','View week')}<select data-week></select></label>
   <button data-download-plan type="button">${t('Baixar plano completo (.md)','Download full plan (.md)')}</button></div>
   <ol data-week-list></ol></details>`
 }
 function mountPlan(){
  const el=main.querySelector('.studyPlan')
  if(!el)return
  const select=k=>el.querySelector('[data-'+k+']')
  const track=select('track'),hours=select('hours'),week=select('week')
  const label=i=>t('Semana ','Week ')+(i+1)
  const title=item=>item.id+' · '+unitText(findUnit(item.id))[0]+(item.parts>1?t(' · parte ',' · part ')+item.part+'/'+item.parts:'')
  let weeks
  function draw(){
   select('week-list').replaceChildren(...weeks[Number(week.value)].items.map(item=>{
    const li=document.createElement('li'),link=document.createElement('a'),small=document.createElement('small')
    link.href=courseLink(item.id)
    link.textContent=title(item)
    small.textContent=duration(item.minutes)
    li.append(link,small)
    return li
   }))
  }
  function update(){
   const result=plan(track.value,Number(hours.value))
   weeks=result.weeks
   select('total').textContent=weeks.length+t(' semanas · ',' weeks · ')+duration(result.min)+' – '+duration(result.max)+t(' de estudo',' of study')
   week.replaceChildren(...weeks.map((w,i)=>new Option(label(i)+' · '+duration(w.used),String(i))))
   const milestones=select('milestones')
   milestones.replaceChildren()
   weeks.forEach((w,i)=>{
    for(const item of w.items){
     if(!['P03','P06','P09','P12'].includes(item.id)||item.part!==item.parts)continue
     const button=document.createElement('button'),project=document.createElement('strong')
     button.type='button'
     button.dataset.index=i
     project.textContent=item.id
     button.append(project,' · '+label(i))
     milestones.append(button)
    }
   })
   milestones.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    week.value=b.dataset.index
    draw()
    week.focus()
   }
   draw()
  }
  track.onchange=hours.onchange=update
  week.onchange=draw
  select('download-plan').onclick=()=>{
   const root=location.protocol==='file:'?'https://opendata.intentus.dev/':new URL(location.pathname,location.href).href
   const lines=['# Open Data · '+track.selectedOptions[0].textContent,'',select('total').textContent,
    t('Estimativa de estudo. Reserve tempo extra para revisões e laboratórios externos.','Estimated study time. Allow extra time for reviews and external labs.')]
   weeks.forEach((w,i)=>{
    lines.push('','## '+label(i)+' · '+duration(w.used),'')
    for(const item of w.items)lines.push('- [ ] ['+title(item)+']('+root+courseLink(item.id)+') · '+duration(item.minutes))
   })
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/markdown;charset=utf-8'}))
   a.download='Open-Data-'+track.value+'-'+hours.value+'h-'+(lang?'EN':'PT')+'.md'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  el.addEventListener('toggle',()=>{if(el.open&&!weeks)update()})
 }
 function intro(){
  return `<p>${t('Já conhece parte do conteúdo? Confira os pré-requisitos da área que quer estudar ou faça o teste antes de começar.','Already familiar with some topics? Check the prerequisites for the area you want to study or try the quick quiz first.')}</p>
  <p class="bridge"><a href="${url('library')}">${t('Abrir a biblioteca','Open the library')}</a> · ${t('Consulte os conceitos e os notebooks opcionais do Databricks.','Look up a concept or browse the optional Databricks notebooks.')}</p>
  <p>${t('As estimativas incluem o projeto guiado e ainda não foram testadas com turmas. Reserve tempo extra para revisões e laboratórios externos.','Time estimates include the guided project. We haven’t tested them with a class yet. Allow extra time for review and external labs.')}</p>${planner()}`
 }
 function unit(a,u){
  const label=u.id.startsWith('P')?t('Projeto','Project'):extension.has(u.id)?t('Opcional','Optional'):t('Essencial','Core')
  return '<div class="odUnit">'+relatedUnit(u.id)+'<small>'+label+' · '+time(a.index,u.id.startsWith('P')).join('–')+' min</small></div>'
 }
 function answer(b){
  const n=Number(b.dataset.ready),q=questions[n],ok=Number(b.dataset.index)===q[4]
  const key=ok?outline[n].units.at(-1).id:q[5]
  const p=document.createElement('p'),link=document.createElement('a')
  link.href=courseLink(key)
  link.textContent=key+' · '+unitText(findUnit(key))[0]
  p.append(q[6+lang]+' ',ok?t('Quer tentar sem o roteiro? ','Ready to try without guidance? '):t('Vale rever ','Review '),link)
  b.parentElement.nextElementSibling.replaceChildren(p)
 }
 return {area,unit,intro,plan,mountPlan,quick,short,companions,companion,mountReferences,answer,estimate,time}
})()
