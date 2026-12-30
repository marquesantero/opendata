import {el,button,status,link} from '../dom.mjs'
import {CaseFormat} from '../join.mjs'
import {Delivery} from '../ingestion-data.mjs'
import {download} from './lab.mjs'
import {mount as python} from './file-program.mjs'
import {mount as query} from './query.mjs'
import {details,listing,table,prose} from './query-results.mjs'

export function stats(...rows){
  return el('div','queryBand ingestStats',...rows.map(([label,value])=>el('div','',el('strong','',value),el('span','',label))))
}
export function control(id,text,action,disabled=false,pressed){
  const node=button(text,action)
  node.disabled=disabled
  node.dataset.ing=id
  if(pressed!==undefined)node.setAttribute('aria-pressed',String(pressed))
  return node
}

function simulation(b,{t,lang,state:s}){
  const box=el('section','bench ingestPanel'),message=status(),top=el('div'),bottom=el('div')
  box.append(top,message,bottom)
  const en=Number(lang==='en'),money=v=>CaseFormat.money(v,en)
  const files=Delivery.filesFor(en)
  const line=()=>files['events.jsonl'].split('\n')[s.line]
  const options=(...items)=>el('div','options',...items)
  const action=(key,text,update,disabled,pressed)=>control(key,text,()=>{
    update()
    render()
    const next=box.querySelector('[data-ing="'+key+'"]')
    if(next&&!next.disabled)next.focus({preventScroll:true})
    else message.focus({preventScroll:true})
  },disabled,pressed)
  message.tabIndex=-1
  function render(){
    message.textContent=''
    bottom.replaceChildren()
    switch(b.panel){
      case 'raw':{
        s.line??=0
        const event=Delivery.source[s.line]
        top.replaceChildren(el('div','ingestStrip',...Delivery.source.map((x,i)=>action('line-'+i,
          el('span','',el('small','',x.batch+' · '+(i+1)),x.id),()=>{s.line=i},false,s.line===i))),
          stats([event.op,event.id+' v'+event.version],[t('Valor','Amount'),event.amount==null?'—':money(event.amount)]))
        message.textContent=t('Evento','Event')+' '+event.event_time+' → '+t('Chegada','Arrival')+' '+event.arrival+
          (s.line===2?t(' · Reenvio da linha 1',' · Retry of line 1'):'')
        bottom.append(details(t('Linha original','Raw line')+' '+(s.line+1),listing(line())))
        break
      }
      case 'manifest':{
        top.replaceChildren(stats(...['A.jsonl','B.jsonl'].map(name=>{
          const m=Delivery.manifest(files[name])
          return [name,m.rows+t(' linhas · ',' rows · ')+m.bytes+' bytes']
        })))
        break
      }
      case 'receive':{
        s.scenario??='copy'
        const labels={copy:t('Idêntico','Identical'),change:t('Valor trocado','Amount changed'),cut:t('Parcial','Partial'),empty:t('Vazio','Empty'),none:t('Ausente','Missing')}
        const a=files['A.jsonl'],copy={copy:a,change:a.replace('120','125'),cut:a.split('\n')[0]+'\n',empty:'',none:null}[s.scenario]
        const original=Delivery.manifest(a),actual=copy==null?null:Delivery.manifest(copy)
        top.replaceChildren(options(...Object.entries(labels).map(([id,text])=>action('scenario-'+id,text,()=>{
          s.scenario=id;s.checked=false
        },false,id===s.scenario))),table({columns:['A.jsonl',t('Linhas','Rows'),'Bytes'],rows:[
          [t('Manifesto','Manifest'),original.rows,original.bytes],[t('Recebido','Received'),actual?.rows??null,actual?.bytes??null]]},t),
          options(action('compare',t('Comparar conteúdo','Compare contents'),()=>{s.checked=true}),...(actual?[download('A.jsonl',copy)]:[])))
        if(s.checked)message.textContent=copy===a?t('Cópia idêntica. Preserve a edição já publicada.','Identical copy. Keep the published edition.'):
          copy==null?t('Nada chegou. Solicite o envio.','No delivery. Request the file.'):
          t('Bloqueie a substituição. ','Block replacement. ')+(s.scenario==='change'?t('A linha 1 passou de 120 para 125.','Line 1 changed from 120 to 125.'):t('A contagem diverge.','The count differs.'))
        break
      }
      case 'publish':{
        const load=(id,label,key,count)=>action('stage-'+id,label,()=>{s[key]=count;s.notice=''})
        top.replaceChildren(stats(['A.jsonl',s.a?'3 / 3':'—'],['B.jsonl',s.b?s.b+' / 5':'—'],[t('Edições','Releases'),s.edition??0]),
          options(load('a',t('Receber arquivo A','Load file A'),'a',3),load('cut',t('Receber B incompleto','Load partial file B'),'b',2),
            load('b',t('Receber B completo','Load complete file B'),'b',5),action('publish',t('Publicar','Publish'),()=>{
              s.notice=!s.a||s.b!==5?t('Entrega incompleta. A versão visível foi preservada.','Incomplete delivery. The visible release was preserved.'):
                s.edition?t('Edição 1 já publicada. Nenhuma nova edição criada.','Release 1 already exists.'):t('Versão 1 publicada com oito registros.','Version 1 published with eight records.')
              if(s.a&&s.b===5)s.edition=1
            }),action('reset',t('Reiniciar','Reset'),()=>{s.a=s.b=s.edition=0;s.notice=''})))
        message.textContent=s.notice??''
        break
      }
      case 'cursor':case 'limit':{
        const a=s.api??=Delivery.api('init')
        const stop=a.cursor===3||a.tries===3
        const command=(id,label,off=stop||!!a.wait)=>action('api-'+id,label,()=>{s.api=Delivery.api(id,a)},off)
        const names={commit:t('Confirmada','Committed'),crash:t('Não gravada','Not saved'),lost:t('Sem confirmação','No acknowledgment'),stop:t('Interrompida','Stopped'),retry:t('Aguardar','Wait')}
        top.replaceChildren(stats(['Cursor',['start','p7k','x2q',t('Fim','End')][a.cursor]],['IDs',a.rows.length+' / 8'],[t('Relógio','Clock'),a.clock+' s']),
          options(command('commit',t('Gravar página ','Commit page ')+Math.min(3,a.cursor+1)),
            ...(b.panel==='cursor'?[command('crash',t('Simular falha antes de gravar','Simulate a failed write')),command('lost',t('Simular perda da confirmação','Simulate a lost acknowledgment'))]:[]),
            command('limit','HTTP 429'),command('wait',t('Avançar ','Advance ')+a.wait+' s',!a.wait),command('reset',t('Reiniciar','Reset'),false)))
        message.textContent=stop?(a.cursor===3?t('Fim da coleta. Os oito pedidos estão no destino.','Done. Eight orders reached the destination.'):
          t('Três falhas. Coleta interrompida com o cursor preservado.','Three failures. Collection stopped with the cursor preserved.')):
          a.wait?t('Retry-After de 3 s. Avance o relógio para repetir a mesma página.','Retry-After is 3 s. Advance the clock to retry the same page.'):t('API simulada · tempo virtual','Simulated API · virtual time')
        if(a.log.length)bottom.append(table({columns:[t('Página','Page'),'HTTP','s','IDs',t('Resultado','Outcome')],rows:a.log.slice(-12).map(row=>[...row.slice(0,4),names[row[4]]])},t))
        break
      }
      case 'queue':{
        s.position??=b.start??0
        const r=Delivery.ledger([s.position],s.fixed,s.forget),e=r.history.at(-1)
        const names={applied:t('Versão aceita','Version applied'),retry:t('Reenvio idêntico','Exact retry'),deleted:t('Exclusão','Deletion'),stale:t('Versão antiga','Stale version'),conflict:t('Conflito isolado','Conflict quarantined')}
        const track=el('div','ingestTrack',...Delivery.source.map((_,i)=>{
          const cell=el('span',i<s.position?'filled':'',i+1)
          if(s.position===i+1)cell.setAttribute('aria-current','step')
          return cell
        }))
        const end=s.position>=b.limit
        top.replaceChildren(track,stats([t('Tentativas de processamento','Processing attempts'),r.history.length],
          [t('Saldo ativo','Active balance'),money(r.balance)],[t('Em quarentena','Quarantined'),r.quarantine.length]),
          options(action('tick',t('Ler linha ','Read row ')+Math.min(b.limit,s.position+1),()=>s.position++,end),
            action('finish',t('Ler até a linha ','Read through row ')+b.limit,()=>{s.position=b.limit},end),
            ...(b.forget?[action('forget',t('Apagar sem marcador','Remove without marker'),()=>{s.forget=!s.forget},false,!!s.forget)]:[]),
            ...(b.correction?[action('fix',t('Aplicar versão 3','Apply version 3'),()=>{s.fixed=true},!end||s.fixed)]:[]),
            action('reset',t('Reiniciar','Reset'),()=>{s.position=b.start??0;s.fixed=s.forget=false})))
        message.textContent=(e?e.id+' · '+names[e.decision]+' · '+t('linha','row')+' '+e.line_no:t('Nenhuma linha processada.','No rows processed yet.'))+
          (s.forget?t(' · Sem proteção contra reenvio antigo.',' · Old retries are unprotected.'):'')
        if(r.state.length)bottom.append(table({columns:['ID','v',t('Operação','Operation'),CaseFormat.currency(en)],rows:r.state.map(x=>[x.id,x.version,x.op,x.amount])},t),
          details(t('Histórico das decisões','Decision log')+' · '+r.history.length,table({columns:[t('Tentativa','Attempt'),t('Linha','Row'),'ID',t('Decisão','Decision')],
            rows:r.history.map(x=>[x.attempt,x.line_no,x.id,names[x.decision]])},t)))
        break
      }
      case 'log':top.replaceChildren(stats(['Snapshot','≤ 40'],['CDC','41 → 43'],[t('Exclusão','Delete'),'1002 · 41']))
    }
  }
  render()
  return box
}

function directory(ctx){
  const {state:s,t,signal}=ctx
  const box=el('section','bench ingestPanel'),message=status(),head=el('div'),sample=el('div')
  const api=Object.assign(link('World Bank · Country API ↗',Delivery.endpoint+'1','portalLink'),{target:'_blank',rel:'noopener'})
  box.append(api,head,message,sample)
  const empty=()=>({rows:[],next:1})
  s.live??=empty()
  let request
  signal.addEventListener('abort',()=>request?.abort(),{once:true})
  function draw(notice){
    const dir=s.live,busy=!!request
    const toggle=control('sample',s.local?t('Usar API','Use live API'):t('Usar cópia de 27/12/2026','Use Dec 27, 2026 snapshot'),()=>{
      s.local=!s.local
      draw()
      head.querySelector('[data-ing=sample]').focus({preventScroll:true})
    },busy||dir.rows.length>0)
    head.replaceChildren(stats([t('Páginas','Pages'),(dir.next-1)+' / '+(dir.pages||'—')],[t('Registros','Records'),dir.rows.length+' / '+(dir.total||'—')],['Checkpoint',dir.done?'✓':dir.next]),
      el('div','options',toggle,control('fetch',t('Buscar página','Fetch page'),()=>collect(false),busy||dir.done),
        control('all',t('Buscar páginas restantes','Fetch remaining pages'),()=>collect(true),busy||dir.done),
        ...(busy?[control('abort',t('Parar','Stop'),()=>request?.abort())]:[]),
        control('live-reset',t('Reiniciar','Reset'),()=>{s.live=empty();ctx.resetResult();draw()},busy),
        ...(dir.rows.length?[download('directory.json',()=>JSON.stringify(dir.rows,null,2))]:[])))
    message.textContent=notice||(s.local?t('Usando a cópia de 27/12/2026. O checkpoint fica nesta aba.','Using the Dec 27, 2026 snapshot. The checkpoint stays in this tab.'):
      t('A consulta usa a API do Banco Mundial. O checkpoint fica nesta aba.','This query uses the World Bank API. The checkpoint stays in this tab.'))
    sample.replaceChildren()
    if(dir.rows.length)sample.append(table({columns:['ID',t('Nome','Name'),t('Página','Page')],rows:dir.rows.slice(-3).map(x=>[x.id,x.name,x.page])},t))
  }
  async function collect(all){
    if(request||s.live.done)return
    ctx.resetResult()
    let notice
    try{
      do{
        request=new AbortController()
        draw(t('Buscando página ','Fetching page ')+s.live.next+'…')
        const timer=setTimeout(()=>request.abort(),20000)
        try{
          const next=await Delivery.page(s.live,request.signal,!!s.local)
          if(signal.aborted)return
          s.live=next
        }finally{clearTimeout(timer)}
      }while(all&&!s.live.done)
      notice=s.live.done?t('Contagem e códigos conferidos. Execute o SQL.','Total and keys checked. Run the SQL.'):t('Página salva. Você pode continuar de onde parou.','Page saved. You can resume from here.')
    }catch(error){
      notice=(error.name==='AbortError'?t('Leitura interrompida.','Fetch stopped.'):t('Não foi possível carregar a página.','Couldn’t load the page.'))+
        t(' O checkpoint foi preservado. Tente de novo ou reinicie para usar a cópia local.',' Checkpoint kept. Retry or reset to use the local snapshot.')
    }finally{
      request=null
      if(!signal.aborted)draw(notice)
    }
  }
  draw()
  return box
}

export function sqlDesk(b,ctx,input){
  const t=ctx.t
  ctx.dataset=()=>({setup:b.extra,...input()})
  return query({...b,answer:b.solution,script:t('consulta.sql','query.sql')},ctx)
}

export function mount(b,ctx){
  const {state:s,t,lang}=ctx
  if(b.type==='ingest-note'){
    const field=Object.assign(el('textarea'),{value:s.source??'',rows:5,maxLength:5000})
    field.oninput=()=>{s.source=field.value;ctx.report(false)}
    return el('section','bench batchNote',el('label','benchField',t('Suas anotações','Your notes'),field))
  }
  const box=el('div','workshop ingestLesson')
  if(b.panel)box.append(b.panel==='live'?directory(ctx):simulation(b,ctx))
  if(!b.kind){
    box.append(details(t('Dica','Hint'),prose(b.hint)))
    return box
  }
  const files=Delivery.filesFor(Number(lang==='en'))
  for(const name of b.previews)box.append(details(name,listing(files[name]),download(name,files[name])))
  if(b.kind==='python'){
    box.append(python({...b,files,args:[],outputs:[],script:t('programa.py','program.py')},ctx))
  }else{
    box.append(sqlDesk(b,ctx,()=>{
      if(b.panel!=='live')return {files:Delivery.sqlFilesFor(Delivery.report)}
      const dir=s.live
      if(!dir.done)return {error:t('Conclua a coleta das páginas antes de consultar.','Finish fetching pages before querying.')}
      return {files:{'directory.json':JSON.stringify(dir.rows)},expected:[[dir.total,dir.total,dir.rows.filter(x=>x.region==='Aggregates').length]]}
    }))
  }
  return box
}
