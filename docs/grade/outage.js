// The clock and both services here are fictional. No network requests.
const Outage=(()=>{
 function mount(){
  const article=main.querySelector('article')
  if(!article||article.querySelector('.outage'))return
  const lab=document.createElement('details')
  lab.className='outage'
  lab.innerHTML=`<summary>${t('Caso extra · Minha matrícula sumiu ou o serviço parou?','Extra case · Did my enrollment disappear or is the service down?')}</summary>
   <p>${t('Você cuida deste portal. Ana troca de aparelho e vê uma lista de ontem, sem o curso. Veja o que cada serviço sabe antes de responder.','You run this portal. Ana switches devices and sees yesterday’s list without her course. Check what each service knows before replying.')}</p>
   <ol><li>${t('09h00 · Ana pediu a matrícula. A resposta se perdeu.','9:00 AM · Ana requested enrollment. The response was lost.')}</li>
   <li>${t('09h05 · O Firestore confirmou a etapa 07.03.','9:05 AM · Firestore confirmed step 07.03.')}</li>
   <li>${t('09h10 · A consulta ao PostgreSQL falhou.','9:10 AM · The PostgreSQL query failed.')}</li></ol>
   <label>${t('Aparelhos por pessoa','Devices per person')} <select><option>1</option><option>2</option></select></label>
   <p>${t('2.000 pessoas usam quatro gravações por aparelho ao dia. O limite é de 20.000. Que porcentagem usamos?','2,000 people use four writes per device per day. The limit is 20,000. What percentage do we use?')}</p>
   <label>${t('Uso diário','Daily usage')} <input type="number" min="0" max="100"> %</label>
   <fieldset><legend>${t('O que Ana deve ver?','What should Ana see?')}</legend>
   ${[t('Matrícula cancelada','Enrollment canceled'),t('Matrícula a confirmar. Etapa 07.03 salva.','Enrollment unconfirmed. Step 07.03 saved.'),t('Curso concluído','Course completed')].map((v,i)=>`<label><input type="radio" name="outage" value="${i}"> ${v}</label>`).join('')}</fieldset>
   <button data-check-outage>${t('Conferir e recuperar o serviço','Check and restore service')}</button>
   <div hidden><p>${t('09h20 · O serviço voltou. Qual é sua primeira ação?','9:20 AM · The service is back. What do you do first?')}</p>
   <button data-repeat>${t('Inscrever de novo','Enroll again')}</button><button data-read>${t('Consultar a matrícula pela chave','Look up the enrollment by key')}</button></div>
   <p role="status"></p></details>`
  article.append(lab)
  const message=lab.querySelector('[role=status]'),second=lab.querySelector('div'),devices=lab.querySelector('select')
  lab.oninput=()=>{second.hidden=true;message.textContent=''}
  lab.onclick=e=>{
   if(e.target.hasAttribute('data-check-outage')){
    if(lab.querySelector('[type=number]').valueAsNumber!==40*Number(devices.value)){
     message.textContent=t('Multiplique pessoas por aparelhos e por quatro. Divida pelo limite e multiplique por 100.','Multiply people by devices and by four. Divide by the limit and multiply by 100.');return
    }
    if(lab.querySelector(':checked[type=radio]')?.value!=='1'){
     message.textContent=t('O serviço de matrícula não respondeu. Qual informação foi realmente confirmada?','The enrollment service did not respond. Which fact was confirmed?');return
    }
    second.hidden=false
    message.textContent=devices.value==='2'?t('80% da cota. Restrinja os envios automáticos.','80% used. Restrict automatic sync.'):t('40% da cota. O progresso está confirmado.','40% used. Progress is confirmed.')
   }
   if(e.target.hasAttribute('data-repeat'))message.textContent=t('A primeira gravação pode ter funcionado. Confira antes de repetir.','The original write may have succeeded. Check before retrying.')
   if(e.target.hasAttribute('data-read'))message.textContent=t('Uma matrícula encontrada para Ana, nesse percurso e edição. A resposta se perdeu depois da gravação. Atualize a lista antiga. Mesmo se Ana apagar o progresso, a matrícula continua válida.','One enrollment found for Ana on this path and edition. The reply was lost after the write. Refresh the old list. Even if Ana deletes her progress, her enrollment remains valid.')
  }
 }
 return {mount}
})()
