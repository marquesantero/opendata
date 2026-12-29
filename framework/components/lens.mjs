import {el} from '../dom.mjs'
import {stage,grid,selector,checkBox} from './learning-ui.mjs'
import {project} from './learning-model.mjs'

export function mount(b,{state,t}){
  const {headers,rows}=b
  const {node,view,controls,summary}=stage(b,t,reset)
  function reset(){
    state.filters=headers.map(()=>-1)
    state.visible=headers.map(()=>true)
    init()
  }
  function init(){
    controls.replaceChildren()
    headers.forEach((label,k)=>{
      const values=new Map()
      rows.forEach((r,i)=>{if(!values.has(r[k]))values.set(r[k],i)})
      const options=[[-1,t('Todos','All')],...[...values].map(([v,i])=>[i,v===null?'NULL':typeof v==='string'?'"'+v+'"':String(v)])]
      controls.append(el('div','columnRule',selector(label,options,state.filters[k],x=>{state.filters[k]=Number(x);show()}),
        checkBox(t('Exibir ','Show ')+label,state.visible[k],v=>{state.visible[k]=v;show()})))
    })
    show()
  }
  function show(){
    const output=project(rows,state.filters,state.visible)
    const columns=headers.filter((_,i)=>state.visible[i])
    const hidden=headers.filter((_,i)=>!state.visible[i]&&state.filters[i]>=0)
    const only=columns.length===1
    controls.querySelectorAll('input').forEach(input=>{input.disabled=only&&input.checked})
    view.replaceChildren(grid(t('Resultado','Result'),columns,output,t))
    summary.textContent=t('Linhas selecionadas','Selected rows')+' · '+output.length+' / '+rows.length+
      '  ·  '+t('Colunas visíveis','Visible columns')+' · '+columns.length+' / '+headers.length+
      (hidden.length?t('. O filtro continua usando ','. Still filtering by ')+hidden.join(', ')+'.':'')
  }
  if(state.filters)init()
  else reset()
  node.insertBefore(el('p','benchGuide',t('Escolha os valores que quer manter. Desmarque uma coluna para escondê-la sem perder o filtro. Mantenha pelo menos uma coluna visível.','Choose which values to keep. Uncheck a column to hide it while keeping its filter. Leave at least one column visible.')),controls)
  return node
}
