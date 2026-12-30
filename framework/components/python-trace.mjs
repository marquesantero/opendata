import {el,button} from '../dom.mjs'
import {readout} from './learning-ui.mjs'

export function trace(b,{t,state}){
  const {trace:kind}=b
  const out=readout(),box=el('section','bench programmingTrace')
  if(kind==='price'){
    const field=el('input')
    Object.assign(field,{inputMode:'decimal',maxLength:18,value:state.price??'12.505'})
    function display(){
      state.price=field.value
      if(!/^[0-9]{1,12}(\.[0-9]{1,2})?$/.test(field.value)){
        out.textContent=t('Preço recusado. Experimente 12.50, sem o símbolo de moeda.','Invalid price. Try 12.50 without a currency symbol.')
        return
      }
      const [a,d='']=field.value.split('.')
      out.textContent=Number(a+d.padEnd(2,'0'))+t(' centavos',' cents')
    }
    field.oninput=display
    display()
    box.append(el('label','benchField',t('Teste a regra de preço da loja','Try the store’s price rule'),field),out)
    return box
  }
  const titles={
    status:t('Qual regra decide o resultado?','Which rule decides the result?'),
    scan:t('Qual código você quer procurar?','Which ID should we look for?'),
    limit:t('Qual comparação passa nos três casos?','Which comparison works in all three cases?')
  }
  const choices={status:['1003','1007','1001','1004'],scan:['1001','1002','1003','9999'],limit:['<','≤']}[kind]
  const buttons=el('div','options')
  function show(i){
    state.pick=i
    Array.from(buttons.children).forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)))
    out.replaceChildren()
    if(kind==='status'){
      const row=b.files['orders.csv'].trim().split('\n').find(r=>r.startsWith(choices[i]+',')).trim().split(',')
      const message=t(['Cancelado. A data vazia não muda essa decisão.','Sem cancelamento e sem entrega. Está em aberto.','Chegou no dia combinado. Conta como pontual.','Chegou depois do dia combinado. Houve atraso.'],
        ['Canceled. The blank date does not change that.','No cancellation or delivery. Still open.','Received on the due date. Counts as on time.','Received after the due date. Late.'])
      out.append(el('code','','status("'+row.slice(4).join('", "')+'")'),el('span','',message[i]))
    }else if(kind==='scan'){
      for(const [j,id] of choices.slice(0,3).entries())out.append(el('span',i===j?'match':'',id+(j<i?' ×':j===i?' ✓':' —')))
      out.append(el('b','',t('Comparações feitas','Comparisons')+' · '+Math.min(3,i+1)+(i===3?t(' · ausente',' · absent'):'')))
    }else{
      for(const day of [3,4,5]){
        const ok=i?day<=4:day<4
        out.append(el('span',ok===(day<=4)?'match':'',t('Dia ','Day ')+day+' · '+(ok?t('no prazo','on time'):t('atrasado','late'))+(ok===(day<=4)?' ✓':' ×')))
      }
      out.append(el('small','',t('O prazo é dia 4. No Python, escreva ≤ como <=.','The due date is the 4th. In Python, write ≤ as <=.')))
    }
  }
  choices.forEach((name,i)=>buttons.append(button(name,()=>show(i))))
  show(state.pick??(kind==='scan'?2:0))
  box.append(el('h3','',titles[kind]),buttons,out)
  return box
}
