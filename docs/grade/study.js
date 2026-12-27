// Navigation always points to existing curriculum IDs. Keep answers out of headings.
const Study=(()=>{
 const short={
  start:['01.01','03.04','04.01'], files:['01.02','02.05','03.01'],
  events:['05.04','05.05','06.06'],systems:['06.02','06.04','10.03'],
  reliability:['07.03','08.03','08.06'],architecture:['09.02','10.06','11.01']
 }
 const modules={
  sql:'03.01 03.02 03.05 03.04 05.06 03.03 08.02 04.03 05.01 07.04 05.04 06.03 09.02 07.02 09.01 P03',
  model:'04.01 04.01 04.02 04.03 04.05 08.03 04.06 12.02 P04',
  ingest:'02.01 11.03 09.02 05.01 05.02 05.05 05.06 05.05 05.04 08.03 07.02 07.01 07.03 07.06 06.05 06.06 05.03 08.06 09.03 07.06 P05',
  quality:'08.01 08.01 08.02 05.05 08.04 08.03 08.06 08.05 02.06 08.01 08.04 08.03 08.06 09.04 P08'
 }
 const companion=(course,n)=>modules[course].split(' ')[Number(n)]
 const quick=k=>short[k]?'<p class="bridge">'+t('Na grade, pratique em','Practice in the curriculum')+' '+short[k].map(code=>'<a href="'+courseLink(code)+'">'+code+'</a>').join(' · ')+'</p>':''
 const questions=[
 ['Dois pedidos têm três itens. Quantas linhas há na tabela de itens?','Two orders contain three items. How many rows are in the items table?','2','3',1,'01.01','Cada linha representa um item.','Each row represents one item.'],
 ['O preço está em 80. Depois de price = price + 5, o que print(price) mostra?','The price starts at 80. After price = price + 5, what does print(price) show?','85','80',0,'02.01','O valor calculado substitui o anterior.','The calculated value replaces the previous one.'],
 ['Uma venda tem dois itens. Quantas vezes o valor da venda aparece depois do JOIN com esses itens?','A sale has two items. How often does its total appear after joining those items?','1','2',1,'03.04','Cada item leva uma cópia do total.','Each item carries a copy of the total.'],
 ['Uma venda de janeiro foi paga em fevereiro. Em que mês entra no caixa?','A January sale was paid in February. Which month gets the cash?','Janeiro|January','Fevereiro|February',1,'04.03','A data de pagamento determina a entrada no caixa.','Payment date determines the cash period.'],
 ['Um evento idêntico chegou de novo. Quantas alterações aplico ao todo?','The exact same event arrived twice. How many changes should I apply in total?','1','2',0,'05.05','A chave e a versão permitem reconhecer o reenvio.','The key and version identify a retry.'],
 ['Uma tarefa recebe 90% dos registros. O que investigar primeiro?','One task gets 90% of rows. What do you investigate first?','Distribuição das chaves|Key distribution','Preço da máquina|Machine price',0,'06.04','Uma chave muito frequente concentra trabalho.','A frequent key can concentrate work.'],
 ['O destino gravou o lote, mas a resposta se perdeu. Qual é o próximo passo?','The destination committed a batch but the response was lost. What comes next?','Repetir o INSERT|Repeat the INSERT','Verificar o lote no destino|Check the batch at the destination',1,'07.03','Repetir sem verificar pode duplicar a carga.','A blind retry may duplicate data.'],
 ['Duas cobranças mudaram em +10 e −10. O total detecta o erro?','Two charges changed by +10 and −10. Will the total reveal the error?','Não|No','Sim|Yes',0,'08.03','Compare por pedido para evitar compensações.','Compare each order to catch offsetting errors.'],
 ['Uma pessoa precisa da contagem por loja. Qual acesso você oferece primeiro?','Someone needs counts by store. Which access do you offer first?','Pedidos individuais|Individual orders','Visão agregada|Aggregate view',1,'09.02','Comece com o menor acesso que atende à finalidade.','Start with the least access that meets the purpose.'],
 ['O custo por hora caiu pela metade e a duração triplicou. Quanto custa agora?','Hourly cost halved and duration tripled. What does a run cost now?','1,5×|1.5×','0,5×|0.5×',0,'10.02','Multiplique tarifa por duração.','Multiply rate by duration.'],
 ['A equipe tolera perder até 5 minutos de dados. Qual objetivo define essa perda?','The team accepts losing up to 5 minutes of data. Which objective defines that loss?','RTO','RPO',1,'11.06','RTO mede o tempo de recuperação. RPO mede a perda aceitável.','RTO measures recovery time. RPO describes acceptable data loss.'],
 ['Outra equipe precisa reproduzir a entrega. O que enviar?','A different team needs to reproduce the delivery. What do you send?','Entradas, versões e testes|Inputs, versions and tests','Uma foto do painel|A dashboard screenshot',0,'12.04','A reprodução exige fontes e critérios verificáveis.','Reproduction needs sources and testable criteria.']
 ]
 const extension=new Set(['02.02','03.06','03.07','03.08','06.04','07.05','10.03','11.04'])
 const time=(n,p)=>p?(n===11?[240,480]:n<3?[60,120]:[120,240]):n<3?[20,40]:[35,60]
 function estimate(a,full){
  const mins=a.units.filter(u=>full||!extension.has(u.id)).reduce(([l,h],u)=>{
   const [x,y]=time(a.index,u.id.startsWith('P'));return [l+x,h+y]
  },[0,0])
  return mins.map(x=>(x/60).toLocaleString(lang?'en-US':'pt-BR',{maximumFractionDigits:1})).join('–')+' h'
 }
 function area(a){
  const n=a.index,q=questions[n],project=a.units.at(-1).id
  const options=q.slice(2,4).map((v,i)=>'<button data-ready="'+n+'" data-index="'+i+'">'+(v.split('|')[lang]||v)+'</button>').join('')
  return `<div class="studyGuide"><p>${t('Essencial','Core')} · ${estimate(a,false)}${estimate(a,true)===estimate(a,false)?'':' · '+t('Com extensões','With extensions')+' · '+estimate(a,true)}</p>
  <details><summary>${t('Já conhece o assunto? Faça uma tentativa','Familiar with this? Try a quick check')}</summary>
  <p>${q[lang]}</p><div class="odChoices">${options}</div><div role="status"></div></details>
  <a href="${courseLink(project)}">${t('Tentar o projeto','Try the project')} ${project} ↗</a></div>`
 }
 function intro(){
  return `<p>${t('Comece pelas aulas essenciais e pelo projeto de cada área. Se uma etapa pedir algo que você ainda não conhece, volte ao pré-requisito indicado. As seis trilhas curtas são atalhos para praticar. Os notebooks de Databricks são complementares.','Start with core lessons and each area’s project. If a step assumes something unfamiliar, return to its prerequisite. The six short paths are shortcuts for practice. Databricks notebooks are optional supplements.')}</p>
  <p>${t('Os tempos são estimativas para organizar o estudo, ainda sem medições com turmas. Incluem o projeto guiado. Reserve tempo adicional para revisões e laboratórios externos.','Times are planning estimates, not measured class times. They include the guided project. Allow extra time for reviews and external labs.')}</p>`
 }
 function unit(a,u){
  const label=u.id.startsWith('P')?t('Projeto','Project'):extension.has(u.id)?t('Extensão','Extension'):t('Essencial','Core')
  return '<div class="odUnit">'+relatedUnit(u.id)+'<small>'+label+' · '+time(a.index,u.id.startsWith('P')).join('–')+' min</small></div>'
 }
 function answer(b){
  const n=Number(b.dataset.ready),q=questions[n],ok=Number(b.dataset.index)===q[4]
  b.parentElement.nextElementSibling.innerHTML='<p>'+q[6+lang]+' '+(ok?t('Quer tentar sem o roteiro? ','Ready to try without guidance? ')+relatedUnit(outline[n].units.at(-1).id):t('Vale rever ','Review ')+relatedUnit(q[5]))+'</p>'
 }
 return {area,unit,intro,quick,companion,answer}
})()
