import {el,button,status,feedback} from '../dom.mjs'
import {parseCodes,runCollection,validCollection} from './collection-model.mjs'

const list=values=>values.join(', ')
function restore(b,fields,source){
  const {mode,codes,queries}=b
  try{
    const saved=JSON.parse(source)
    if(saved.mode===mode&&validCollection(saved)&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<=60&&
        typeof saved.sorted==='boolean'&&Array.isArray(saved.answers)&&saved.answers.length===fields&&
        saved.answers.every(a=>typeof a==='string'&&a.length<=3))return saved
  }catch{ /* New or incompatible draft. */ }
  return {mode,codes,queries,step:0,sorted:false,answers:Array(fields).fill('')}
}
function questions(b,t){
  const {mode,codes,queries}=b
  const record=sorted=>runCollection(b,sorted).log.at(-1)
  const last=record(false)
  const target=queries[0]
  if(mode==='find')return [
    [t('Primeira posição de ','First position of ')+target,last.answers[0]],
    [t('Códigos lidos','Codes read'),last.reads]]
  if(mode==='tally')return [
    [t('Códigos distintos','Distinct codes'),last.entries.length],
    [t('Leituras além da primeira de cada código','Scans after the first for each code'),codes.length-last.entries.length]]
  if(mode==='order')return [
    [t('Primeiro código a se repetir na chegada','First code to repeat in arrival order'),last.duplicate?.code??0],
    [t('Primeiro código a se repetir em ordem numérica','First code to repeat in numeric order'),record(true).duplicate?.code??0]]
  return [
    [t('Leituras na lista ao procurar um por vez','List reads when searching separately'),last.reads],
    [t('Leituras na lista para montar o índice','List reads to build the index'),last.entries.reduce((n,e)=>n+e.count,0)],
    [t('Consultas ao índice pronto','Lookups in the finished index'),last.lookups]]
}
export function mount(b,{t,state,report}){
  const {mode}=b
  const compare=mode==='compare',order=mode==='order',search=mode==='find'||compare
  const fields=questions(b,t),model=restore(b,fields.length,state.source)
  const root=el('section','collections')
  if(b.title)root.append(el('h3','',b.title))
  const prompts={
    find:t('Procure o código da esquerda para a direita. Pare assim que o encontrar.','Search from left to right. Stop as soon as you find the code.'),
    tally:t('Confira cada registro. Veja quais códigos já apareceram e quantas vezes.','Check each entry. Watch which codes have appeared and how often.'),
    compare:t('Procure os mesmos códigos de duas maneiras. Primeiro, recomece a busca a cada pedido. Depois, prepare um índice com a primeira posição de cada código.','Find the same codes two ways. First, start over for each request. Then build an index of the first position of each code.'),
    order:t('Qual código aparece pela segunda vez antes de todos os outros? Repita a experiência em ordem numérica.','Which code is the first to appear a second time? Try again in numeric order.')
  }
  root.append(el('p','',prompts[mode]))
  const bench=el('div','bookBench')
  const query=el('div','bookQuery'),shelf=el('div','bookShelf')
  const message=el('div','bookMessage')
  message.setAttribute('role','status')
  const summary=el('div','bookSummary'),ledger=el('div','bookLedger')
  const slider=el('input'),meter=el('span')
  slider.type='range'
  slider.min=0
  slider.setAttribute('aria-label',t('Etapa da conferência','Review step'))
  const previous=button(t('Voltar','Back'),()=>seek(model.step-1))
  const next=button(t('Avançar','Step'),()=>seek(model.step+1),'btn bookStep')
  const end=button(t('Ir ao fim','Go to end'),()=>seek(log.length-1),'bookFinish')
  const reset=button(t('Reiniciar','Restart'),()=>seek(0),'bookStart')
  const walk=el('div','bookWalk',previous,next,end,reset)
  const tabs=el('div','bookModes')
  if(order){
    for(const [i,title] of [t('Chegada','Arrival order'),t('Ordem numérica','Numeric order')].entries()){
      tabs.append(button(title,()=>{
        const old=new Map(items.map((item,k)=>[item.arrival,shelf.children[k].getBoundingClientRect().left]))
        model.sorted=!!i
        rebuild(0)
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          items.forEach((item,k)=>{
            const node=shelf.children[k]
            const delta=old.get(item.arrival)-node.getBoundingClientRect().left
            if(delta)node.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX(0)'}],{duration:420,easing:'ease-in-out'})
          })
        }
        save()
      }))
    }
    bench.append(tabs)
  }
  if(search)bench.append(query)
  bench.append(shelf,el('p','bookTip',t('Cada livro representa uma leitura. A etiqueta mostra o código e o número abaixo indica a ordem de chegada.','Each book represents a scan. The label shows the code and the number below marks the original arrival order.')),
    message,summary,el('div','bookSlider',slider,meter),walk)
  if(compare){
    const phase=button(t('Ver a construção do índice','Jump to index building'),()=>seek(log.findIndex(f=>f.kind==='new'||f.kind==='lookup')),'bookIndex')
    walk.insertBefore(phase,reset)
  }
  bench.append(ledger)
  root.append(bench)
  const settings=el('details','bookSettings',el('summary','',t('Experimentar outros códigos','Try different codes')))
  const form=el('form','bookInputs'),codesBox=el('input'),queriesBox=el('input'),error=status()
  for(const field of [codesBox,queriesBox]){field.maxLength=48;field.autocomplete='off'}
  form.append(el('label','',t('Chegadas, até oito códigos','Arrivals, up to eight codes'),codesBox))
  if(search)form.append(el('label','',compare?t('Pedidos, até cinco códigos','Requests, up to five codes'):t('Código procurado','Code to find'),queriesBox))
  const apply=el('button','btn',t('Usar estes dados','Use these entries'))
  apply.type='submit'
  const original=button(t('Restaurar exemplo','Restore example'),()=>change(b.codes,b.queries),'bookOriginal')
  form.append(el('div','bookWalk',apply,original),error)
  settings.append(el('p','bookTip',t('Digite números de 10 a 99 separados por vírgula ou espaço. Deixe as chegadas em branco para testar uma lista vazia.','Enter numbers from 10 to 99 separated by commas or spaces. Leave arrivals blank to try an empty list.')),form)
  root.append(settings)
  let log,items
  const result=status()
  function save(pass=state.passed??false){
    state.source=JSON.stringify(model)
    report(pass)
  }
  function change(codes,queries){
    model.codes=codes
    model.queries=queries
    model.sorted=false
    error.replaceChildren()
    rebuild(0)
    save()
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const codes=parseCodes(codesBox.value),queries=search?parseCodes(queriesBox.value,5):[]
    if(!validCollection({mode,codes,queries})){
      error.textContent=t('Confira a quantidade de códigos e use apenas números de 10 a 99.','Check the number of codes and use only numbers from 10 to 99.')
      return
    }
    change(codes,queries)
    next.focus()
  }
  slider.oninput=()=>seek(Number(slider.value))
  function rebuild(at){
    const data=runCollection(model,model.sorted)
    log=data.log
    items=data.items
    slider.max=log.length-1
    codesBox.value=list(model.codes)
    queriesBox.value=list(model.queries)
    Array.from(tabs.children).forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===Number(model.sorted))))
    shelf.replaceChildren(...items.map(({code,arrival})=>{
      const tag=el('strong','',String(code))
      const volume=el('div','volumeArt cloth'+(Array.from(new Set(model.codes)).indexOf(code)%5)+' size'+(code%3),tag,el('i',''))
      const spine=el('div','spine',volume,el('span','arrivalNo','#'+arrival))
      spine.setAttribute('role','img')
      spine.setAttribute('aria-label',t('Código ','Code ')+code+t(', chegada ',', arrival ')+arrival)
      return spine
    }))
    if(!items.length)shelf.append(el('span','emptyShelf',t('Lista vazia','Empty list')))
    seek(at,false)
  }
  function describe(f){
    if(f.kind==='start')return t('Antes de avançar, anote o que você espera encontrar.','Before stepping forward, write down what you expect to find.')
    if(f.kind==='empty')return t('Não há registros para ler.','There are no entries to read.')
    const item=items[f.i],target=model.queries[f.q]
    if(f.kind==='lookup')return t('Consulta ao índice','Index lookup')+' · '+target+(f.found?t(' apareceu primeiro na posição ',' first appeared at position ')+f.found:t(' não consta na lista.',' is absent.'))
    const prefix=t('Chegada ','Arrival ')+item.arrival+' · '+item.code
    if(f.kind==='scan'){
      if(f.found)return prefix+t(' é o código procurado. A busca termina aqui.',' is the requested code. Stop here.')
      return prefix+t(' é diferente de ',' differs from ')+target+(f.i===items.length-1?t('. Fim da lista. Código ausente.','. End of list. Code absent.'):'.')
    }
    if(f.kind==='new')return prefix+(compare?t(' entra no índice com a posição ',' enters the index at position ')+item.arrival:t(' aparece pela primeira vez.',' appears for the first time.'))
    const entry=f.entries.find(e=>e.code===item.code)
    return prefix+t(' já apareceu na chegada ',' was first seen at arrival ')+entry.first+
      (compare?t('. Mantemos a primeira posição.','. Keep the first position.'):t('. Ocorrências até aqui · ','. Occurrences so far · ')+entry.count)
  }
  function performance(f){
    const built=f.entries.reduce((n,e)=>n+e.count,0)
    const max=Math.max(log.at(-1).reads,items.length,model.queries.length,1)
    const stats=el('div','bookCosts')
    for(const [label,n] of [[t('Busca direta · leituras','Direct search · reads'),f.reads],[t('Criação do índice · leituras','Index building · reads'),built],[t('Consultas ao índice','Index lookups'),f.lookups]]){
      const bar=el('progress')
      bar.max=max
      bar.value=n
      bar.setAttribute('aria-label',label)
      stats.append(el('span','',label),bar,el('b','',String(n)))
    }
    return stats
  }
  function seek(at,persist=true){
    const j=model.step=Math.max(0,Math.min(at,log.length-1)),f=log[j]
    if(search){
      query.replaceChildren(el('strong','',compare?t('Pedidos','Requests'):t('Procurar','Find')),
        ...model.queries.map((q,k)=>{
          const chip=el('span','',String(q))
          if(k===f.q)chip.setAttribute('aria-current','step')
          return chip
        }))
    }
    const first=items.findIndex(x=>x.code===items[f.i]?.code)
    for(const [k,spine] of Array.from(shelf.children).entries()){
      spine.classList.toggle('earlier',f.kind==='again'&&k===first)
      if(k===f.i)spine.setAttribute('aria-current','step')
      else spine.removeAttribute('aria-current')
    }
    message.textContent=describe(f)
    summary.replaceChildren()
    if(compare)summary.append(performance(f))
    else{
      const metric=(name,value)=>el('span','',name+' ',el('strong','',String(value)))
      summary.append(metric(t('Leituras','Reads'),search?f.reads:f.entries.reduce((n,e)=>n+e.count,0)))
      if(mode==='find')summary.append(metric(t('Primeira posição','First position'),f.answers[0]??'—'))
      if(mode==='tally')summary.append(metric(t('Distintos','Distinct'),f.entries.length))
      if(order)summary.append(metric(t('Primeiro a se repetir','First to repeat'),f.duplicate?.code??(j===log.length-1?0:'—')))
    }
    slider.value=j
    meter.textContent=j+' / '+(log.length-1)
    previous.disabled=reset.disabled=j===0
    end.disabled=next.disabled=j===log.length-1
    ledger.replaceChildren()
    if(f.entries.length){
      ledger.append(el('p','bookTip',compare?t('Índice · código → primeira posição','Index · code → first position'):t('Código × ocorrências','Code × occurrences')),
        el('div','bookEntries',...f.entries.map(e=>el('span','',e.code+(compare?' → '+e.first:' × '+e.count)))))
    }
    if(compare&&f.answers.length){
      const table=el('table','',el('thead','',el('tr','',...[t('Pedido','Request'),t('Posição na busca','Search position'),t('Posição no índice','Index position')].map(x=>el('th','',x)))))
      const body=el('tbody')
      f.answers.forEach((a,k)=>body.append(el('tr','',el('td','',String(model.queries[k])),el('td','',String(a)),
        el('td','',k<f.lookups?String(log.find(r=>r.kind==='lookup'&&r.q===k).found):'—'))))
      table.append(body)
      ledger.append(table)
    }
    if(persist)save()
  }
  rebuild(model.step)
  const exercise=el('form','bookChallenge',el('h3','',t('Confira sua previsão','Check your prediction')))
  const given=t('Exemplo da aula · chegadas','Lesson example · arrivals')+' · '+(list(b.codes)||t('nenhuma','none'))+(search?t(' / pedidos',' / requests')+' · '+list(b.queries):'')
  exercise.append(el('p','bookTip',given))
  if(order||mode==='find')exercise.append(el('p','bookTip',t('Use 0 quando o código não existir ou não houver repetição.','Use 0 for a missing code or if none repeats.')))
  const boxes=fields.map(([label],i)=>{
    const field=el('input')
    field.inputMode='numeric'
    field.maxLength=3
    field.value=model.answers[i]
    field.oninput=()=>{
      model.answers[i]=field.value
      result.replaceChildren()
      result.className='response'
      save(false)
    }
    exercise.append(el('label','',label,field))
    return field
  })
  const check=el('button','btn',t('Conferir','Check'))
  check.type='submit'
  exercise.append(check,result)
  exercise.onsubmit=e=>{
    e.preventDefault()
    const miss=fields.findIndex(([,n],i)=>!/^\d+$/.test(boxes[i].value.trim())||Number(boxes[i].value)!==n)
    feedback(result,miss<0,miss<0?b.feedback:fields[miss][0]+'. '+b.hint,t)
    if(miss>=0)boxes[miss].focus()
    save(miss<0)
  }
  root.append(exercise)
  return root
}
