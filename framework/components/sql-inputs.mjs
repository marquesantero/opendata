import {el,button,link} from '../dom.mjs'
import {download} from './lab.mjs'
import {listing,details,table} from './query-results.mjs'
import {sqlFiles,setup} from '../sql-data.mjs'
import {CaseFormat} from '../join.mjs'

export function tabs(labels,initial,select){
  const group=el('div','options queryTabs')
  const update=i=>Array.from(group.children).forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
  labels.forEach((label,i)=>group.append(button(label,()=>{update(i);select(i)})))
  update(initial)
  return group
}
export function visual(b,{state,lang,t}){
  const money=v=>CaseFormat.money(v,Number(lang==='en'))
  const band=el('div','queryBand')
  function add(title,caption){band.append(el('div','',el('strong','',title),el('span','',caption)))}
  if(b.visual==='rates'){
    add('5 / 7',t('Entregues','Delivered'))
    add('4 / 5',t('No prazo entre entregues','On time among deliveries'))
    add('4 / 7',t('No prazo entre válidos','On time among eligible'))
  }
  if(b.visual==='scale'){
    add('100 000',t('Registros','Records'))
    add('1',t('Busca por ID','ID lookup'))
    add('99%',t('Filtro amplo','Broad filter'))
  }
  if(b.visual==='files'){
    for(const name of ['orders.csv','orders.parquet']){
      const value=sqlFiles[name]
      const data=name.endsWith('.csv')?new TextEncoder().encode(value):Uint8Array.from(atob(value),c=>c.charCodeAt(0))
      add(download(name,new Blob([data])),data.length+' bytes')
    }
  }
  if(b.visual==='cash'){
    band.className='balanceBars'
    for(const [id,v] of b.expected){
      const bar=el('span')
      bar.style.height=v/10+'px'
      band.append(el('div','',el('b','',v),bar,id))
    }
  }
  if(b.visual==='join'){
    const items=el('div','goods')
    function show(i){
      state.order=i
      items.replaceChildren(el('strong','',money(i?80:120)),'→')
      for(const j of i?[2]:[0,1]){
        const art=new DOMParser().parseFromString(basketArt(j).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml')
        items.append(el('div','product',art.documentElement,el('b','','ABC'[j]+' · '+money([70,50,80][j]))))
      }
    }
    show(state.order??0)
    return el('div','bench queryJoin',tabs([1001,1002].map(n=>t('Pedido ','Order ')+n),state.order,show),items)
  }
  return band
}
export const setupFor=(b,intact)=>[setup,b.extra,b.scenario==='audit'&&!intact?b.scenariosSQL[1][1]:''].filter(Boolean).join('\n')
export function sources(b,{t,lang},intact){
  const body=el('div','benchView')
  const names=['orders','items','payments']
  const about=[
    t('Uma linha por pedido. canceled vale 1 quando a compra foi cancelada.','One row per order. A canceled purchase has canceled = 1.'),
    t('Uma linha por item do pedido.','One row per order item.'),
    t('Uma linha por lançamento. Um valor negativo reduz o caixa.','One row per posting. Negative values reduce cash.')]
  function show(i){
    const name=names[i]+'.csv'
    const [columns,...data]=sqlFiles[name].trim().split('\n').map(s=>s.split(','))
    const rows=data.map(row=>row.map((x,j)=>x&&columns[j].endsWith('_on')?CaseFormat.date(x,Number(lang==='en')):x||null))
    body.replaceChildren(el('p','',about[i]),table({columns,rows},t),el('div','options',download(name,sqlFiles[name])))
  }
  show(0)
  const script=listing(setupFor(b,intact))
  return {node:details(t('Ver tabelas de origem e SQL de carga','View source tables and setup SQL'),tabs(names,0,show),body,
    details(t('Como montamos a base deste exercício?','How did we prepare this exercise?'),script)),script}
}

export function external(b,ctx,onChange){
  const {t,lang,source,mode}=ctx
  const sample=Object.assign(el('input'),{id:'sample',type:'checkbox',checked:!!source.local})
  const info=el('small')
  const origin=Object.assign(link(b.credit+' ↗',b.link,'portalLink'),{target:'_blank',rel:'noopener'})
  function refresh(){
    const label=mode==='ibge'?t('UFs e registros municipais','Federal units and municipal records'):t('Cadastro e observações de 2023','Directory entries and 2023 observations')
    const pack=source.pack
    info.textContent=pack?label+' · '+pack.states+' / '+pack.cities+' · '+pack.time:source.local?
      t('A próxima execução usa os arquivos locais.','The next run uses local files.'):
      t('A primeira execução busca duas listas públicas no seu navegador. As próximas usam a mesma cópia.',
        'Your browser fetches two public lists on the first run. Later runs reuse that snapshot.')
  }
  sample.onchange=()=>{
    onChange()
    source.local=sample.checked
    delete source.pack
    refresh()
  }
  refresh()
  const note=t('O navegador separa as listas de dados da resposta JSON. O DuckDB lê cada lista com este SQL.',
    'The browser extracts the data arrays from the JSON responses. DuckDB reads each array using this SQL.')
  const fields=lang==='en'&&mode==='ibge'?' IBGE uses Portuguese field names. For example, sigla is the state abbreviation and regiao.nome is the region name. The query translates the five region labels and preserves official place names.':''
  return {refresh,node:el('div','bench',origin,el('label','benchToggle',sample,
    t('Usar os dados de 27/12/2026 sem chamar a API','Use the Dec 27, 2026 snapshot without contacting the API')),info,
    details(t('Como os dados da API viram tabelas?','How do API records become tables?'),el('p','',note+fields),listing(b.loadSQL)))}
}
