import {el,button} from '../dom.mjs'
import {waterfront} from '../bikes.mjs'

export function station(t,kind){
  if(kind==='bike-report')return revisions(t)
  if(kind==='bike-pages'||kind==='bike-commit')return checkpoint(t,kind)
  const alert=kind==='bike-alert'
  const slots=el('div','bikeSlots'),picture=el('div','bikeView'),caption=el('strong')
  const info=el('div','bikeCaption',caption),pane=el('section','bikeStation',picture,info,slots)
  caption.setAttribute('aria-live','polite')
  const range=el('input'),label=el('span'),report=el('p')
  if(alert){
    range.type='range'
    range.min=0
    range.max=100
    report.setAttribute('role','status')
    pane.append(el('label','',label,range),report)
  }
  function draw(_, [stock,threshold]){
    slots.replaceChildren()
    const items=stock.map((n,i)=>{
      const time=(t('08:','8:')+String(i*15).padStart(2,'0'))+t('',' AM')
      const value=n===null?t('Sem sinal','Offline'):n===0?t('Vazia','Empty'):n+' '+(n===1?t('bicicleta','bike'):t('bicicletas','bikes'))
      const tab=button(time+' ',()=>{
        for(const b of items)b.setAttribute('aria-pressed',String(tab===b))
        picture.replaceChildren(new DOMParser().parseFromString(waterfront(n),'image/svg+xml').documentElement)
        caption.textContent=time+' · '+value
      })
      tab.append(el('strong','',n===null?'?':String(n)))
      tab.setAttribute('aria-label',tab.textContent+' · '+value)
      slots.append(tab)
      return tab
    })
    items[0].click()
    if(alert){
      range.value=threshold
      range.oninput=()=>{
        label.textContent=t('Simular threshold de ','Try a threshold of ')+range.value+'%'
        const coverage=stock.filter(n=>n!==null).length*100/stock.length
        report.textContent=t('Cobertura de ','Coverage ')+coverage+'% · '+(coverage>=Number(range.value)?'PASS':'HOLD')
      }
      range.oninput()
    }
  }
  return {pane,draw}
}

function checkpoint(t,kind){
  const commit=kind==='bike-commit'
  const page=el('strong'),current=el('p'),buffer=el('p')
  const stage=button(t('Ler página','Read page'),()=>{})
  const save=button(t('Confirmar','Commit'),()=>{})
  const stop=button(t('Simular queda','Simulate crash'),()=>{})
  const reset=button(t('Recomeçar','Reset'),()=>{})
  const ledger=el('div','bikeLedger',page,current,buffer)
  ledger.setAttribute('aria-live','polite')
  const pane=el('section','bikeStation bikeDemo',ledger,el('div','options',stage,save,stop,reset),
    el('small','',t('Ensaie a retomada aqui. O editor usa a entrada original.','Rehearse recovery here. The editor uses the original input.')))
  function draw(_,values){
    const [pages,start,initial,budget]=values
    let cursor=start, pending=false, crashed=false
    const end=commit?pages.length:Math.min(start+budget,pages.length)
    function render(){
      const saved=commit?pages.slice(0,cursor).reduce((a,b)=>a+b,0):
        [...new Set([...initial,...pages.slice(start,cursor).flat()])].sort().join(', ')||'—'
      page.textContent='Cursor '+cursor+' / '+pages.length
      current.textContent=(commit?t('Soma confirmada · ','Committed sum · '):t('IDs salvos · ','Saved IDs · '))+saved
      buffer.textContent=crashed?t('A escrita temporária foi descartada. Releia a mesma página.','Staged write discarded. Read the same page again.'):
        pending?t('Aguardando confirmação · ','Awaiting commit · ')+JSON.stringify(pages[cursor])+(commit&&cursor===initial?t(' · Simule a queda agora.',' · Simulate the crash now.'):''):
        cursor===pages.length?t('Fim da coleta.','Collection complete.'):cursor===end?t('Limite atingido. Selecione o caso de retomada.','Budget reached. Select the resume case.'):t('Pronta para leitura.','Ready to read.')
      stage.disabled=pending||cursor>=end
      stop.disabled=save.disabled=!pending
    }
    stage.onclick=()=>{pending=true;crashed=false;render();save.focus()}
    save.onclick=()=>{cursor++;pending=false;render();(stage.disabled?reset:stage).focus()}
    stop.onclick=()=>{pending=false;crashed=true;render();stage.focus()}
    reset.onclick=()=>{draw(_,values);if(!stage.disabled)stage.focus()}
    render()
  }
  return {pane,draw}
}

function revisions(t){
  const meter=el('input'),label=el('span'),explanation=el('p'),rows=el('div','bikeLedger')
  meter.type='range'
  meter.min=0
  rows.setAttribute('aria-live','polite')
  const pane=el('section','bikeStation bikeDemo',el('label','',label,meter),explanation,rows,
    el('small','',t('Cada posição representa 15 minutos. ? indica leitura ausente.','Each slot is 15 minutes apart. ? means no reading.')))
  function draw(_, [stations,events]){
    meter.max=events.length
    meter.value=0
    meter.oninput=()=>{
      const state=new Map([...stations].sort().map(s=>[s,Array(4).fill(null)]))
      const limit=Number(meter.value)
      label.textContent=t('Eventos lidos · ','Events read · ')+limit+' / '+events.length
      let note=t('Avance para conferir as revisões.','Move forward to check revisions.')
      for(const [s,i,v,n] of events.slice(0,limit)){
        const slots=state.get(s)
        if(!slots)note=s+t(' está fora do cadastro.',' is missing from the directory.')
        else if(slots[i]&&slots[i].v>=v)note=t('Mantida a revisão ','Kept revision ')+slots[i].v+t(' da estação ',' for station ')+s+'.'
        else{
          slots[i]={v,n}
          note=s+' · '+t('posição ','slot ')+i+t(' · revisão ',' · revision ')+v
        }
      }
      explanation.textContent=note
      rows.replaceChildren()
      for(const [code,slots] of state){
        const line=el('div','bikeRow',el('strong','',code))
        for(const x of slots)line.append(el('span',x?'seen':'',String(x?.n??'?')))
        rows.append(line)
      }
    }
    meter.oninput()
  }
  return {pane,draw}
}
