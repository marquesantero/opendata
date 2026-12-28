const $=id=>document.getElementById(id)
const {fields,profiles,keys,states,validate,report}=Records
let record,phase,clock,state,mark,elapsed
const t=(pt,en)=>record.language==='pt'?pt:en
const steps=['Primeira atividade','Outro caso no mesmo dia','Retorno']
const scripts={
 python:{
  route:'02.01',title:'Python',
  prompt:['Na primeira aula de Python, confira o total das compras. A mochila passou de R$ 80 para R$ 95. Quanto fica o total agora? Mostre como chegou ao valor.',
   'In the first Python lesson, check the total for the purchases. The backpack went from $80 to $95. What is the new total? Show how you got it.'],
  key:['Caixa · R$ 200 → R$ 215 ou $200 → $215. Mudar backpack e executar. O aquecimento com price é outra atividade.','Dois sanduíches a 16 e uma bebida a 7 dão 39. Antes, 31.','Dois aluguéis a 23 mais uma taxa de 6 dão 52. Antes, 42.'],
  question:'Peça uma segunda execução mudando só o preço unitário. Observe se o programa recalcula o total.'
 },
 sql:{
  route:'03.01',title:'SQL',
  prompt:['Encontre a primeira prática de SQL. No desafio da tabela counter, mostre o código e o valor das vendas válidas, da mais cara para a mais barata.',
   'Find the first SQL practice activity. In the counter challenge, show each valid sale’s ID and amount, highest price first.'],
  key:['Aquecimento → Testar o que já sei. Pares (3, 40) e (1, 15). O 2 foi cancelado.','Pares (13, 45), (11, 25), (14, 15). Excluir 12.','Pares (43, 60), (42, 20). Excluir 41 e 44.'],
  question:'Confira o filtro canceled = 0 e a ordem decrescente de amount. Peça uma execução sem o filtro e outra com ele.'
 },
 replay:{
  route:'P07',title:'Replay',
  prompt:['No projeto de orquestração, procure o relatório da Giro. O Financeiro caiu após gravar e recebeu uma mensagem de novo. Qual saldo deve ser publicado? Como você verificaria se houve cobrança em dobro?',
   'Find the Giro report in the orchestration project. Finance crashed after saving a payment and received a message again. What balance should be published? How would you check for a double charge?'],
  key:['P07 · Giro · relatório de exemplo, segundo cenário. Saldo 24. A entrega 2 do evento 1 é repetida. A chave, a versão e o conteúdo coincidem.','Saldo 22. X permanece 12 e Y passa de 8 para 10. Liberar. A repetição integral mantém 22.','Saldo aceito 24. A na versão 2 vale 18 e depois 19. Conservar 18 e suspender o repasse. Repetir o lote não resolve a divergência.'],
  question:'Peça a sequência dos saldos e a regra de decisão. Um número correto sozinho não demonstra que a pessoa detectou o conflito.'
 }
}
$('revision').textContent=pilot.edition+' · '+pilot.revision.slice(0,10)
for(const [key,name] of Object.entries(profiles))$('profile').add(new Option(name,key))
function notice(msg=''){
 $('notice').textContent=msg
 if(msg)$('notice').scrollIntoView({block:'center'})
}
function screen(id){
 notice()
 $('welcome').hidden=id!=='welcome'
 $('session').hidden=id==='welcome'
 for(const k of ['consent','activity','done'])$(k).hidden=k!==id
 const heading=document.querySelector('#'+id+' h1')
 heading.tabIndex=-1
 heading.focus()
}
function download(file,contents,type){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([contents],{type}))
 link.download=file
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
async function read(file){
 if(!file||file.size>12000)throw Error('Escolha uma ficha JSON gerada neste piloto.')
 let r
 try{r=JSON.parse(await file.text())}catch{throw Error('Não consegui ler a ficha JSON.')}
 return validate(r,pilot)
}
function prepare(r){
 record=r
 phase=r.stages.length
 const practice=r.mode==='practice'
 $('context').textContent=(practice?'ENSAIO · ':'Observação · ')+scripts[r.profile].title+' · '+r.language.toUpperCase()+' · '+r.token.slice(0,8)
 $('accept').checked=false
 $('confirmation').textContent=practice?'Vou usar apenas dados fictícios.':'A pessoa concordou verbalmente em participar deste encontro.'
 $('delayRow').hidden=!phase
 $('delay').value=''
 $('invitation').textContent=t(
  'Estamos avaliando as aulas. Você pode pensar em voz alta, pedir uma pausa ou parar e solicitar a exclusão da ficha. Vamos anotar ações por categoria, tempos, tentativas e ajuda, sem nome ou gravação. Usaremos um código aleatório para ligar os dois encontros. A ficha ficará neste computador por até 30 dias após o primeiro encontro. Só a equipe do piloto terá acesso. Podemos começar?',
  'We’re testing the lessons. You can think aloud, take a break, or stop and ask us to delete your record. We’ll note categories of actions, time, attempts and help, without names or recordings. A random code links the two sessions. Only the pilot team will have access to the file on this computer for up to 30 days after the first session. May we begin?')
 screen('consent')
}
$('begin').onclick=()=>prepare({format:'od-pilot-1',edition:pilot.edition,revision:pilot.revision,
 token:Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join(''),
 profile:$('profile').value,language:$('language').value,mode:$('mode').value,consent:false,delay:'pending',stages:[]})
$('resume').onclick=()=>$('load').click()
$('load').onchange=async e=>{
 try{
  const r=await read(e.target.files[0])
  if(r.stages.length!==2)throw Error('Esta ficha já tem retorno.')
  prepare(r)
 }catch(error){notice(error.message)}
 finally{e.target.value=''}
}
$('report').onclick=async()=>{
 try{
  const files=Array.from($('files').files)
  if(files.length>100)throw Error('Escolha até 100 fichas.')
  const list=await Promise.all(files.map(read))
  const text=report(list,pilot)
  download('resumo-'+list[0].mode+'.md',text,'text/markdown')
  notice()
 }catch(error){notice(error.message)}
 finally{$('files').value=''}
}
$('discard').onclick=()=>{
 if(!confirm('Descartar tudo que está nesta janela? Apague também qualquer arquivo já baixado se a pessoa desistiu.'))return
 record=null
 location.reload()
}
$('start').onclick=()=>{
 if(!$('accept').checked)return notice('Confirme o consentimento ou descarte a ficha.')
 if(phase===2&&!$('delay').value)return notice('Indique o intervalo até o retorno.')
 record.consent=true
 if(phase===2)record.delay=$('delay').value
 activity()
}
function activity(){
 const {profile,language}=record,script=scripts[profile]
 $('heading').textContent=steps[phase]+' · '+script.title
 $('setup').textContent=[
  'Comece na página inicial. Leia o pedido sem apontar botões. Inicie o cronômetro ao terminar de ler.',
  'Abra o novo caso em outra janela. Feche a anterior. Inicie a contagem quando a pessoa puder ler o enunciado.',
  'Antes de abrir o caso, peça que a pessoa reencontre a aula pelo assunto. Registre essa etapa à parte. Depois abra a atividade e inicie a contagem.'
 ][phase]
 $('prompt').textContent=phase===0?t(...script.prompt):phase===1?
 t('Agora tente resolver este outro caso. Como você sabe que a resposta está certa?','Try this new case. How do you know the answer is right?'):
 t('Onde você procuraria a atividade do encontro anterior? Depois, vamos resolver um caso novo.','Where would you look for the activity from our last session? Then we’ll try a new case.')
 $('student').href=pilot.portal+(phase?'task.html#'+language+'/'+profile+'/'+'ABC'[phase]:'#/'+language+'/home')
 $('key').open=false
 $('answer').textContent=script.route+' · '+script.key[phase]
 $('follow').textContent=script.question
 $('observations').hidden=true
 $('attempts').value=0
 $('fields').replaceChildren()
 $('timing').textContent='Inclua a tentativa correta na contagem. Marque a espera apenas se o computador impedir a pessoa de avançar.'
 state=null
 elapsed={work:0,wait:0}
 transition('idle')
 screen('activity')
}
function transition(next){
 const now=performance.now()
 if(clock==='work'||clock==='wait')elapsed[clock]+=now-mark
 mark=now
 clock=next
 const idle=next==='idle',done=next==='done'
 $('play').textContent=idle?'Iniciar':'Retomar trabalho'
 $('play').disabled=next==='work'||done
 $('waiting').disabled=next!=='work'
 $('pause').disabled=idle||done||next==='pause'
 for(const id of ['correct','ended','technical'])$(id).disabled=idle||done
 $('skip').disabled=!idle
 $('attempts').disabled=state==='skipped'
 if(!idle&&!done)$('timing').textContent={work:'Tempo de trabalho em curso.',wait:'Contando a espera técnica.',pause:'Em pausa. Nenhum dos tempos avança.'}[next]
 tick()
}
function tick(){
 if(!elapsed)return
 for(const id of ['work','wait']){
  const sec=Math.floor((elapsed[id]+(clock===id?performance.now()-mark:0))/1000)
  $(id).textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
 }
}
setInterval(tick,500)
$('play').onclick=()=>transition('work')
$('waiting').onclick=()=>transition('wait')
$('pause').onclick=()=>transition('pause')
function finish(value){
 notice()
 state=value
 transition('done')
 $('timing').textContent=states[state]+' · cronômetro encerrado. Confira as tentativas antes de continuar.'
 if(value==='correct'&&$('attempts').valueAsNumber===0)$('attempts').value=1
 $('after').textContent=phase===0?
  t('Encontre um módulo da biblioteca ligado à aula '+(record.profile==='replay'?'05.05':scripts[record.profile].route)+', volte à aula e abra o link em uma janela privada.',
    'Find a library module related to lesson '+(record.profile==='replay'?'05.05':scripts[record.profile].route)+', return to the lesson and open its link in a private window.'):
  'Registre apenas o que você observou. Separe a explicação do resultado numérico.'
 for(const key of keys(record.profile,phase)){
  const [name,options]=fields[key],label=document.createElement('label'),select=document.createElement('select')
  label.textContent=name
  select.id='field-'+key
  if(key==='help'&&['correct','ended'].includes(state))select.add(new Option('Informe a ajuda recebida',''))
  for(const [id,text] of Object.entries(options))select.add(new Option(text,id))
  if(Object.hasOwn(options,'na'))select.value='na'
  if(key==='result'&&state==='correct')select.value='shown'
  if(key==='result'&&state==='ended')select.value='absent'
  if(key==='result'&&state!=='ended')select.disabled=true
  label.append(select)
  $('fields').append(label)
 }
 $('observations').hidden=false
 $('save').textContent=phase===0?'Preparar outro caso →':'Conferir ficha →'
 if(value==='skipped')save()
 else {$('attempts').focus();$('attempts').select()}
}
for(const id of ['correct','ended','technical'])$(id).onclick=()=>finish(id)
$('skip').onclick=()=>{$('attempts').value=0;finish('skipped')}
function save(){
 const attempts=$('attempts').valueAsNumber
 if(!Number.isInteger(attempts)||attempts<0||attempts>999||(!attempts&&state==='correct')){
  notice('Confira o número de tentativas. Inclua a tentativa correta.')
  $('attempts').focus()
  return
 }
 const item={step:'ABC'[phase],state,work:Math.floor(elapsed.work/1000),wait:Math.floor(elapsed.wait/1000),attempts}
 for(const key of keys(record.profile,phase))item[key]=$('field-'+key).value
 if(!item.help){
  notice('Indique se a pessoa recebeu ajuda antes de encerrar a tentativa.')
  $('field-help').focus()
  return
 }
 if(state==='ended'&&item.result==='shown')return notice('Use parcial ou ausente para uma tentativa sem acerto.')
 const candidate={...record,stages:[...record.stages,item]}
 if(phase===0){record=candidate;phase=1;activity();return}
 try{record=validate(candidate,pilot)}catch(error){notice(error.message);return}
 $('next').textContent=(phase===1?'Combine o retorno para daqui a três dias. Use o mesmo commit e reabra a ficha. ':'O retorno já faz parte desta ficha. ')+
  'Código '+record.token.slice(0,8)+' · '+record.stages.map(s=>s.step+' — '+states[s.state]).join(' · ')
 screen('done')
}
$('save').onclick=save
$('download').onclick=()=>download('piloto-'+record.mode+'-'+record.token.slice(0,8)+'-'+(phase===1?'AB':'ABC')+'.json',JSON.stringify(record),'application/json')
