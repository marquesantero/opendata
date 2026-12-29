import {el,link,button} from './dom.mjs'

const normalize=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')

export function renderLibrary({t,root,items,id}){
  const page=el('section','directory library')
  const base=root+'library'
  const formats={notebook:t('Curso em notebook','Notebook course'),pdf:'PDF',word:'Word',markdown:'Markdown',link:'Link'}
  const cover=item=>{
    const icon=el('span','bookCover',item.format==='notebook'?({sql:'SQL',model:'DM',ingest:'ETL',quality:'DQ'})[item.id]:item.file?.split('.').pop().toUpperCase()||'↗')
    icon.dataset.book=item.id
    icon.setAttribute('aria-hidden','true')
    return icon
  }
  const actions=item=>{
    const links=el('div','materialActions')
    if(item.folder)links.append(link(t('Pasta do curso ↗','Course folder ↗'),item.folder))
    if(item.url)links.append(link((item.modules?t('Abrir notebook','Open notebook'):t('Abrir link','Open link'))+' ↗',item.url))
    if(item.file){
      const download=link(t('Baixar ','Download ')+formats[item.format]+' ↓',item.file)
      download.download=item.file.split('/').pop()
      links.append(download)
    }
    return links
  }
  const format=item=>item.modules?formats.notebook+' · Databricks':formats[item.format]
  const countModules=item=>item.modules.length+t(' módulos',' modules')
  if(id){
    const item=items.find(it=>it.id===id&&it.modules)
    if(!item)throw Error('Unknown notebook')
    page.append(link(t('← Biblioteca','← Library'),base,'returnLink'),
      el('div','bookHead',cover(item),el('div','',el('small','',format(item)),el('h1','',item.title),actions(item))),
      el('p','',t('Na pasta do curso, leia as instruções e confira os arquivos de apoio. Para rodar os exemplos, baixe o arquivo .ipynb e importe no Databricks.',
        'Check the course folder for instructions and supporting files. To run the examples, download the .ipynb file and import it into Databricks.')),
      el('h2','',countModules(item)),el('p','',t('Use o número ou o título para localizar o módulo no notebook.','Find each module in the notebook by its number or title.')))
    const list=el('ol','bookIndex')
    for(const m of item.modules)list.append(el('li','',el('span','',m.code),m.title))
    page.append(list)
    return page
  }
  page.append(el('h1','',t('Biblioteca','Library')),
    el('p','',t('Consulte um guia ou abra a pasta de um curso no GitHub. Lá você encontra o notebook e os arquivos para acompanhar os exemplos.',
      'Download a guide or open a course folder on GitHub for the notebook and supporting files.')))
  const query=el('input'),type=el('select'),status=el('p','matches')
  query.type='search'
  query.placeholder=t('Buscar por assunto, título ou módulo','Search by topic, title or module')
  query.setAttribute('aria-label',t('Buscar na Biblioteca','Search the library'))
  type.setAttribute('aria-label',t('Formato','Format'))
  type.add(new Option(t('Todos os formatos','All formats'),''))
  for(const key of new Set(items.map(i=>i.format)))type.add(new Option(formats[key],key))
  status.setAttribute('role','status')
  const clear=button(t('Limpar','Clear'),()=>{query.value=type.value='';filter();query.focus()})
  page.append(el('div','finder',query,type,clear),status)
  const rows=items.map(item=>{
    const heading=el('h2','',item.title)
    const links=actions(item)
    if(item.modules){
      const target=base+'/'+item.id
      heading.replaceChildren(link(item.title,target))
      links.prepend(link(t('Ver ','View ')+countModules(item)+' →',target))
    }
    const hint=el('p','moduleHint')
    const row=el('article','material',cover(item),el('div','',el('small','',format(item)),heading,el('p','',item.summary),hint,links))
    page.append(row)
    const text=normalize([item.title,item.summary,format(item),item.file,item.modules?'ipynb':''].join(' '))
    return {item,row,hint,text}
  })
  const previous=history.state?.library
  if(previous?.hash===location.hash){query.value=previous.term;type.value=previous.type}
  function filter(){
    let count=0
    const words=normalize(query.value).trim().split(/\s+/)
    for(const {row,item,hint,text} of rows){
      const other=words.filter(word=>!text.includes(word))
      const match=other.length&&item.modules?.find(m=>other.every(word=>normalize(m.code+' '+m.title).includes(word)))
      hint.textContent=match?match.code+' · '+match.title:''
      row.hidden=Boolean(type.value&&type.value!==item.format||other.length&&!match)
      if(!row.hidden)count++
    }
    status.textContent=count?count+t(count===1?' material':' materiais',count===1?' resource':' resources'):
      t('Nenhum material encontrado. Tente outra palavra ou escolha outro formato.','No matches. Try another word or choose a different format.')
    history.replaceState({...history.state,library:{hash:location.hash,term:query.value,type:type.value}},'')
  }
  query.oninput=type.onchange=filter
  filter()
  return page
}
