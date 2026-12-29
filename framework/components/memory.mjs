import {el,button} from '../dom.mjs'
import {stage,selector} from './learning-ui.mjs'
import {references} from './learning-model.mjs'

export function mount(b,{t,state}){
  const {node,controls,view,summary}=stage(b,t,reset)
  const original=t('fila','queue'),trial=t('teste','trial')
  const assignment=copy=>trial+' = '+original+(copy?'.copy()':'')
  const operation=button('',()=>{state.appended=!state.appended;draw()},'btn')
  function reset(){
    Object.assign(state,{copy:false,value:b.additions[0],appended:false})
    init()
  }
  function init(){
    controls.replaceChildren(selector(t('Atribuição','Assignment'),[['same',assignment(false)],['copy',assignment(true)]],state.copy?'copy':'same',v=>{
      state.copy=v==='copy';draw()
    }),selector(t('Bilhete','Ticket'),b.additions.map(v=>[v,v]),state.value,v=>{state.value=v;draw()}))
    draw()
  }
  function draw(){
    const {queue,trial:other}=references(b.values,state.copy,state.appended?state.value:null)
    const listing=(id,values)=>el('div','objectList',el('b','',id),...values.map((v,i)=>el('span',i>=b.values.length?'newItem':'',v)))
    const diagram=el('div','referenceMap'+(state.copy?' copied':''),el('code','',original),el('code','',trial),listing('#1',queue))
    diagram.setAttribute('aria-hidden','true')
    if(state.copy)diagram.append(listing('#2',other))
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox','0 0 80 100')
    svg.setAttribute('preserveAspectRatio','none')
    for(const start of [25,75]){
      const y=state.copy?start:50
      const path=document.createElementNS(svg.namespaceURI,'path')
      path.setAttribute('d','M0 '+start+' C40 '+start+' 40 '+y+' 78 '+y+' m-8 -5 l8 5 -8 5')
      svg.append(path)
    }
    diagram.append(svg)
    const call=trial+'.append("'+state.value+'")'
    operation.textContent=state.appended?t('Desfazer append','Undo append'):t('Executar append','Run append')
    const steps=el('div','operation',el('code','',call),operation)
    view.replaceChildren(diagram,steps)
    summary.textContent=original+' → #1 ['+queue.join(', ')+']. '+trial+' → '+(state.copy?'#2':'#1')+' ['+other.join(', ')+']. '+
      (queue===other?t('Os dois nomes apontam para a mesma lista.','Both names point to the same list.'):
        state.appended?t('Só a cópia recebeu o bilhete.','Only the copy received the ticket.'):t('As listas têm conteúdo igual e identidades diferentes.','Both lists have the same contents but distinct identities.'))
  }
  if(state.value)init()
  else reset()
  return node
}
