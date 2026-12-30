import {decode,totals} from './framework/progress.mjs'
import {lab,session,encode} from './continuity.mjs'
let en=location.hash==='#en',clock=0
const t=(pt,english)=>en?english:pt
const services=lab()
const config={project:'demo-opendataacademy',version:1,until:86400000,progress:'pilot',enrollment:'pilot'}
const devices=[0,1].map(()=>({client:session({edition:Edition,services,config,now:()=>clock}),uid:'',enrolled:undefined}))
const main=document.querySelector('main')
const messages={
 'lost-response':['Sem confirmação. Consulte novamente antes de repetir.','No confirmation. Check the record before retrying.'],
 'lost-enrollment':['Matrícula a confirmar. Consulte o vínculo.','Enrollment unconfirmed. Look up the record.'],
 'progress':['Envio pausado. Seu avanço continua neste aparelho.','Sync paused. Progress stays on this device.'],
 'sql':['Matrícula indisponível. Você pode continuar estudando.','Enrollment unavailable. You can keep studying.'],
 'budget':['Aguarde 15 minutos ou o fim da janela de 24 horas.','Wait 15 minutes or until the 24-hour window ends.'],
 'reset':['Resumo removido ou reiniciado. Confira a conta antes de tentar de novo.','Summary cleared or reset. Check the account before retrying.'],
 'deleted':['Conta excluída. Saia desta sessão.','Account deleted. Sign out of this session.'],
 'deleting':['Exclusão pendente. Retome a exclusão.','Deletion pending. Resume deletion.']
}
function draw(){
 document.documentElement.lang=en?'en-US':'pt-BR'
 document.querySelector('#switch').textContent=t('English','Português')
 document.title=t('Open Data · Simulação local','Open Data · Local simulation')
 const device=(d,i)=>`<article data-device="${i}"><h2>${i?t('Celular','Phone'):t('Computador','Computer')}</h2>
 <label>${t('Conta fictícia','Test account')} <select><option value="">${t('Sem sessão','Signed out')}</option>
 ${['A','B'].map(x=>`<option value="student-${x}" ${d.uid==='student-'+x?'selected':''}>${x}</option>`).join('')}</select></label>
 <div class="actions"></div><output></output></article>`
 main.innerHTML=`<a href="index.html#/${t('pt','en')}/learning">← ${t('Meu aprendizado','My learning')}</a>
 <h1>${t('Uma conta, dois aparelhos','One account, two devices')}</h1>
 <p>${t('Simulação local. Nada sai desta aba. Recarregar apaga os dados fictícios.','Local simulation. Nothing leaves this tab. Reload to clear the test data.')}</p>
 <p>${t('Entre como A nos dois aparelhos. Conclua a primeira aula no computador e pratique a segunda no celular. Sincronize os dois, avance o relógio e sincronize o computador novamente. Os dois devem mostrar 3200000.','Choose A on both devices. Finish the first lesson on the computer and try the second on the phone. Sync both devices, advance the clock, then sync the computer again. Both should show 3200000.')}</p>
 <div class="controls">${[['sql','Pausar matrículas','Pause enrollment'],['progress','Pausar progresso','Pause progress'],['lost-enrollment','Perder resposta da matrícula','Lose enrollment reply'],['lost-response','Perder resposta do progresso','Lose sync reply']].map(([k,pt,eng])=>`<label><input type="checkbox" data-fault="${k}" ${services.faults[k]?'checked':''}> ${t(pt,eng)}</label>`).join('')}</div>
 <div class="devices">${devices.map(device).join('')}</div>
 <div id="snapshot"></div>
 <div class="controls"><button data-tick="15">+15 min</button><button data-tick="1440">+24 h</button><span id="stats"></span></div>
 <p>${t('Os sete dígitos representam seis aulas e um projeto. 0 indica que você ainda não começou, 1 é início, 2 é tentativa e 3 é conclusão declarada. As matrículas são independentes.','The seven digits represent six lessons and one project. 0 is untouched, 1 is started, 2 is attempted, and 3 is self-reported completion. Enrollment is independent.')}</p>`
 devices.forEach((d,i)=>update(i))
}
function update(i,message=''){
 document.querySelector('#snapshot').replaceChildren()
 const {client,uid,enrolled}=devices[i],article=main.querySelectorAll('article')[i]
 const state=uid?client.snapshot():null
 const actions=[['view',t('Ver meu aprendizado','View my learning')],['mark',i?t('Praticar 01.02','Try 01.02'):t('Concluir 01.01','Finish 01.01')],['sync',t('Sincronizar e combinar','Sync and merge')],['enroll',t('Matricular','Enroll')],['read',t('Consultar matrícula','Check enrollment')],['erase',t('Excluir conta de teste','Delete test account')]]
 article.querySelector('.actions').innerHTML=state?`<p>${t('Progresso','Progress')} <code>${encode(Edition,state.units).a01}</code> ${state.dirty?t('· pendente','· pending'):''}</p><p>${t('Matrícula','Enrollment')} · ${enrolled===undefined?t('a confirmar','unconfirmed'):enrolled?t('confirmada','confirmed'):t('sem matrícula','not enrolled')}</p>
 <div class="controls">${actions.map(([key,title])=>`<button data-action="${key}">${title}</button>`).join('')}</div>`:''
 article.querySelector('output').textContent=message||(uid?t('Sessão local ativa.','Local session active.'):t('Escolha uma conta para começar.','Choose an account to start.'))
 const n=services.counts
 document.querySelector('#stats').textContent=clock/60000+' min · '+n.reads+t(' leituras · ',' reads · ')+n.writes+t(' gravações · ',' writes · ')+n.sql+t(' consultas SQL',' SQL lookups')
}
main.onchange=e=>{
 const el=e.target
 if(el.dataset.fault){services.faults[el.dataset.fault]=el.checked;return}
 if(el.tagName!=='SELECT')return
 const i=Number(el.closest('article').dataset.device),d=devices[i]
 d.uid=el.value;d.client.login(d.uid);d.enrolled=undefined;update(i)
}
main.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.tick){clock+=Number(b.dataset.tick)*60000;config.until=clock+86400000;draw();return}
 const i=Number(b.closest('article').dataset.device),d=devices[i],action=b.dataset.action
 let msg
 try{
  if(action==='view'){
   const section=document.querySelector('#snapshot')
   const {units}=d.client.snapshot()
   const index=await (await fetch('content/'+t('pt','en')+'/data-engineering/'+Edition.version+'/index.json')).json()
   const study=decode(index,{format:'open-data-study',study:{units,last:null,version:Edition.version}})
   const counts=totals(index,study)
   section.replaceChildren()
   for(const [key,label] of Object.entries({lessons:t('Aulas','Lessons'),projects:t('Projetos','Projects'),optional:t('Opcionais','Optional')})){
    const item=document.createElement('p')
    item.textContent=label+' · '+counts[key].join(' / ')
    section.append(item)
   }
   for(const {id,title} of index.units.filter(u=>units[u.id])){
    const a=document.createElement('a')
    a.textContent=id+' · '+title+' · '+[null,t('Iniciada','Started'),t('Em prática','Practiced'),t('Concluída','Completed')][units[id]]
    a.href='index.html#/'+t('pt','en')+'/data-engineering/'+Edition.version+'/'+id
    section.append(a,document.createElement('br'))
   }
   section.tabIndex=-1
   section.focus()
   section.scrollIntoView({block:'start'})
   return
  }
  if(action==='mark'){d.client.mark(i?'01.02':'01.01',i?2:3);msg=t('Salvo neste aparelho.','Saved on this device.')}
  if(action==='sync'){await d.client.sync({manual:true,create:true});msg=t('Resumo sincronizado.','Summary synced.')}
  if(action==='enroll'||action==='read'){d.enrolled=undefined;d.enrolled=await d.client.enrollment(action);msg=t('Consulta concluída.','Lookup complete.')}
  if(action==='erase'){
   if(!confirm(t('Apagar esta conta fictícia e seus dados?','Delete this test account and its data?')))return
   await d.client.erase(true);d.uid='';draw();return
  }
 }catch(err){msg=t(...(messages[err.message]||[err.message,err.message]))}
 update(i,msg)
 main.querySelectorAll('article')[i].querySelector(`[data-action="${action}"]`)?.focus()
}
document.querySelector('#switch').onclick=()=>{en=!en;location.hash=en?'en':'pt';draw()}
draw()
