import {el} from '../dom.mjs'
import {download} from './lab.mjs'

export function mount(b,{t,state,draftFor=()=>undefined,report}){
  const field=el('textarea')
  Object.assign(field,{rows:4,maxLength:3000,value:state.source??''})
  const box=el('section','bench batchNote',el('label','benchField',t('Suas anotações','Your notes'),field))
  field.oninput=()=>{
    state.source=field.value
    report(!!(b.pair&&state.source.trim()&&draftFor(b.pair)?.trim()))
  }
  box.append(el('small','',t('Para concluir esta parte, preencha as anotações das etapas 1 e 4. Compare sua decisão com o exemplo na etapa 4.','To complete this part, add notes in steps 1 and 4. Compare your decision with the example in step 4.')))
  if(!b.assessed)return box
  const reportFile=()=>[t('Análise do lote','Batch review'),draftFor('inspect')??'',b.question,field.value].join('\n\n')
  const files=el('div','options',download(b.script,()=>draftFor('validator')??b.starter),
    ...Object.entries(b.resources).map(([k,v])=>download(k,v)),download(t('relato.txt','report.txt'),reportFile))
  box.append(el('h3','',t('Arquivos do projeto','Project files')),files,
    el('details','reveal',el('summary','',t('Revisar sua decisão','Review your decision')),el('p','',b.answer)))
  return box
}
