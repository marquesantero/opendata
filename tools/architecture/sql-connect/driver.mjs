// Private pilot only. Engineering also retains its original compact summary.
import {portfolio,scope} from './portfolio.mjs'
import {profileMenu} from './profile.mjs'
import {updateLesson} from './lesson.mjs'

export function installDriver(session){
  const layouts=session.layouts
  const sync=session.portfolio=portfolio(layouts)
  const engineering=scope({id:Edition.track,edition:Edition.version})
  const courses=()=>session.book?.courses()??{}
  const signature=()=>JSON.stringify([snapshot(),courses()])
  // Adopt existing account work after an upgrade. Never enumerate guest or other account books.
  session.importLocal=async(book,owner)=>{
    for(const row of await session.bookmarks(owner)){
      const key=scope({id:row.course,edition:row.edition})
      const layout=layouts[key]
      if(!layout||layout.id!==row.course||layout.edition!==row.edition)continue
      const rules=Object.fromEntries(layout.units.map(([id,,r])=>[id,r]))
      const local=await session.openBook(owner,{id:row.course,edition:row.edition,tracking:{rules}})
      if(local.status()!=='saved')continue
      const study=local.snapshot()
      const old=book.courses()[key]
      const merged=sync.join(key,study,old)
      if(sync.pending({[key]:merged},{[key]:old}).length)await book.remember(key,merged)
    }
  }
  const compatible=index=>index.id===Edition.track&&index.edition===Edition.version
  const ids=Edition.slots.flat()
  const readonly=()=>customElements.get('academy-enrollment')?.profile?.().restore
  const snapshot=()=>session.book?.snapshot(true)??{units:{},last:null}
  const resume=({units,last})=>last&&units[last]!==3?last:
    ids.find(id=>units[id]&&units[id]!==3)??ids.find(id=>!Edition.extensions.includes(id)&&units[id]!==3)
  const menu=profileMenu(session)
  const panel=document.createElement('academy-enrollment')
  let notify,lesson,refreshShelf,timer,revision=''
  session.summary=()=>{
    const [current]=Object.entries(courses()).sort((a,b)=>b[1].updated-a[1].updated)
    if(current){
      const [key,study]=current,layout=layouts[key]
      const units=Object.fromEntries(Object.entries(study.units).map(([id,u])=>[id,u.level]))
      if(key===engineering)for(const [id,stage] of Object.entries(snapshot().units))units[id]=Math.max(units[id]||0,stage)
      const rows=sync.slots[key].filter(s=>!s.rule.practice),core=rows.filter(s=>!s.rule.optional)
      const count=list=>({done:list.filter(s=>units[s.id]===3).length,total:list.length})
      const last=sync.slots[key].find(s=>s.id===study.last?.unit)
      const target=last&&units[last.id]!==3?last:core.find(s=>units[s.id]!==3)
      return {units,title:layout.titles[document.documentElement.lang.startsWith('en')?1:0],
        resume:target&&{id:target.unit,key:target.id,path:layout.id+'/'+layout.edition+'/'+target.unit+
          (target===last&&study.last.activity?'/at-'+study.last.activity:'')},
        ...count(core),lessons:count(core.filter(s=>!s.id.startsWith('P'))),
        projects:count(core.filter(s=>s.id.startsWith('P'))),optional:count(rows.filter(s=>s.rule.optional))}
    }
    const data=snapshot(),{units}=data
    const count=list=>({done:list.filter(id=>units[id]===3).length,total:list.length})
    const core=ids.filter(id=>!Edition.extensions.includes(id)),target=resume(data)
    return {units,resume:target&&{id:target},...count(core),lessons:count(core.filter(id=>!id.startsWith('P'))),
      projects:count(core.filter(id=>id.startsWith('P'))),optional:count(Edition.extensions)}
  }
  session.backup=()=>({format:'open-data-study',study:snapshot()})
  session.openBackup=()=>{
    if(!session.book){location.hash='#/'+document.documentElement.lang.slice(0,2)+'/privacy';return}
    const a=document.createElement('a')
    const backup=session.backup()
    const all=courses()
    const data=Object.keys(all).length?{format:'open-data-progress',version:1,engineering:backup.study,courses:all}:backup
    a.download='open-data-progress.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  session.select=(book,key)=>{
    if(session.book!==book)session.book?.close()
    session.book=book
    revision=signature()
    notify(book?'account:'+key:'')
    session.refresh()
  }
  session.refresh=()=>{
    menu.refresh()
    lesson?.()
    const next=signature()
    if(next===revision)return
    revision=next
    clearTimeout(timer)
    timer=setTimeout(()=>refreshShelf?.(),0)
  }
  document.addEventListener('academy-account',()=>lesson?.())
  session.driver=decode=>({
    connect(fn){notify=fn},
    page({page,route,edition,signal,rerender,t}){
      if(route!=='learning'&&route!=='home')return
      refreshShelf=rerender
      const status=page.querySelector('.homeSave')
      if(status){
        const update=()=>{
          const profile=customElements.get('academy-enrollment')?.profile?.()
          status.textContent=profile?.restore?t('Somente leitura','Read only'):
            profile?.syncNote?t(...profile.syncNote):t('Progresso neste aparelho','Progress on this device')
        }
        update()
        document.addEventListener('academy-account',update,{signal})
      }
      signal.addEventListener('abort',()=>{refreshShelf=null},{once:true})
      if(route==='learning'){
        page.querySelector('h1').after(panel)
        if(location.hash.endsWith('?account'))menu.focusAccount()
      }
    },
    controls({index,unit,t,signal}){
      const trigger=menu.mount()
      menu.refresh()
      const live=document.createElement('div')
      if(!unit||!session.book||!layouts[scope(index)])return {trigger,live}
      const key=scope(index),id=unit.progressKey
      live.className='recordStudy'
      live.dataset.unit=id
      const status=document.createElement('p'),send=document.createElement('button'),note=document.createElement('p')
      status.setAttribute('role','status')
      send.type='button'
      send.dataset.lessonSync=''
      note.className='lessonSyncNote'
      note.setAttribute('role','status')
      live.append(status,send,note)
      lesson=()=>{if(session.book)updateLesson(live,session.book,t,{unit:courses()[key]?.units[id],token:sync.token(key,id),rule:index.tracking.rules[id],engineering:key===engineering&&ids.includes(id)})}
      lesson()
      signal.addEventListener('abort',()=>{lesson=null},{once:true})
      for(const event of ['wheel','touchmove','keydown'])document.addEventListener(event,e=>{
        if(!e.target.closest?.('.lesson')||e.target.closest('input,textarea,select,.cm-editor,pre,[contenteditable]'))return
        if(event==='keydown'&&!['PageDown','ArrowDown',' '].includes(e.key))return
        if(event==='wheel'&&e.deltaY<=0)return
        this.start(index,id)
      },{signal,passive:true})
      return {trigger,live,notice:readonly()?t('Somente leitura','Read only'):
        t('Os rascunhos ficam neste aparelho.','Drafts stay on this device.')}
    },
    start(index,id){
      const key=scope(index),book=session.book
      if(!book||!layouts[key]||!index.tracking.rules[id]||readonly())return
      const current=courses()[key]
      if(current?.last?.unit===id||current?.units[id]?.level===3)return
      if(compatible(index)&&ids.includes(id)){
        const {last,units}=snapshot()
        if(units[id]===3)return
        if(last!==id)book.mark(id,1)
      }
      book.remember(key,{updated:Date.now(),last:{unit:id,activity:null},units:{
        [id]:{level:1,passed:[]}
      }})
    },
    shelf(rows){
      const all=courses()
      for(const [key,study] of Object.entries(all)){
        const layout=layouts[key]
        let row=rows.find(r=>r.course===layout.id&&r.edition===layout.edition)
        if(!row){
          row={course:layout.id,edition:layout.edition,updated:0,completed:[],reviews:[]}
          rows.push(row)
        }
        if(study.last&&(!row.last||row.updated<=study.updated))row.last=study.last
        row.updated=Math.max(row.updated,study.updated)
        const entries=Object.entries(study.units)
        row.completed=[...new Set([...row.completed,...entries.filter(([,u])=>u.level===3).map(([id])=>id)])]
        row.reviews=entries.filter(([,u])=>u.reviewAt).map(([id,u])=>[id,u.reviewAt])
      }
      const data=snapshot()
      if(!Object.keys(data.units).length)return
      let row=rows.find(r=>r.course===Edition.track&&r.edition===Edition.version)
      if(!row){
        row={course:Edition.track,edition:Edition.version,updated:0,completed:[],reviews:[]}
        rows.push(row)
      }
      const target=resume(data)
      if(target&&(!all[engineering]?.last||data.last&&data.units[data.last]!==3)&&row.last?.unit!==target)row.last={unit:target,activity:null}
      row.completed=[...new Set([...row.completed,...ids.filter(id=>data.units[id]===3)])]
      row.reviews=[...new Map([...row.reviews,...Object.entries(data.details.due).filter(([,when])=>when)])]
    },
    wrap(native){
      const {index}=native
      const book=session.book
      const key=scope(index)
      if(!layouts[key])return readonly()?null:native
      const active=()=>session.book===book&&!readonly()
      return {...native,
        snapshot(){
          const local=native.snapshot()
          if(session.book!==book)return local
          const progress=sync.join(key,courses()[key],local)
          for(const [id,u] of Object.entries(local.units))progress.units[id].drafts=u.drafts
          if(!compatible(index))return progress
          const legacy=decode(index,session.backup())
          for(const [id,remote] of Object.entries(legacy.units)){
            const current=progress.units[id]
            if(!current){progress.units[id]=remote;continue}
            current.level=Math.max(current.level,remote.level)
            current.passed=[...new Set([...current.passed,...remote.passed])]
            current.reviewAt=Math.max(current.reviewAt,remote.reviewAt)
          }
          const target=resume(snapshot())
          if(target&&progress.units[target]&&(!progress.last||legacy.last&&legacy.units[legacy.last.unit]?.level!==3)&&target!==progress.last?.unit)progress.last={unit:target,activity:null}
          return progress
        },
        record(event){
          if(!active())return
          const saved=native.record(event)
          const {unit,activity}=event
          // Prefer this edit over a previous Engineering bookmark, and leave drafts in the native store.
          const updated=sync.join(key,this.snapshot())
          updated.last={unit,activity}
          const prior=courses()[key]
          if(sync.pending({[key]:updated},{[key]:prior}).length)book.remember(key,updated)
          if(!compatible(index)||!ids.includes(unit))return saved
          const rule=index.tracking.rules[unit]
          const credit=rule.credits?.[activity]??activity
          const i=rule.required.indexOf(credit)
          const parts=Notebook.criteria(unit)
          const result=updated.units[unit]
          if(result?.level===3)book.mark(unit,3)
          else if(i>=0&&parts.length===rule.required.length&&!rule.manual)book.assess(unit,parts[i],!!event.passed,parts)
          else if(!book.snapshot().units[unit]||book.snapshot().units[unit]<2)book.mark(unit,2)
          return saved
        },
        review(id,when){
          if(!active())return
          if(when&&index.tracking.legacy?.reviews.includes(id))book.schedule(id,when)
          native.review(id,when)
          book.remember(key,this.snapshot())
        }
      }
    }
  })
}
