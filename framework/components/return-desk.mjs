import {el,button,status,feedback} from '../dom.mjs'
import {reconcile,parseCodes} from './collection-model.mjs'

const kinds=['accept','repeat','outside']
function restore(source,size){
  const blank=()=>({marks:Array(size).fill(''),answer:''})
  try{
    const data=JSON.parse(source)
    if([data.requests,data.prediction].every(v=>typeof v==='string'&&v.length<=40)&&
        [0,1].includes(data.page)&&typeof data.note==='string'&&data.note.length<=4000&&
        Array.isArray(data.work)&&data.work.length===2&&data.work.every(w=>
          Array.isArray(w.marks)&&w.marks.length===size&&w.marks.every(m=>m===''||kinds.includes(m))&&
          typeof w.answer==='string'&&w.answer.length<=40))return data
  }catch{ /* No usable draft. */ }
  return {page:0,note:'',requests:'',prediction:'',work:[blank(),blank()]}
}
export function mount(b,{t,state,report}){
  const audit=b.mode==='audit',rows=[b.arrivals,b.other]
  const data=restore(state.source,rows[0].length)
  const titles=audit?[t('Turno A','Shift A'),t('Turno B','Shift B')]:[t('Manhã A','Morning A'),t('Manhã B','Morning B')]
  const names={accept:t('Confirmar','Confirm'),repeat:t('Repetido','Duplicate'),outside:t('Fora da lista','Not on list')}
  const task=audit?t('Cada código identifica um exemplar. Confirme só a primeira leitura de cada exemplar esperado. Marque os demais registros. Um código fora da lista continua fora dela mesmo se aparecer de novo.','Each code identifies a copy. Confirm only the first scan of each expected copy. Label all other records. A code outside the list stays outside even if scanned again.'):
    t('Uma oficina de bicicletas tem duas vagas por manhã. Só pode atender quem tem autorização. Vale a ordem dos pedidos. Cada pessoa pode ocupar uma vaga, mesmo que mande várias mensagens. As manhãs são independentes.','A bike shop has two openings each morning. Only approved riders qualify. Honor request order. Each rider can take one spot, even if they send several messages. Each morning starts fresh.')
  const roster=(audit?t('Exemplares esperados','Expected copies'):t('Pessoas autorizadas','Approved riders'))+' · '+b.roster.join(', ')
  const prompt=audit?t('Quais códigos esperados ficaram sem confirmação?','Which expected codes were never confirmed?'):t('Quem recebe as duas vagas, na ordem de atendimento?','Who gets the two spots, in service order?')
  const root=el('section','collections returnDesk')
  if(b.title)root.append(el('h3','',b.title))
  root.append(el('p','',task),el('strong','roster',roster))
  const note=el('textarea','deskNote')
  note.maxLength=4000
  note.rows=5
  note.value=data.note
  const topic=audit?t('Que decisão mudou entre os dois turnos? O que continuou igual? Explique a uma pessoa que vai assumir o balcão.','Which decision changed between shifts? What stayed the same? Explain it to the next person on duty.'):
    t('Escreva instruções que outra pessoa consiga seguir amanhã. Invente um caso que possa revelar uma falha e diga qual seria o resultado correto.','Write instructions someone else could follow tomorrow. Invent a case that might uncover a mistake and give the correct result.')
  const writing=el('label','deskWriting',topic,note)
  const result=status(),tabs=el('div','bookModes'),body=el('div','deskPaper')
  const tip=el('p','bookTip',t('A correção automática confere as duas respostas. Peça a outra pessoa para testar seu texto. O arquivo fica no seu aparelho.','Automatic checks cover both cases. Ask someone to try your instructions. The downloaded file stays on your device.'))
  const save=(pass=state.passed??false)=>{
    state.source=JSON.stringify(data)
    report(pass)
  }
  const clearError=()=>{
    root.querySelectorAll('[aria-invalid]').forEach(node=>node.removeAttribute('aria-invalid'))
    root.querySelector('.deskIssue')?.remove()
  }
  const changed=()=>{
    clearError()
    result.className='response'
    result.replaceChildren()
    save(false)
  }
  note.oninput=()=>{data.note=note.value;save()}
  const rowText=i=>titles[i]+' · '+rows[i].join(', ')
  const receipt=el('div','deskOrders',...rows.map((_,i)=>el('p','',rowText(i))))
  const fields=[]
  function answer(i){
    const box=el('input','deskAnswer')
    box.maxLength=40
    box.autocomplete='off'
    box.value=data.work[i].answer
    box.oninput=()=>{data.work[i].answer=box.value;changed()}
    fields[i]=box
    return el('label','deskField',(audit?'':titles[i]+' · ')+prompt,box)
  }
  function draw(i){
    data.page=i
    Array.from(tabs.children).forEach((tab,j)=>tab.setAttribute('aria-pressed',String(i===j)))
    const records=el('div','deskScans')
    const count=el('p','bookTip')
    function update(){
      const totals=kinds.map(k=>names[k]+' '+data.work[i].marks.filter(m=>m===k).length)
      count.replaceChildren(...totals.map(text=>el('span','',text)))
      count.classList.add('deskTotals')
    }
    for(const [j,code] of rows[i].entries()){
      const picker=el('select','deskStamp')
      picker.add(new Option(t('Escolher','Choose'),''))
      for(const k of kinds)picker.add(new Option(names[k],k))
      picker.value=data.work[i].marks[j]
      const label=el('label','deskScan',el('span','',t('Leitura ','Scan ')+(j+1)),el('b','',String(code)),picker)
      label.dataset.mark=picker.value
      picker.onchange=()=>{
        data.work[i].marks[j]=picker.value
        label.dataset.mark=picker.value
        update()
        changed()
      }
      records.append(label)
    }
    update()
    body.replaceChildren(el('h4','',titles[i]),records,count,answer(i))
  }
  if(audit){
    titles.forEach((title,i)=>tabs.append(button(title,()=>{clearError();draw(i);save()})))
    root.append(tabs,body,writing)
    draw(data.page)
  }else{
    root.append(receipt,writing,answer(0),answer(1))
  }
  const format=el('p','bookTip',t('Se houver mais de um código, separe-os por vírgula.','Separate multiple codes with commas.'))
  if(audit)body.after(format)
  else root.append(format)
  function verify(){
    clearError()
    for(const [i,row] of rows.entries()){
      const expected=reconcile(b.roster,row)
      const mark=audit?data.work[i].marks.findIndex((m,j)=>m!==expected.kinds[j]):-1
      const values=parseCodes(data.work[i].answer)
      const pass=values&&(audit?values.length===expected.missing.length&&expected.missing.every(n=>values.includes(n)):
        values.join()===expected.accepted.slice(0,2).join())
      if(mark>=0||!pass){
        if(audit)draw(i)
        const msg=mark>=0?t('Confira a leitura ','Check scan ')+(mark+1)+' ('+row[mark]+'). ':
          audit?t('Confira quais códigos ficaram faltando. ','Check for missing codes. '):t('Confira a ordem das vagas. ','Check the order of the two spots. ')
        feedback(result,false,titles[i]+' · '+msg+b.hint,t)
        const target=mark>=0?body.querySelectorAll('select')[mark]:fields[i]
        target.setAttribute('aria-invalid','true')
        if(mark>=0)target.closest('label').after(el('p','deskIssue',msg+b.hint))
        target.focus()
        save(false)
        return
      }
    }
    feedback(result,true,b.feedback,t)
    save(true)
  }
  const customTitle=t('Experimente seu próprio caso','Try your own case')
  const requestsLabel=t('Mensagens na ordem em que chegaram','Messages in arrival order')
  const predictionLabel=t('Quem você atenderia?','Who would you serve?')
  function customCase(){
    const panel=el('details','customCase',el('summary','',customTitle))
    const out=status()
    const form=el('form','bookInputs')
    function input(key,label){
      const field=el('input',key)
      field.value=data[key]
      field.maxLength=40
      field.autocomplete='off'
      field.oninput=()=>{
        data[key]=field.value
        out.className='response'
        out.replaceChildren()
        save()
      }
      form.append(el('label','',label,field))
    }
    input('requests',requestsLabel)
    input('prediction',predictionLabel)
    const check=el('button','btn',t('Conferir meu caso','Check my case'))
    check.type='submit'
    form.append(el('div','bookWalk',check),out)
    form.onsubmit=e=>{
      e.preventDefault()
      const queue=parseCodes(data.requests)
      const predicted=data.prediction.trim()==='0'?[]:parseCodes(data.prediction,2)
      if(!queue||!predicted||!data.prediction.trim()){
        feedback(out,false,t('Confira os códigos. Se ninguém receber uma vaga, escreva 0 na resposta.','Check the codes. Enter 0 as your answer if nobody gets a spot.'),t)
        return
      }
      const winners=reconcile(b.roster,queue).accepted.slice(0,2)
      const correct=winners.join()===predicted.join()
      const message=winners.length===2?t('As duas vagas estão ocupadas.','Both spots are taken.'):
        winners.length?t('Uma vaga ficou livre.','One spot is open.'):t('As duas vagas ficaram livres.','Both spots are open.')
      const first=winners[0]!==predicted[0]
      feedback(out,correct,correct?message:t(first?'Confira a primeira vaga. ':'Confira a segunda vaga. ',first?'Check the first spot. ':'Check the second spot. ')+
        t('Quem poderia ser atendido nesse momento?','Who qualifies at that point?'),t)
    }
    panel.append(el('p','bookTip',t('Mantenha as mesmas autorizações. Invente até oito mensagens com códigos de 10 a 99 separados por vírgulas. Deixe o primeiro campo vazio se ninguém escreveu. Na resposta, use 0 se ninguém receber uma vaga. Esta prática é opcional.','Keep the same approved riders. Make up to eight messages using codes from 10 to 99, separated by commas. Leave the first field blank if no one wrote in. Enter 0 if no one gets a spot. This practice is optional.')),form)
    return panel
  }
  function download(){
    const text=[task,roster]
    rows.forEach((row,i)=>{
      const w=data.work[i]
      text.push('',rowText(i))
      if(audit)row.forEach((n,j)=>text.push((j+1)+'. '+n+' · '+(names[w.marks[j]]??'—')))
      text.push(prompt,w.answer||'—')
    })
    text.push('',topic,data.note||'—')
    if(!audit&&(data.requests||data.prediction))text.push('',customTitle,requestsLabel,data.requests||'—',predictionLabel,data.prediction||'—')
    const file=el('a')
    file.download=audit?t('devolucoes.txt','returns.txt'):t('oficina.txt','workshop.txt')
    const url=URL.createObjectURL(new Blob([text.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}))
    file.href=url
    file.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  root.append(el('div','bookWalk',button(t('Conferir os dois casos','Check both cases'),verify,'btn deskCheck'),
    button(t('Baixar meu trabalho','Download my work'),download,'deskDownload')),result,tip)
  if(!audit)root.append(customCase())
  return root
}
