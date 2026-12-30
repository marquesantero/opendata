import {el} from '../dom.mjs'
import {download} from './lab.mjs'
import {details} from './query-results.mjs'
import {sqlFiles,setup} from '../sql-data.mjs'

function project(b,draft){
  const sql=i=>{
    const {title,id,starter}=b.queries[i]
    const query=(draft(id)??starter).trim()
    return '-- '+title+'\n'+query+(query.endsWith(';')?'':'\n;')
  }
  const [[missing,remove],[equal,insert]]=b.changes
  return [setup,sql(0),sql(1),sql(3),'-- '+missing,'BEGIN;',remove,sql(1),sql(0),'ROLLBACK;',
    '-- '+equal,'BEGIN;',insert,sql(0),'ROLLBACK;',sql(0)].join('\n\n')
}
export function mount(b,{t,state,report,draftFor=()=>undefined}){
  const field=Object.assign(el('textarea'),{value:state.source??'',maxLength:4000,rows:4})
  const box=el('section','bench batchNote',el('label','benchField',t('Sua análise','Your analysis'),field))
  field.oninput=()=>{
    state.source=field.value
    report(!!(b.pair&&state.source.trim()&&draftFor(b.pair)?.trim()))
  }
  if(b.pair)box.append(el('small','',t('Registre sua análise nas etapas 3 e 4. A justificativa será avaliada por quem ler o relatório.',
    'Add your analysis in steps 3 and 4. A reviewer will assess your reasoning.')))
  if(!b.assessed)return box
  const notes=()=>[b.queries[2].title+'\n'+(draftFor(b.pair)??''),b.queries[3].title+'\n'+field.value].join('\n\n')
  box.append(el('h3','',t('Arquivos do projeto','Project files')),
    el('p','',t('O script reúne a carga e seus três rascunhos. Revise cada consulta e guarde os CSVs na mesma pasta.',
      'The script includes setup and your three drafts. Review the queries and keep all CSVs in the same folder.')),
    el('div','options',download('farol.sql',()=>project(b,draftFor)),download(t('relato.txt','report.txt'),notes),
      ...['orders.csv','items.csv','payments.csv'].map(name=>download(name,sqlFiles[name]))),
    details(t('Revisar a decisão','Review your decision'),el('p','',b.answer)))
  return box
}
