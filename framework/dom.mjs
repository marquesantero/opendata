export function el(tag,cls='',...children){
  const e=document.createElement(tag)
  if(cls)e.className=cls
  e.append(...children)
  return e
}
export function button(label,action,cls=''){
  const b=el('button',cls,label)
  b.type='button'
  b.onclick=action
  return b
}
export function link(label,href,cls=''){
  const a=el('a',cls,label)
  a.href=href
  return a
}
export function status(){
  const s=el('div','response')
  s.setAttribute('role','status')
  return s
}
export function feedback(s,pass,body,t){
  s.className='response '+(pass?'right':'retry')
  s.replaceChildren(el('strong','',pass?t('Isso mesmo. ','That’s right. '):t('Tente de novo. ','Try again. ')),body)
}

// Route styles are fixed by the platform, never supplied by a lesson.
export function styleSheet(href,signal){
  return new Promise((resolve,reject)=>{
    if(signal.aborted)return resolve()
    const sheet=el('link')
    sheet.rel='stylesheet'
    sheet.href=href
    sheet.onload=resolve
    sheet.onerror=reject
    signal.addEventListener('abort',()=>{sheet.remove();resolve()},{once:true})
    document.head.append(sheet)
  })
}
