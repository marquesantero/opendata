import {button,el,link} from './dom.mjs'
import {normalize,kinds,toolNames,bucket,terms} from './search-index.mjs'
import {examples} from './study.mjs'

const pageSize=8,scanLimit=3
const key=c=>c.id+'/'+c.edition
const prefix=examples?'demo-find/':'find/'

export function searchView({lang,t,catalog,load,signal,modal=false}){
  const root='#/'+lang+'/',labels=kinds(t),tools=toolNames(t)
  const courses=new Map(catalog.map(c=>[key(c),c]))
  const panel=el('section','directory lookupPanel')
  const heading=el('h1','',t('Buscar nos cursos','Search courses'))
  heading.id='lookupTitle'
  const query=el('input')
  query.type='search'
  query.maxLength=120
  query.placeholder=t('Ex. Python, JOIN ou reservas','Try Python, JOIN or bookings')
  query.setAttribute('aria-label',t('Termo de busca','Search term'))
  const filters=el('div','finder',query)
  function select(name){
    const box=el('select')
    box.setAttribute('aria-label',name)
    box.add(new Option(name,''))
    filters.append(box)
    return box
  }
  const scope=select(t('Todos os cursos','All courses'))
  for(const c of catalog)scope.add(new Option(c.title+' · '+c.edition,key(c)))
  const type=select(t('Todos os tipos','All types'))
  for(const [id,title] of Object.entries(labels))type.add(new Option(title,id))
  filters.append(button(t('Limpar','Clear'),()=>{
    query.value=scope.value=type.value=''
    change()
    query.focus()
  }))
  const status=el('p','matches'),list=el('div','matchesList'),pager=el('div','pageButtons')
  status.setAttribute('role','status')
  status.tabIndex=-1
  panel.append(heading,filters,status,list,pager,link(t('Buscar materiais na Biblioteca →','Search the library →'),root+'library','returnLink'))
  const state=history.state?.lookup
  const restore=state?.hash===location.hash&&state.modal===modal
  let starts=restore?state.starts:[[0,0]],timer,request
  if(restore)[query.value,scope.value,type.value]=state.values
  const remember=()=>history.replaceState({...history.state,lookup:{
    hash:location.hash,modal,values:[query.value,scope.value,type.value],starts
  }},'')
  // Cache a few shards per open search, independent of the lesson cache.
  const cache=new Map()
  async function read(name,abort){
    if(cache.has(name))return cache.get(name)
    const data=await load(prefix+name,false,abort)
    abort.throwIfAborted()
    if(cache.size>=12)cache.delete(cache.keys().next().value)
    cache.set(name,data)
    return data
  }
  function stop(){
    clearTimeout(timer)
    request?.abort()
  }
  signal.addEventListener('abort',stop,{once:true})
  function result(item,c){
    const path=key(c)
    const url=item.type==='course'?'courses/'+path:item.type==='lab'?'lab/'+path+'/'+item.unit+'-'+item.activity:path+'/'+item.unit
    const meta=[item.type==='course'?'':c.title,c.edition,item.unit,item.body].filter(Boolean).join(' · ')
    const a=link('',root+url,'listing')
    a.append(el('span','kind',labels[item.type]),el('span','subject',el('strong','',item.title),el('small','',meta)),el('span','direction','→'))
    return a
  }
  async function search({focus=false,delay=0}={}){
    stop()
    pager.replaceChildren()
    list.replaceChildren()
    const words=normalize(query.value).trim().split(/\s+/).filter(Boolean)
    const longest=words.reduce((a,b)=>a.length>=b.length?a:b,'')
    list.removeAttribute('aria-busy')
    if(!longest&&!scope.value&&!type.value){
      status.textContent=t('Digite pelo menos dois caracteres ou escolha um filtro.','Enter at least two characters or choose a filter.')
      return
    }
    if(longest.length===1){
      status.textContent=t('Digite mais um caractere para buscar.','Type one more character to search.')
      return
    }
    status.textContent=t('Buscando…','Searching…')
    list.setAttribute('aria-busy','true')
    request=new AbortController()
    const abort=request.signal
    timer=setTimeout(async()=>{
      try{
        const gram=longest.slice(0,3)
        const [pages,postings]=await Promise.all([read('pages',abort),gram?read('keys-'+bucket(gram),abort):null])
        abort.throwIfAborted()
        const indices=(gram?postings[gram]??[]:pages.map((_,i)=>i)).filter(i=>{
          const p=pages[i]
          return courses.has(p.key)&&(!scope.value||p.key===scope.value)&&(!type.value||p.types.includes(type.value))
        })
        let [position,offset]=starts.at(-1)
        const matches=[]
        // Resume at the first unseen match. A sparse query has a fixed request budget too.
        const limit=Math.min(indices.length,position+scanLimit)
        scan:while(position<limit){
          const n=indices[position],c=courses.get(pages[n].key)
          const rows=await read('page-'+n,abort)
          abort.throwIfAborted()
          for(;offset<rows.length;offset++){
            const item=rows[offset]
            if(type.value&&type.value!==item.type)continue
            const text=terms(item,c,labels,tools)
            if(!words.every(w=>text.includes(w)))continue
            if(matches.length===pageSize)break scan
            matches.push(result(item,c))
          }
          position++
          offset=0
        }
        const more=position<indices.length,n=matches.length
        list.replaceChildren(...matches)
        status.textContent=n?t(n===1?'1 resultado':n+' resultados',n===1?'1 result':n+' results')+
          (more||starts.length>1?t(' nesta página',' on this page'):''):
          more?t('Ainda não encontramos resultados. Há mais páginas para consultar.','No matches yet. There are more pages to search.'):
          t('Nenhum resultado. Tente outra palavra ou remova um filtro.','No results. Try another word or remove a filter.')
        if(starts.length>1)pager.append(button(t('← Anterior','← Previous'),()=>{
          starts.pop();remember();search({focus:true})
        }))
        if(more)pager.append(button(n?t('Mais resultados →','More results →'):t('Continuar busca →','Keep searching →'),()=>{
          starts.push([position,offset]);remember();search({focus:true})
        },'nextResults'))
      }catch{
        if(abort.aborted)return
        status.textContent=t('Não foi possível concluir a busca.','Could not finish your search.')
        pager.append(button(t('Tentar novamente','Try again'),()=>search({focus:true})))
      }finally{
        if(!abort.aborted){
          list.removeAttribute('aria-busy')
          if(focus){
            const dialog=panel.closest('dialog')
            if(dialog)dialog.scrollTop=0
            status.focus({preventScroll:!!dialog})
          }
        }
      }
    },delay)
  }
  function change(){
    starts=[[0,0]]
    remember()
    search({delay:220})
  }
  filters.oninput=change
  query.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){
      e.preventDefault()
      const first=list.querySelector('a')
      if(first)first.click()
      else search()
    }
  }
  if(!signal.aborted)search()
  return panel
}

export function openSearch(context){
  const {t,signal}=context
  if(signal.aborted||document.querySelector('dialog[open]'))return
  const dialog=el('dialog','lookupDialog')
  dialog.setAttribute('aria-labelledby','lookupTitle')
  const scope=new AbortController()
  const content=searchView({...context,signal:scope.signal,modal:true})
  const close=button('×',()=>dialog.close(),'closeLookup')
  close.setAttribute('aria-label',t('Fechar busca','Close search'))
  dialog.append(content,close)
  document.body.append(dialog)
  const dispose=()=>{scope.abort();dialog.remove();signal.removeEventListener('abort',dispose)}
  signal.addEventListener('abort',dispose,{once:true})
  dialog.onclose=()=>{
    if(!signal.aborted&&history.state?.lookup?.modal)history.replaceState({...history.state,lookup:null},'')
    dispose()
  }
  dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dialog.close()}}
  dialog.onclick=event=>{
    if(event.target.closest('a')?.hash===location.hash)dialog.close()
    if(event.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close()
  }
  dialog.showModal()
  content.querySelector('input').focus()
}
