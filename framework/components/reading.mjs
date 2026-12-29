import {el} from '../dom.mjs'

export function mount(b){
  if(b.type==='heading')return el('h2','',b.body)
  if(b.type==='note')return el('p','note',b.body)
  if(b.type==='reveal')return el('details','reveal',el('summary','',b.title),el('p','',b.body))
  const p=el('p')
  b.body.split(/(`[^`]+`|\*\*[^*]+\*\*)/).forEach((part,i)=>{
    if(i%2===0)p.append(part)
    else p.append(part.startsWith('*')?el('strong','',part.slice(2,-2)):el('code','',part.slice(1,-1)))
  })
  return p
}
