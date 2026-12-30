import {el,link,status} from '../dom.mjs'
import {portArt} from '../art.mjs'
import {CaseFormat} from '../join.mjs'
import {checkpoint} from '../progress.mjs'
import {workbench,Delivery} from '../ingestion-data.mjs'
import {control,stats,sqlDesk} from './ingest.mjs'
import {details,listing,table} from './query-results.mjs'
import {download} from './lab.mjs'

export const art=portArt.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
export function guide({base,id,lang,t},files=false){
  const nav=el('nav','options sqLabs')
  nav.setAttribute('aria-label',t('Laboratórios de ingestão','Ingestion labs'))
  if(!files)nav.append(link(t('Testar arquivo','Test a file'),base+id+'/files','portalLink igBenchLink'))
  nav.append(link(t('API real','Live API'),base+'05.03/api','portalLink'))
  return el('section','bench',nav,details(t('Como funciona o laboratório?','How does the lab work?'),
    el('p','',t('Se precisar, revise ','If needed, review '),link('P02',base+'P02','portalLink'),' · ',link('P03',base+'P03','portalLink')),
    el('p','',t('Python e DuckDB executam no navegador com cópias novas a cada tentativa. As falhas e o relógio da Farol são simulações. Só a etapa API real consulta um serviço externo. Os arquivos do laboratório ficam no navegador. Evite dados confidenciais.',
      'Python and DuckDB run in your browser with fresh copies per attempt. Farol’s failures and clock are simulations. Only the Live API step contacts an external service. Lab files stay in your browser. Avoid sensitive data.')),
    el('p','',t('A primeira execução pode demorar um pouco. Cada execução tem até 7 segundos em Python e 9 em SQL. A bancada salva o arquivo, as decisões e o checkpoint juntos. Para sair do editor, pressione Esc e depois Tab.',
      'The first run may take a moment. Each run allows up to 7 seconds for Python and 9 for SQL. The workbench saves your file, decisions and checkpoint together. Press Esc, then Tab to leave the editor.')),
    el('div','options',...Object.entries(Delivery.filesFor(Number(lang==='en'))).map(([name,data])=>download(name,data)))))
}

export function fileLab({index,book,profile,lang,t,signal,base,id,memory}){
  const en=Number(lang==='en'),currency=CaseFormat.currency(en)
  const storage={getItem:key=>memory.get(key)??null,setItem:(key,v)=>memory.set(key,v),removeItem:key=>memory.delete(key)}
  const db=workbench(t,{book:book?{workbench:(c,apply)=>checkpoint(profile,index,c,apply)}:null},storage)
  const lesson=db.lesson()
  const panel=el('div','ingestPanel bench'),info=status(),body=el('div')
  const back=()=>link('← '+t('Voltar à aula ','Back to lesson ')+id,base+id,'portalLink')
  let record,pending=false,confirm=false
  if(!memory.has('audit'))memory.set('audit',{})
  const ctx={lang,t,signal,state:memory.get('audit'),report(){}}
  const sql=sqlDesk({...lesson,hint:lesson.tip,starter:lesson.code},ctx,()=>{
    if(pending||!record?.history.length)return {error:t('Grave pelo menos uma linha antes de auditar.','Commit at least one row before auditing.')}
    return {files:{'decisions.json':JSON.stringify(record.history)},expected:db.counts(record.history)}
  })
  function draw(){
    const r=record
    const btn=(id,label,off=false)=>control('db-'+id,label,()=>change(id),off)
    const options=(...items)=>el('div','options',...items)
    body.replaceChildren()
    if(pending){body.append(t('Carregando dados locais…','Loading local data…'));return}
    if(!r){
      const upload=Object.assign(el('input'),{type:'file',id:'igUpload',accept:'.jsonl,.ndjson,.txt'})
      upload.onchange=()=>{if(upload.files[0])change('upload',upload.files[0])}
      const sample=Delivery.files['events.jsonl']
      body.append(options(btn('sample',t('Abrir A e B','Open A and B')),btn('faults',t('Incluir falhas de formato','Include malformed data'))),
        el('label','benchField',t('Ou escolha um arquivo JSONL de teste','Or choose a test JSONL file'),upload),
        el('p','',t('Até 1.000 linhas e 256 KiB em UTF-8. Para visitantes, o arquivo fica só nesta aba. Com um perfil, fica nesta bancada local até você remover a base. Use só dados de teste.',
          'Up to 1,000 UTF-8 lines and 256 KiB. Guest files stay in this tab. With a profile, files stay in this local workbench until you clear it. Use test data only.')),
        details(t('Formato e arquivos de exemplo','Format and sample files'),listing(sample.split('\n')[0]),
          el('p','',t('Use o contrato da aula 05.01 e números inteiros em amount. Os exemplos usam reais. Cada idioma tem seu próprio checkpoint. A opção com falhas acrescenta um valor em objeto, um zero válido e um JSON cortado.',
            'Use the contract from 05.01 and whole numbers in amount. The examples use US dollars. Each language has its own checkpoint. The faulty sample adds an amount object, a valid zero and a truncated JSON object.')),
          options(download('events.jsonl',sample),download('faults.jsonl',db.example(en)))))
      return
    }
    const balance=r.state.reduce((sum,x)=>sum+(x.amount??0),0)
    const done=r.pos===r.total
    body.append(el('strong','',r.name+' · '+t('Passagem','Pass')+' '+r.attempt),
      stats(['Checkpoint',r.pos+' / '+r.total],[t('Saldo ativo','Active balance'),r.currency?CaseFormat.money(balance,en):balance.toLocaleString(en?'en-US':'pt-BR')],
        [t('Quarentena','Quarantine'),r.quarantine.length]),
      options(btn('commit',t('Gravar até 3 linhas','Commit up to 3 rows'),done),btn('abort',t('Abortar próxima gravação','Abort next write'),done),
        btn('all',t('Concluir carga','Finish load'),done),btn('replay',t('Reprocessar arquivo','Replay file'),!done||r.attempt>=10)),
      details(t('Estado atual e linhas rejeitadas','Current state and rejected rows'),
        table({columns:['ID','v','op',r.currency||'amount'],rows:r.state.slice(0,100).map(x=>[x.id,x.version,x.op,x.amount])},t),
        table({columns:[t('Linha','Row'),t('Motivo','Reason')],rows:r.quarantine.slice(0,100).map(x=>[x.line_no,x.decision])},t),
        el('p','',t('Amostras de até 100 linhas. A exportação inclui tudo. Máximo de dez passagens por arquivo.','Previews show up to 100 rows. The export includes all rows. Each file allows up to ten passes.'))),
      options(download('checkpoint.json',()=>JSON.stringify(r,null,2)),...(r.history.length?[download('decisions.json',()=>JSON.stringify(r.history))]:[]),
        ...(confirm?[btn('delete',t('Confirmar exclusão','Confirm deletion')),btn('keep',t('Cancelar','Cancel'))]:[btn('confirm',t('Excluir banco de teste','Delete test database'))])))
  }
  async function change(action,file){
    if(pending||signal.aborted)return
    if(action==='confirm'||action==='keep'){confirm=action==='confirm';draw();return}
    confirm=false
    pending=true
    info.textContent=''
    ctx.resetResult()
    draw()
    try{
      let input
      if(['sample','faults','upload'].includes(action)){
        if(file&&file.size>262144)throw Error('file')
        input={currency:file?null:currency,name:file?.name??(action==='sample'?'events.jsonl':'faults.jsonl'),
          text:file?new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()):action==='sample'?Delivery.files['events.jsonl']:db.example(en)}
        action='new'
      }
      if(signal.aborted)return
      record=await db.operate(action,input,record?.revision,currency)
      info.textContent=action==='read'?(record?t('Checkpoint recuperado.','Checkpoint restored.'):''):
        action==='new'?t('Arquivo salvo. Nenhuma linha processada.','File saved. No rows processed yet.'):
        action==='delete'?t('Base removida.','Database cleared.'):t('Gravação confirmada. Consulte as decisões acima.','Changes saved. See the decisions above.')
    }catch(error){
      const messages={
        aborted:t('Transação abortada. A posição, o saldo e o histórico anteriores foram preservados.','Write aborted. Previous position, balance and history preserved.'),
        stale:t('Outra aba alterou a base. Recarregamos o último checkpoint. Confira a posição antes de continuar.','Another tab changed this database. The latest checkpoint was reloaded. Check the position before continuing.'),
        file:t('Use um arquivo de teste não vazio de até 256 KiB e 1.000 linhas.','Use a nonempty file with up to 256 KiB and 1,000 rows.')}
      info.textContent=messages[error.message]??t('Confira a codificação UTF-8 e o espaço disponível no navegador.','Check that your file uses UTF-8 and your browser has storage space available.')
      if(['stale','aborted'].includes(error.message)){
        try{record=await db.operate('read',null,null,currency)}
        catch{info.textContent=t('Não foi possível recarregar a base. Reabra a bancada.','Could not reload the database. Reopen the workbench.')}
      }
    }finally{
      pending=false
      if(!signal.aborted)draw()
    }
  }
  panel.append(body,info)
  const page=el('article','lesson ingestFiles',back(),el('h1','',t('Carga com checkpoint','Checkpointed ingestion')),
    el('h2','',lesson.title),el('p','',lesson.body),panel,sql,el('p','',lesson.why),guide({base,id,lang,t},true),el('div','travel',back()))
  change('read')
  return page
}
