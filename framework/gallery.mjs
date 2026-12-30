import {draft} from './draft.mjs'
import {registry} from './registry.mjs'
import {el,link,button,status} from './dom.mjs'

const names={
  lens:['Filtros e colunas','Filters and columns'],join:['JOIN passo a passo','Tracing a JOIN'],
  memory:['Referências na memória','References in memory'],flow:['Falha e recuperação','Failure and recovery'],
  sandbox:['Comparar programas','Compare programs'],
  list:['Lista','List'],snippet:['Trecho de código','Code sample'],contrast:['Comparação lado a lado','Side-by-side comparison'],
  engineering:['Laboratório de engenharia','Engineering lab'],
  ingest:['Ingestão de dados','Data ingestion'],'ingest-note':['Notas de ingestão','Ingestion notes'],
  model:['Modelagem de dados','Data modeling'],'model-note':['Contratos e entrega','Definitions and submission'],
  query:['Bancada SQL','SQL workbench'],'query-note':['Análise SQL','SQL analysis'],
  git:['Histórico do Git','Git history'],'file-program':['Python com arquivos','Python with files'],
  'batch-note':['Análise do lote','Batch review'],
  orders:['Pedidos e entregas','Orders and deliveries'],
  ratio:['Proporções','Proportions'],waits:['Tempos de espera','Waiting times'],
  variants:['Comparar interpretações','Compare interpretations'],
  table:['Tabela de referência','Reference table'],related:['Link para outra aula','Lesson link'],
  collection:['Coleções e leituras','Collections and reads'],
  desk:['Conferência de registros','Record reconciliation'],
  algorithm:['Editor visual de algoritmos','Visual algorithm editor'],
  logic:['Execução passo a passo','Step-by-step execution'],
  lab:['Oficina guiada','Guided workshop'],
  chart:['Gráfico e tabela','Chart and table'],compare:['Conciliação','Reconciliation'],threshold:['Simulador de threshold','Threshold simulator'],
  receipt:['Recibo interativo','Interactive receipt'],dataset:['Tabela de dados','Data table'],
  python:['Python com testes','Python with tests'],sql:['SQL com testes','SQL with tests'],
  choice:['Escolha comentada','Choice with feedback'],number:['Resposta numérica','Numeric answer'],order:['Ordenação','Ordering'],
  heading:['Título de seção','Section heading'],text:['Parágrafo','Paragraph'],note:['Observação','Note'],reveal:['Explicação opcional','Expandable explanation']
}
export async function gallery({type='chart',lang,t,signal,load}){
  const list=await load('examples',true)
  const info=list.find(entry=>entry.type===type)
  if(!info||!registry.has(type))throw Error('Example unavailable')
  const [{part,source,markdown},module]=await Promise.all([load('examples/'+type),registry.get(type)()])
  if(signal.aborted)return
  const label=k=>t(...names[k])
  const nav=el('nav','sampleList')
  nav.setAttribute('aria-label',t('Exemplos','Examples'))
  const filter=el('input')
  filter.type='search'
  filter.placeholder=t('Buscar componente','Find a component')
  filter.setAttribute('aria-label',filter.placeholder)
  const notice=status()
  for(const key of Object.keys(names)){
    if(!list.some(item=>item.type===key))continue
    const a=link(label(key),'#/'+lang+'/@blocks/'+key)
    a.dataset.type=key
    if(type===key)a.setAttribute('aria-current','page')
    nav.append(a)
  }
  filter.oninput=()=>{
    const norm=s=>s.normalize('NFD').replace(/\p{Mark}/gu,'').toLowerCase()
    let count=0
    for(const a of nav.children){
      a.hidden=!norm(a.textContent+' '+a.dataset.type).includes(norm(filter.value.trim()))
      if(!a.hidden)count++
    }
    notice.textContent=count?t(count+' resultados',count+' results'):t('Nenhum exemplo encontrado.','No matching examples.')
  }
  const picker=el('select','samplePicker')
  picker.setAttribute('aria-label',t('Componente','Component'))
  for(const a of nav.children)picker.add(new Option(a.textContent,a.dataset.type))
  picker.value=type
  picker.onchange=()=>{location.hash='#/'+lang+'/@blocks/'+picker.value}
  const aside=el('aside','sampleRail',el('strong','courseName',t('Componentes','Components')),picker,filter,notice,nav)
  const title=label(type)
  const prepared=await module.prepare?.(part,signal)
  if(signal.aborted)return
  const demo=module.mount(part,{lang,t,signal,state:{},records:new Map(),prepared,base:'#/'+lang+'/'+info.key+'/',report(){}})
  const original=link(t('Abrir na prática','View in lesson')+' ↗','#/'+lang+'/'+info.key+'/'+info.unit+(info.step?'/step-'+info.step:''),'galleryLink')
  const code=el('details','sourceView',el('summary','',t('Como usar na aula','Use in a lesson')))
  function snippet(filename,body){
    const copied=status()
    const copy=button(t('Copiar','Copy'),async()=>{
      try{
        await navigator.clipboard.writeText(body)
        copied.textContent=t('Copiado','Copied')
      }catch{copied.textContent=t('Selecione o texto e copie manualmente.','Select the text and copy it manually.')}
    })
    code.append(el('div','editorTools',el('b','',filename),copied,copy),el('pre','',body))
  }
  snippet(lang+'.md',markdown)
  if(Object.keys(source).length)snippet('blocks.json',JSON.stringify(source,null,2))
  const article=el('article','lesson gallery',el('div','chartHead',el('h1','',title),original),demo,code,draft({type,source,lang,markdown,t,signal}))
  document.title=title+' · Open Data'
  return el('div','layout galleryLayout',aside,article)
}
