import {button} from '../dom.mjs'
import {stage,grid} from './learning-ui.mjs'

// Only the last column changes. Keep the source cells visible for comparison.
export function mount(b,{state,t}){
  const {node,controls,view,summary}=stage(b,t,()=>select(0))
  function select(i){
    state.selected=i
    const version=b.versions[i]
    Array.from(controls.children).forEach((control,n)=>control.setAttribute('aria-pressed',String(i===n)))
    const table=grid(version.label,b.headers,b.rows.map((row,n)=>[...row,version.values[n]]),t)
    for(const cell of table.querySelectorAll('td:last-child')){
      const mark=document.createElement('mark')
      mark.textContent=cell.textContent
      cell.replaceChildren(mark)
    }
    view.replaceChildren(table)
    summary.textContent=version.feedback
  }
  b.versions.forEach((v,i)=>controls.append(button(v.label,()=>select(i))))
  select(state.selected??0)
  return node
}
