import {button,el,status} from './dom.mjs'
import {openBook,bookmarks,totals,decode,maxBackup} from './progress.mjs'

const books=new Map()
let provider
// The disposable account build installs a driver before loading the router.
// Static releases never enable a session or load an authentication SDK.
export function installAccount(driver){
  if(!sandbox||provider)throw Error('Account provider unavailable')
  provider=driver
  driver.connect(key=>{
    for(const book of books.values())book.flush()
    books.clear()
    const previous=profile
    profile=key
    refresh(previous)
  })
}
export function accountPage(context){provider?.page(context)}
export function startStep(index,unit){provider?.start(index,unit)}

let profile='',refresh=()=>{}
const active=()=>Array.from(books.values())
export const owner=()=>profile
export const sandbox=authorPreview&&['127.0.0.1','localhost'].includes(location.hostname)
export const examples=sandbox&&['12','13','14'].includes(new URLSearchParams(location.search).get('etapa'))
window.addEventListener('pagehide',()=>active().forEach(book=>book.flush()))
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)active().forEach(book=>book.flush())
})
export async function getBook(index){
  if(!sandbox||!profile||!index.tracking)return null
  const key=JSON.stringify([profile,index.id,index.edition])
  if(!books.has(key)){
    const who=profile
    const book=await openBook(who,index,()=>{if(!provider)refresh()})
    if(profile!==who)return null
    if(!books.has(key)){
      const attached=provider?provider.wrap(book):book
      if(!attached)return null
      books.set(key,attached)
    }
  }
  return books.get(key)
}
export async function shelf(catalog){
  const who=profile
  if(!sandbox||!who)return []
  await Promise.all(active().filter(b=>b.status()==='saving').map(b=>b.flush()))
  const rows=await bookmarks(who)
  if(profile!==who)return []
  if(provider)provider.shelf(rows)
  return rows.map(row=>({...row,entry:catalog.find(c=>c.id===row.course&&c.edition===row.edition)}))
    .filter(row=>row.entry).sort((a,b)=>b.updated-a.updated)
}
function exportFile(book){
  const data=book.backup()
  const a=el('a')
  a.download='open-data-'+data.course+'-'+data.edition+'.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
export function account({book,index,unit,base,lang,t,signal,reset,resume,catalog}){
  if(provider){
    refresh=reset
    return provider.controls({index,unit,lang,t,signal})
  }
  const who=profile,key=unit?.progressKey
  const trigger=button(who||t('Visitante','Guest'),show,'studyTrigger')
  trigger.setAttribute('aria-haspopup','dialog')
  const dialog=el('dialog','studyDialog')
  dialog.setAttribute('aria-labelledby','study-title')
  document.body.append(dialog)
  signal.addEventListener('abort',()=>{dialog.close();dialog.remove()},{once:true})
  const title=el('h2','',t('Meu aprendizado','My learning'))
  title.id='study-title'
  const close=button('×',()=>dialog.close(),'studyClose')
  close.setAttribute('aria-label',t('Fechar','Close'))
  const note=el('p','',t('Perfis fictícios para testes neste navegador. Use apenas dados de exemplo.','Test profiles on this browser only. Use sample data only.'))
  const choices=el('div','options')
  const info=status(),controls=el('div','studyControls')
  const live=el('div','studySignal')
  live.setAttribute('role','status')
  const labels={
    conflict:t('Outra aba alterou esta edição. Seu trabalho está só nesta aba.','Another tab changed this edition. Your work is only in this tab.'),
    storage:t('Não foi possível salvar aqui. Baixe uma cópia antes de sair.','Could not save here. Download a copy before leaving.'),
    format:t('O rascunho é grande demais. Reduza o texto para salvar.','The draft is too large. Shorten it to save.'),
    saving:t('Salvando…','Saving…'),saved:t('Salvo neste navegador','Saved in this browser')
  }
  for(const person of ['','Lia','Rui']){
    const option=button(person||t('Visitante','Guest'),async()=>{
      if(person===who)return
      await Promise.all(active().map(b=>b.flush()))
      if(signal.aborted)return
      if(active().some(b=>b.status()!=='saved')){
        confirm(t('Há alterações pendentes. Baixe um backup antes de sair ou descarte as mudanças não salvas em todas as edições deste perfil.','There are unsaved changes. Download a backup before leaving or discard unsaved changes in all editions of this profile.'),
          t('Descartar e trocar de perfil','Discard and switch profiles'),async()=>{books.clear();profile=person})
        return
      }
      books.clear()
      profile=person
      reset()
    })
    option.dataset.person=person||'guest'
    option.setAttribute('aria-pressed',String(person===who))
    choices.append(option)
  }
  const subtitle=el('strong','studyScope',index?index.title+' · '+index.edition:'')
  dialog.append(el('div','studyHead',title,close),note,choices,subtitle,controls,info)
  const pending=el('div','studyPending')
  dialog.append(pending)
  function confirm(text,label,action){
    const go=button(label,async()=>{
      go.disabled=true
      try{
        await action()
        if(!signal.aborted)reset()
      }catch{info.textContent=labels[book?.status()]||labels.storage}
    },'btn')
    pending.replaceChildren(el('p','',text),el('div','options',go,button(t('Cancelar','Cancel'),()=>pending.replaceChildren())))
    go.focus()
  }
  function draw(){
    controls.replaceChildren()
    if(!index&&who){
      const a=el('a','portalLink',t('Ver meu aprendizado →','View my learning →'))
      a.href='#/'+lang+'/learning'
      a.onclick=()=>dialog.close()
      controls.append(a)
      for(const pending of active().filter(b=>!['saved','saving'].includes(b.status()))){
        const link=el('a','portalLink',t('Revisar pendências · ','Review unsaved work · ')+pending.index.title+' · '+pending.index.edition)
        link.href='#/'+lang+'/'+pending.index.id+'/'+pending.index.edition+'/'+pending.index.units[0].id
        controls.append(link)
      }
      return
    }
    if(!book){
      controls.append(el('p','',t('Como visitante, você pode praticar. Suas tentativas ficam nesta aba até você sair ou recarregar a página.','Guests can practice. Attempts stay in this tab until you leave or reload the page.')))
      return
    }
    const study=book.snapshot()
    const groups=totals(index,study)
    const counts=el('div','studyCounts')
    for(const [kind,name] of [['lessons',t('Aulas','Lessons')],['projects',t('Projetos','Projects')],['optional',t('Opcionais','Optional')]]){
      const [done,total]=groups[kind]
      counts.append(el('div','',el('span','',name),el('strong','',done+' / '+total)))
    }
    controls.append(counts)
    const last=study.last
    if(last){
      const target=index.units.find(u=>u.progressKey===last.unit)
      if(target)controls.append(button(t('Continuar','Resume')+' · '+target.id+' →',()=>resume(target,last.activity),'btn studyResume'))
      else controls.append(el('p','',t('A última aula ainda não está nesta prévia.','The last lesson is not in this preview yet.')))
    }
    if(catalog.length>1){
      const recent=el('details','reveal otherCourses')
      recent.hidden=true
      controls.append(recent)
      bookmarks(who).then(rows=>{
        if(signal.aborted||!recent.isConnected)return
        recent.append(el('summary','',t('Continuar em outros cursos e edições','Resume other courses and editions')))
        for(const row of rows.sort((a,b)=>b.updated-a.updated)){
          if(!row.last||row.course===index.id&&row.edition===index.edition)continue
          const item=catalog.find(c=>c.id===row.course&&c.edition===row.edition)
          if(!item)continue
          const a=el('a','portalLink',item.title+' · '+item.edition)
          a.href='#/'+lang+'/'+item.id+'/'+item.edition+'/resume'
          recent.append(a)
          recent.hidden=false
        }
      }).catch(()=>{recent.hidden=true})
    }
    const reviews=index.units.filter(u=>study.units[u.progressKey]?.reviewAt).sort((a,b)=>study.units[a.progressKey].reviewAt-study.units[b.progressKey].reviewAt)
    const current=study.units[key]
    const due=current?.reviewAt
    const date=n=>new Date(n).toLocaleDateString(lang==='pt'?'pt-BR':'en-US')
    const caption=current?.level===3?t('Concluída','Completed')+(current.completedAt?' · '+date(current.completedAt):''):
      current?.submittedAt?t('Registro preparado · aguarda revisão','Handoff ready · awaiting review'):current?t('Em andamento','In progress'):t('Ainda não comecei','Not started')
    controls.append(el('strong','',unit.id+' · '+caption))
    const review=button(due?t('Remover lembrete','Remove reminder'):t('Revisar em três dias','Review in three days'),async()=>{
      book.review(key,due?0:Date.now()+3*86400000)
      await book.flush()
      if(!signal.aborted)draw()
    },'reviewDate')
    if(due)controls.append(el('span','',t('Revisar em ','Review on ')+date(due)))
    controls.append(review)
    if(reviews.length){
      const list=el('details','reveal',el('summary','',t('Revisões','Reviews')+' · '+reviews.length))
      for(const item of reviews){
        const when=study.units[item.progressKey].reviewAt
        const link=el('a','portalLink',(when<=Date.now()?t('Revisar agora','Review now'):date(when))+' · '+item.id+' · '+item.title)
        link.href=base+item.id
        link.onclick=()=>dialog.close()
        list.append(link)
      }
      controls.append(list)
    }
    const file=el('input')
    file.type='file'
    file.accept='application/json,.json'
    file.hidden=true
    file.onchange=async()=>{
      const item=file.files[0]
      file.value=''
      if(!item)return
      pending.replaceChildren()
      try{
        if(item.size>maxBackup)throw Error('size')
        const data=JSON.parse(await item.text())
        if(signal.aborted||!dialog.open)return
        const checked=decode(index,data)
        const n=Object.keys(checked.units).length
        info.textContent=''
        confirm(t('Substituir o progresso desta edição pelo backup? Unidades no arquivo: ','Replace this edition’s progress with the backup? Units in the file: ')+n,
          t('Restaurar','Restore'),()=>book.restore(data))
      }catch(error){
        info.textContent=error.message==='edition'?t('Este backup pertence a outro curso ou edição.','This backup belongs to another course or edition.'):t('Arquivo inválido. Seu progresso foi mantido.','Invalid file. Your progress was kept.')
      }
    }
    const backup=button(t('Baixar backup','Download backup'),()=>exportFile(book),'studyExport')
    const restore=button(t('Importar backup','Import backup'),()=>file.click(),'studyImport')
    const erase=button(t('Apagar progresso desta edição','Delete progress for this edition'),()=>{
      confirm(t('Apagar progresso, revisões e rascunhos de ','Delete progress, reviews and drafts for ')+who+' · '+subtitle.textContent+'?',t('Apagar','Delete'),()=>book.erase())
    },'studyErase')
    controls.append(el('p','',t('O backup inclui rascunhos de código e anotações. Guarde o arquivo em local seguro.','The backup includes code drafts and notes. Keep it somewhere safe.')),
      el('div','options',backup,restore,file),erase)
    if(book.status()!=='saved'&&book.status()!=='saving'){
      const reload=button(t('Usar versão salva','Use saved version'),()=>{
        confirm(t('Descartar as mudanças desta aba e abrir a cópia salva?','Discard changes in this tab and open the saved copy?'),t('Abrir cópia salva','Open saved copy'),async()=>{
          await book.reload()
          if(book.status()!=='saved')throw Error('storage')
        })
      },'studyReload')
      const warning=el('div','studyWarning',labels[book.status()],reload)
      if(book.status()==='storage')warning.append(button(t('Tentar salvar de novo','Retry saving'),async()=>{
        await book.retry()
        if(!signal.aborted)draw()
      },'studyRetry'))
      controls.prepend(warning)
    }
    for(const other of active()){
      if(other===book||other.status()==='saved')continue
      const a=el('a','portalLink',t('Revisar pendências · ','Review unsaved work · ')+other.index.title+' · '+other.index.edition)
      a.href='#/'+lang+'/'+other.index.id+'/'+other.index.edition+'/'+other.index.units[0].id
      controls.append(a)
    }
  }
  function show(){
    pending.replaceChildren()
    info.textContent=''
    draw()
    dialog.showModal()
  }
  refresh=()=>{
    if(signal.aborted||!book)return
    const code=book.status()
    const warning=!['saved','saving'].includes(code)
    trigger.classList.toggle('unsaved',warning)
    live.textContent=labels[code]
    if(warning)live.append(' ',button(t('Ver opções','See options'),show))
    if(dialog.open&&warning&&!pending.children.length)draw()
  }
  refresh()
  return {trigger,live}
}
