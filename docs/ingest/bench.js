// One atomic update of raw input, state and cursor. Guests work in a tab only.
const IngestBench=(()=>{
 const empty=()=>({pos:0,attempt:1,history:[],state:[],quarantine:[]})
 const example=(lang=0)=>ingestFiles['events.jsonl']+
  `{"batch":"C","id":"E04","version":1,"op":"UPSERT","amount":{"value":75,"currency":"${lang?'USD':'BRL'}"},"event_time":"10:33","arrival":"10:34"}\n`+
  '{"batch":"C","id":"E05","version":1,"op":"UPSERT","amount":0,"event_time":"10:35","arrival":"10:36"}\n'+
  '{"batch":"C","id":"E06"\n'
 const sourceLines=text=>text.replace(/\r?\n$/,'').split(/\r?\n/)
 function parse(raw){
  let x
  try{x=JSON.parse(raw)}catch{return 'invalid_json'}
  if(!x||Array.isArray(x)||typeof x!=='object')return 'object_required'
  for(const key of ['batch','id','version','op','arrival','event_time'])if(!Object.hasOwn(x,key))return 'missing_'+key
  for(const key of ['batch','id'])if(typeof x[key]!=='string'||!x[key].trim())return 'invalid_'+key
  for(const key of ['arrival','event_time'])if(typeof x[key]!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x[key]))return 'invalid_'+key
  if(!Number.isSafeInteger(x.version)||x.version<1||x.version>1e9)return 'invalid_version'
  if(!['UPSERT','DELETE'].includes(x.op))return 'invalid_op'
  if(x.op==='UPSERT'&&(!Number.isSafeInteger(x.amount)||x.amount<0||x.amount>1e9))return 'invalid_amount'
  if(x.op==='DELETE'&&x.amount!=null)return 'unexpected_amount'
  return x
 }
 function advance(raw,d,n){
  const lines=sourceLines(raw),state=new Map(d.state.map(x=>[x.id,x]))
  const rejects=new Set(d.quarantine.map(x=>x.line_no))
  const end=Math.min(lines.length,d.pos+n)
  while(d.pos<end){
   const line=lines[d.pos++],x=parse(line),ok=typeof x==='object'
   let decision=x
   if(ok){
    const {id,version,op,amount=null,event_time}=x,old=state.get(id)
    if(!old||old.version<version){
     state.set(id,{id,version,op,amount,event_time})
     decision=op==='DELETE'?'deleted':'applied'
    }else if(version<old.version)decision='stale'
    else decision=op===old.op&&amount===old.amount&&event_time===old.event_time?'retry':'conflict'
   }
   const entry={attempt:d.attempt,line_no:d.pos,id:ok?x.id:null,decision}
   d.history.push(entry)
   if((!ok||decision==='conflict')&&!rejects.has(d.pos))d.quarantine.push({...entry,raw:line})
  }
  d.state=[...state.values()]
  return d
 }
 async function operate(action,input,version,currency='BRL'){
  const key='open-data.ingest-bench.'+currency
  const apply=d=>change(d,action,input,version,currency)
  if(Learning.book)return Learning.book.workbench(currency,action==='read'?undefined:apply)
  const current=JSON.parse(sessionStorage.getItem(key))
  if(action==='read')return current
  const next=apply(current)
  if(next)sessionStorage.setItem(key,JSON.stringify(next))
  else sessionStorage.removeItem(key)
  return next
 }
 function change(d,action,input,version,currency){
  if(d?.revision!==version)throw Error('stale')
  if(action==='delete')return undefined
  if(action==='new'){
   if(d||!input||!input.text.trim()||new TextEncoder().encode(input.text).length>262144||sourceLines(input.text).length>1000)throw Error('file')
   d={...empty(),raw:input.text,name:input.name,currency:input.currency??null,total:sourceLines(input.text).length}
  }else{
   if(!d)throw Error('missing')
   if(action==='replay'){
    if(d.attempt>=10||d.pos!==d.total)throw Error('limit')
    d.pos=0;d.attempt++
   }
   advance(d.raw,d,action==='commit'?3:action==='abort'?2:d.total)
   if(action==='abort')throw Error('aborted')
  }
  d.revision=crypto.getRandomValues(new Uint32Array(4)).join('-')
  return d
 }
 const audit=`SELECT decision, COUNT(*) AS attempts,
       COUNT(DISTINCT line_no) AS source_lines
FROM decisions
GROUP BY decision ORDER BY decision;`
 const lesson=()=>({label:'JSONL',kind:'sql',panel:'bench',
  title:t('Se a gravação falhar, o cursor avança?','Does the cursor move when a write fails?'),
  body:t('Abra os lotes A e B. Confirme três linhas e aborte a gravação das duas seguintes. Reabra a bancada nesta aba. Confira o checkpoint antes de concluir a carga e fazer replay.','Open batches A and B. Commit three rows and abort the next two. Reopen the workbench in this tab. Check the checkpoint before finishing and replaying the file.'),
  tip:t('Depois do aborto, a linha 3 e o saldo de R$ 200 devem continuar confirmados. Compare as tentativas com as linhas de origem.','After rollback, row 3 and $200 should remain committed. Compare attempts to source lines.'),
  why:t('Com uma conta, a bancada usa uma transação no IndexedDB deste navegador. Como visitante, você simula o commit na aba. Só depois de processar todo o lote ele substitui o estado, as decisões e a posição em uma única gravação na aba. Uma falha antes do commit mantém a cópia anterior. Após o replay completo, duas tentativas da mesma linha contam uma única vez em source_lines. ','Signed in, the workbench uses an IndexedDB transaction in this browser. Guests simulate the commit in this tab. Once the batch is ready, a single write replaces the state, decisions and cursor together. A failure before that write leaves the previous snapshot intact. After replay, two attempts for the same line count only once in source_lines. '),
  extra:"LOAD json; CREATE VIEW decisions AS SELECT * FROM read_json_auto('decisions.json');",code:audit})
 function counts(log){
  const groups=new Map()
  for(const row of log){
   const key=row.decision
   if(!groups.has(key))groups.set(key,{n:0,lines:new Set()})
   const x=groups.get(key)
   x.n++;x.lines.add(row.line_no)
  }
  return [...groups.keys()].sort().map(k=>[k,groups.get(k).n,groups.get(k).lines.size])
 }
 return {lesson,example,operate,advance,empty,counts}
})()
