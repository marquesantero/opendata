import {el} from '../dom.mjs'
import {stage,grid,selector,checkBox} from './learning-ui.mjs'
import {combine} from './learning-model.mjs'

export function mount(b,{t,state}){
  const {node,view,summary,controls}=stage(b,t,reset)
  const keys=b.keys.map(k=>[k,'#'+k])
  const trip=t('Viagem','Trip'),amount=t('Centavos','Cents')
  const cents=n=>n+t(n===1?' centavo':' centavos',n===1?' cent':' cents')
  const mapping=el('div','chargeStrip')
  const fields=b.charges.map(([key,n],i)=>selector(t('Cobrança ','Charge ')+(i+1)+' · '+cents(n),keys,key,x=>{
    state.ids[i]=x
    draw()
  }))
  mapping.append(...fields)
  node.insertBefore(el('p','benchGuide',t('Cada cobrança aponta para uma viagem. Troque o número de uma delas e siga as linhas até o resultado.','Each charge points to a trip. Change one trip ID and follow the rows into the result.')),controls)
  node.insertBefore(mapping,controls)
  function reset(){
    state.ids=b.charges.map(([key])=>key)
    state.left=true
    state.group=false
    init()
  }
  function init(){
    fields.forEach((f,i)=>{f.querySelector('select').value=state.ids[i]})
    controls.replaceChildren(selector(t('Junção','Join'),[['left','LEFT JOIN'],['inner','INNER JOIN']],state.left?'left':'inner',x=>{state.left=x==='left';draw()}),
      checkBox(t('Somar por viagem antes do JOIN','Sum by trip before joining'),state.group,value=>{state.group=value;draw()}))
    draw()
  }
  function draw(){
    const fees=b.charges.map(([,n],i)=>[state.ids[i],n])
    const rows=combine(b.keys,fees,state.left,state.group)
    const map=el('div','joinTrace')
    map.setAttribute('aria-hidden','true')
    for(const key of b.keys){
      const matches=fees.filter(([k])=>k===key).map(([,n])=>n)
      const out=rows.filter(([k])=>k===key)
      const line=el('div','joinLane',el('b','',trip+' #'+key),el('span','chargeValues',matches.length?matches.map(cents).join(state.group?' + ':' / '):t('Sem cobrança','No charge')),
        el('span','joinArrow','→'),el('strong',out.length>1?'multiple':'',out.length===1?t('1 linha','1 row'):t(out.length+' linhas',out.length+' rows')))
      map.append(line)
    }
    const table=grid(t('Linhas após o JOIN','Rows after the JOIN'),[trip,amount],rows,t)
    const repeated=b.keys.filter(k=>rows.filter(r=>r[0]===k).length>1)
    const unpaid=b.keys.filter(k=>!state.ids.includes(k))
    const total=rows.reduce((a,[,n])=>a+(n??0),0)
    view.replaceChildren(map,table)
    const ids=keys=>keys.map(k=>'#'+k).join(', ')
    summary.textContent=t('Viagens na origem','Source trips')+' · '+b.keys.length+'   /   COUNT(*) · '+rows.length+'   /   '+t('Total','Total')+' · '+cents(total)+'. '+
      (repeated.length?t('Mais de uma linha para ','Multiple rows for ')+ids(repeated)+'. ':t('Cada viagem aparece no máximo uma vez. ','Each trip appears at most once. '))+
      (unpaid.length?(state.left?t('Sem cobrança, com NULL para ','No charge, NULL for '):t('Fora do resultado ','Missing from the result '))+ids(unpaid)+'.':'')
  }
  if(state.ids)init()
  else reset()
  return node
}
