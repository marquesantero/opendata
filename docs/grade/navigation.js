// Use the curriculum for both directions, including the handoff between areas.
// Each workshop still owns its event handlers and any standalone lab shortcuts.
const LessonNav=(()=>{
 const text=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 function controls(key,units,list,i,{step='ig-step',standalone=false,titles,nextLabel}={}){
  const at=sequence.findIndex(u=>u.id===key)
  if(at<0)throw new Error('Unknown lesson '+key)
  const before=sequence[at-1],after=sequence[at+1]
  const nav=units.map((u,j)=>`<a href="${courseLink(u.id)}" ${u.id===key&&!standalone?'aria-current="page"':''}><span>${u.id}</span>${text(titles?.[j]??unitText(u)[0])}</a>`).join('')
  const labels=list.map(item=>text(item.label??item))
  const tabs=labels.map((label,j)=>`<button data-${step}="${j}" ${j===i?'aria-current="step"':''}><span>${j+1}</span>${label}</button>`).join('')
  let prev='<span></span>'
  if(i)prev=`<button data-${step}="${i-1}">← ${labels[i-1]}</button>`
  else if(before)prev=`<a href="${courseLink(before.id)}">← ${key===units[0].id?before.id:t('Anterior','Previous')}</a>`
  const next=i<labels.length-1
   ?`<button class="action" data-${step}="${i+1}">${t('Continuar','Continue')} →</button>`
   :`<a class="action" href="${after?courseLink(after.id):url('grade')}">${after?text(nextLabel??unitText(after)[0]):t('Voltar à grade','Back to curriculum')} →</a>`
  return {nav,tabs,prev,next}
 }
 return {controls}
})()
