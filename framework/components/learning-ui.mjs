import {el,button} from '../dom.mjs'

export function readout(){
  const p=el('p','readout')
  p.setAttribute('role','status')
  p.setAttribute('aria-atomic','true')
  return p
}

export function stage(b,t,reset){
  const controls=el('div','benchControls')
  const view=el('div','benchView')
  const summary=readout()
  const restore=button(t('Restaurar exemplo','Reset example'),reset,'benchReset')
  const heading=el('div','benchHeading',el('h3','',b.title),restore)
  const node=el('section','bench '+b.type+'Bench',heading,controls,view,summary)
  return {node,controls,view,summary}
}

export function selector(label,items,value,change){
  const select=el('select')
  for(const [key,text] of items)select.add(new Option(text,String(key)))
  select.value=String(value)
  select.onchange=()=>change(select.value)
  return el('label','benchField',label,select)
}

export function checkBox(label,value,change){
  const field=el('input')
  field.type='checkbox'
  field.checked=value
  field.onchange=()=>change(field.checked)
  return el('label','benchToggle',field,label)
}

export function grid(title,headers,rows,t){
  const table=el('table','readingGrid')
  const body=el('tbody')
  table.append(el('caption','',title),el('thead','',el('tr','',...headers.map(s=>{
    const th=el('th','',s)
    th.scope='col'
    return th
  }))),body)
  for(const row of rows)body.append(el('tr','',...row.map(v=>el('td','',v===null?el('em','missing','NULL'):String(v)))))
  if(!rows.length){
    const td=el('td','',t('Nenhuma linha atende aos filtros.','No rows match the filters.'))
    td.colSpan=headers.length
    body.append(el('tr','',td))
  }
  const box=el('div','readingScroll',table)
  box.tabIndex=0
  box.setAttribute('role','region')
  box.setAttribute('aria-label',title)
  return box
}
