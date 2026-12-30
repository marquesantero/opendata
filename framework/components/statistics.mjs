import {el,button} from '../dom.mjs'
import {stage} from './learning-ui.mjs'

export function percent(n,d,lang){
  return d?(100*n/d).toLocaleString(lang==='pt'?'pt-BR':'en-US',{maximumFractionDigits:1})+'%':'—'
}
export function meter(n,d,lang){
  const bar=el('progress')
  bar.max=d||1
  bar.value=n
  bar.setAttribute('aria-label',n+' / '+d)
  return el('div','ratioMeter',el('b','',n+' / '+d),bar,el('b','',percent(n,d,lang)))
}

export function mount(b,{state,t,lang}){
  const ratio=b.type==='ratio'
  const {node,controls,view,summary}=stage(b,t,()=>draw(b.initial??0))
  if(b.mode==='mean'){
    const slider=el('input')
    const first=b.values.at(-1)
    Object.assign(slider,{type:'range',min:first,max:b.limit,step:b.step,value:state.value??first})
    const value=el('span')
    slider.setAttribute('aria-label',b.title)
    controls.append(el('label','waitRange',b.title,value,slider))
    const change=()=>{
      state.value=slider.valueAsNumber
      const numbers=[...b.values.slice(0,-1),state.value]
      const sum=numbers.slice(0,-1).reduce((a,x)=>a+x,0)
      const mean=(sum+state.value)/numbers.length
      const mid=Math.floor(numbers.length/2)
      value.textContent=state.value+' min'
      slider.setAttribute('aria-valuetext',value.textContent)
      const sorted=el('span')
      numbers.forEach((n,i)=>sorted.append(i?' · ':'',i===mid?el('mark','',n):n))
      view.replaceChildren(el('div','waitPair',
        el('div','',t('Média','Mean'),el('strong','',mean.toLocaleString(lang)+' min'),'('+sum+' + '+state.value+') ÷ '+numbers.length),
        el('div','',t('Mediana','Median'),el('strong','',numbers[mid]+' min'),sorted)))
    }
    view.setAttribute('aria-live','polite')
    slider.oninput=change
    node.querySelector('.benchReset').onclick=()=>{slider.value=first;change()}
    change()
    return node
  }
  function draw(i){
    state.selected=i
    Array.from(controls.children).forEach((item,j)=>item.setAttribute('aria-pressed',i===j))
    if(ratio){
      const {count,feedback}=b.options[i]
      view.replaceChildren(meter(count,b.total,lang))
      summary.textContent=feedback
      view.setAttribute('aria-live','polite')
      return
    }
    const values=i?[...b.values,...b.extra].sort((a,z)=>a-z):b.values
    const mark=b.mode==='p90'?Math.ceil(values.length*.9)-1:i?Math.floor(values.length/2):-1
    const bars=el('ol','waitBars')
    values.forEach((v,j)=>{
      const bar=el('progress')
      bar.max=Math.max(...values)
      bar.value=v
      bar.setAttribute('aria-hidden','true')
      bars.append(el('li',j===mark?'picked':'',el('span','',j+1+t('º','')),bar,el('b','',v+' min')))
    })
    view.replaceChildren(bars)
    summary.textContent=b.comments[i]
  }
  const labels=ratio?b.options.map(o=>o.label):b.labels
  labels.forEach((label,i)=>controls.append(button(label,()=>draw(i))))
  draw(state.selected??b.initial??0)
  return node
}
