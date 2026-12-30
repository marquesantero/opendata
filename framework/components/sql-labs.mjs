import {el,link,button} from '../dom.mjs'
import {sources} from '../sql-sources.mjs'
import {sqlFiles} from '../sql-data.mjs'
import {download} from './lab.mjs'
import {details,prose} from './query-results.mjs'
import {mount} from './query.mjs'

const titles=t=>({lab:t('Laboratório livre','SQL playground'),ibge:'IBGE',world:t('Banco Mundial','World Bank')})
export function links(href,lang,t,mode){
  const nav=el('nav','sqLabs options')
  nav.setAttribute('aria-label',t('Laboratórios de SQL','SQL labs'))
  for(const id of lang==='pt'?['lab','ibge','world']:['lab','world','ibge']){
    const a=link(titles(t)[id],href+'/'+id,'portalLink')
    if(mode===id)a.setAttribute('aria-current','page')
    nav.append(a)
  }
  return mode?nav:el('section','bench',el('h3','',t('Quer testar outra ideia?','Have another idea to test?')),
    el('p','',t('Use seus arquivos ou consulte dados públicos de verdade.','Bring your own data or query live public datasets.')),nav)
}
export function guide(t){
  const external=(title,href)=>Object.assign(link(title,href,'portalLink'),{target:'_blank',rel:'noopener'})
  return details(t('Como funciona o banco?','How does the database work?'),
    el('p','',t('O DuckDB roda no navegador. A primeira consulta carrega cerca de 13 MB. Nas aulas, cada execução recria a base, salvo na sequência com duas sessões. O laboratório livre mantém o banco aberto. Os comandos rodam em sequência. O painel destaca o último resultado e guarda uma prévia dos anteriores. Use BEGIN e COMMIT para agrupar escritas.',
      'DuckDB runs in your browser. The first query loads about 13 MB. Guided exercises start fresh on each run except in the two-session sequence. The playground keeps the database open. Statements run in order. The last result is highlighted and earlier results have previews. Use BEGIN and COMMIT to group writes.')),
    el('p','',t('A tabela e o CSV incluem até 10 mil linhas ou dois milhões de caracteres. Confira o total antes de exportar. As aulas usam até 9 segundos de execução e 128 MB no DuckDB. No laboratório livre são 45 segundos e 256 MB. Esc e Tab saem do editor. Evite dados sensíveis.',
      'The table and CSV include up to 10,000 rows or two million characters. Check totals before exporting. Lessons allow 9 seconds and 128 MB in DuckDB. The playground allows 45 seconds and 256 MB. Use Esc then Tab to leave the editor. Avoid sensitive data.')),
    el('div','options',...['orders.csv','items.csv','payments.csv'].map(k=>download(k,sqlFiles[k])),
      external(t('Licenças','Licenses'),'sql/NOTICE.txt'),external('DuckDB ↗','https://duckdb.org/docs/stable/sql/introduction')))
}
const markdown=s=>s?.replace(/<\/?code>/g,'`').replace(/<\/?b>/g,'**')
export function openLab(mode,{lang,t,signal,href,memory,modeling}){
  const api=sources(Number(lang==='en'),t)
  const free=mode==='lab'
  const list=free?[api.lesson(mode)]:api.series(mode)
  if(free&&modeling){
    list[0]={...list[0],extra:modeling.labs[Number(lang==='en')],sql:'SELECT * FROM f_cash ORDER BY posted_on, event_id;'}
  }
  const title=el('h1','',titles(t)[mode])
  const slot=el('div','workshop')
  const back=()=>link('← '+t('Voltar à aula ','Back to lesson ')+href.split('/').at(-1),href,'portalLink')
  const page=el('article','lesson',back(),title,links(href,lang,t,mode),slot,guide(t))
  const source={}
  let active
  signal.addEventListener('abort',()=>active?.abort(),{once:true})
  function show(i,focus=false){
    active?.abort()
    active=new AbortController()
    const item=list[i],key=mode+'-'+i
    memory.set(mode,i)
    if(!memory.has(key))memory.set(key,{})
    const state=memory.get(key)
    const b={...item,starter:item.sql,hint:markdown(item.tip),id:key}
    const ctx={mode,lang,t,state,source,step:i,signal:active.signal,fileData:api.fileData,report(){}}
    slot.replaceChildren()
    if(!free){
      const menu=el('select')
      menu.setAttribute('aria-label',t('Etapa','Step'))
      list.forEach((v,j)=>menu.add(new Option((j+1)+' · '+v.label,String(j))))
      menu.value=String(i)
      menu.onchange=()=>show(Number(menu.value),true)
      slot.append(el('div','stepBar',menu,el('span','',(i+1)+' / '+list.length)),el('h2','',item.title))
    }
    slot.append(prose(markdown(item.task)),mount(b,ctx))
    if(item.why)slot.append(prose(markdown(item.why)))
    if(item.memo){
      const field=Object.assign(el('textarea'),{rows:4,maxLength:4000,value:state.note??''})
      field.oninput=()=>{state.note=field.value}
      slot.append(el('label','batchNote benchField',t('Sua análise','Your analysis'),field))
    }
    const nav=el('div','paging')
    if(i)nav.append(button(t('← Voltar','← Back'),()=>show(i-1,true)))
    if(i+1<list.length)nav.append(button(t('Continuar →','Continue →'),()=>show(i+1,true),'btn'))
    else nav.append(back())
    slot.append(nav)
    if(focus){
      const heading=slot.querySelector('h2')
      heading.tabIndex=-1
      heading.focus()
      heading.scrollIntoView({block:'start'})
    }
  }
  show(memory.get(mode)??0)
  return page
}
