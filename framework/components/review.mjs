export const sampleCsv=q=>[q.columns,...q.rows].map(row=>row.join(',')).join('\r\n')+'\r\n'
import {el,button,link} from '../dom.mjs'
import {grid,readout} from './learning-ui.mjs'

export function review({samples,headers},{base,t,index,state}){
  const panel=el('details','reveal reviewCase')
  const summary=el('summary')
  state.next??=0
  function draw(i){
    const q=samples[i],n=String(i+1).padStart(2,'0')
    const saved=state[i]??={}
    const next=()=>(i+1)%samples.length
    summary.textContent=t('Outro cenário','Another scenario')+' · '+q.title
    const download=button(t('Baixar CSV','Download CSV'),()=>{
      const csv=sampleCsv(q)
      const a=el('a')
      a.download='Open-Data-'+q.key+'-'+n+'.csv'
      a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),3000)
    })
    download.dataset.csv=''
    const amount=el('input'),note=el('textarea')
    Object.assign(amount,{type:'number',min:0,step:1,inputMode:'numeric',value:saved.amount??''})
    Object.assign(note,{rows:3,maxLength:2000,value:saved.note??''})
    note.dataset.reason=''
    const choices=el('fieldset','',el('legend','',t('O que você decide?','What would you do?')))
    const offset=Math.floor(i/4)+Number(q.key.slice(1))+[1,3,0,2][i%4]
    q.options.forEach((_,j)=>{
      const value=(offset+j)%q.options.length
      const radio=el('input')
      Object.assign(radio,{type:'radio',name:'review-'+q.key,value,checked:saved.choice===String(value)})
      choices.append(el('label','',radio,el('span','',q.options[value])))
    })
    const out=readout(),examples=el('div','caseExamples')
    const selected=()=>choices.querySelector('input:checked')?.value
    function update(){
      Object.assign(saved,{amount:amount.value,choice:selected(),note:note.value})
      out.replaceChildren()
      examples.replaceChildren()
    }
    amount.oninput=choices.oninput=note.oninput=update
    const verify=button(t('Conferir resposta','Check answer'),()=>{
      update()
      if(!amount.value||selected()===undefined||!note.value.trim()){
        out.textContent=t('Informe o valor, escolha uma ação e explique o motivo.','Enter a value, choose an action and explain why.')
        return
      }
      const number=amount.valueAsNumber===q.expected,decision=Number(selected())===q.choice
      if(!number||!decision){
        const message=number?t('A conta confere. Reveja a decisão.','The number matches. Reconsider your decision.'):
          decision?t('A decisão faz sentido. Confira a conta.','Your decision fits. Check the calculation.'):
            t('Reveja a conta e a decisão.','Check both the calculation and your decision.')
        const lesson=index.units.find(u=>u.id===q.link)
        out.append(message+' '+q.hint+' ',link(q.link+' · '+lesson.title,base+q.link,'portalLink'))
        return
      }
      state.next=next()
      out.textContent=t('A conta e a decisão conferem. Agora compare as justificativas.','The number and decision match. Now compare the explanations.')
      examples.append(el('strong','',t('Parcial','Partial')),el('p','',q.partial),el('strong','',t('Demonstrado','Demonstrated')),el('p','',q.why),
        el('p','',t('Seu texto aponta uma evidência, explica a regra e diz o que fazer em seguida?','Does your answer cite evidence, explain the rule and say what happens next?')))
    },'btn')
    verify.dataset.verify=''
    const another=button(t('Outra amostra','Try another sample'),()=>{
      state.next=next()
      draw(state.next)
      summary.focus()
    })
    another.dataset.new=''
    panel.replaceChildren(summary,el('div','bench',
      el('div','benchHeading',el('b','',q.key+' · '+t('Amostra','Sample')+' '+(i+1)+' / '+samples.length),download),
      ...(q.key==='P02'?[el('p','',t('Nesta amostra, se um pedido tiver valores diferentes, separe todas as linhas desse pedido para revisão. No programa do projeto, você manteve a primeira linha válida.',
        'In this sample, set aside all rows for an order if its amounts disagree. Your project script kept the first valid row.'))]:[]),
      el('p','',q.story),grid(t('Dados da amostra','Sample data')+(q.columns.includes('amount')?t(' · BRL',' · USD'):''),headers,q.rows.map(r=>r.map(v=>v??'—')),t),
      el('label','benchField',q.ask,amount),choices,el('label','benchField',q.prompt,note),
      el('small','',t('A conta e a decisão têm correção automática. Compare seu texto com o exemplo depois de responder.',
        'The number and decision are checked automatically. Compare your reasoning with the example after you answer.')),
      el('div','benchControls',verify,another),out,examples))
  }
  draw(state.next)
  return panel
}
