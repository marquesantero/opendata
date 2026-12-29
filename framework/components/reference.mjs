import {el,link} from '../dom.mjs'
import {grid} from './learning-ui.mjs'

export function mount(b,{t,lang}){
  if(b.type==='related')return link(b.title+' →','#/'+lang+'/'+b.path,'lessonReference')
  if(b.type==='table')return grid(b.title,b.headers,b.rows,t)
  const group=el('section','readingBlock',el('h3','',b.title))
  if(b.type==='contrast'){
    group.append(el('dl','readingPair',...b.sides.map(({label,body})=>el('div','',el('dt','',label),el('dd','',body)))))
  }else if(b.type==='list'){
    group.append(el(b.ordered?'ol':'ul','readingList',...b.items.map(item=>el('li','',item))))
  }else{
    const sample=el('pre','readingCode',el('code','',b.code))
    sample.tabIndex=0
    sample.setAttribute('role','region')
    sample.setAttribute('aria-label',b.title)
    group.append(el('small','',b.language==='python'?'Python':b.language==='sql'?'SQL':t('Texto','Text')),sample)
  }
  return group
}
