import {el,link,button} from './dom.mjs'

const normalize=text=>text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')

export function renderLibrary({t,items}){
  const page=el('section','directory library')
  const formats={notebook:'Notebook',pdf:'PDF',word:'Word',markdown:'Markdown',link:'Link'}
  const cover=item=>{
    const icon=el('span','bookCover',item.format==='notebook'?({sql:'SQL',model:'DM',ingest:'ETL',quality:'DQ'})[item.id]:item.file?.split('.').pop().toUpperCase()||'↗')
    icon.dataset.book=item.id
    icon.setAttribute('aria-hidden','true')
    return icon
  }
  const actions=item=>{
    const links=el('div','materialActions')
    if(item.url)links.append(link((item.format==='notebook'?t('Abrir notebook','Open notebook'):t('Abrir link','Open link'))+' ↗',item.url))
    if(item.folder)links.append(link(t('Pasta no GitHub ↗','GitHub folder ↗'),item.folder))
    if(item.file){
      const download=link(t('Baixar ','Download ')+formats[item.format]+' ↓',item.file)
      download.download=item.file.split('/').pop()
      links.append(download)
    }
    return links
  }
  const format=item=>item.format==='notebook'?'Notebook · Databricks':formats[item.format]
  page.append(el('h1','',t('Biblioteca','Library')),
    el('p','',t('Baixe guias e consulte notebooks, scripts e arquivos de exemplo no GitHub.',
      'Download guides and browse notebooks, scripts and sample files on GitHub.')))
  const query=el('input'),type=el('select'),status=el('p','matches')
  query.type='search'
  query.placeholder=t('Buscar por título ou assunto','Search by title or topic')
  query.setAttribute('aria-label',t('Buscar na Biblioteca','Search the library'))
  type.setAttribute('aria-label',t('Formato','Format'))
  type.add(new Option(t('Todos os formatos','All formats'),''))
  for(const key of new Set(items.map(i=>i.format)))type.add(new Option(formats[key],key))
  status.setAttribute('role','status')
  const clear=button(t('Limpar','Clear'),()=>{query.value=type.value='';filter();query.focus()})
  page.append(el('div','finder',query,type,clear),status)
  const rows=items.map(item=>{
    const heading=el('h2','',item.url?link(item.title,item.url):item.title)
    const row=el('article','material',cover(item),el('div','',el('small','',format(item)),heading,el('p','',item.summary),actions(item)))
    page.append(row)
    const text=normalize([item.title,item.summary,format(item),item.file,item.keywords].join(' '))
    return {item,row,text}
  })
  const previous=history.state?.library
  if(previous?.hash===location.hash){query.value=previous.term;type.value=previous.type}
  function filter(){
    let count=0
    const words=normalize(query.value).trim().split(/\s+/)
    for(const {row,item,text} of rows){
      row.hidden=Boolean(type.value&&type.value!==item.format)||!words.every(word=>text.includes(word))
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
