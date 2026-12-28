const Review=(()=>{
 const projects=['P03','P06','P09','P12']
 const storage='open-data.study.1.review-'
 const read=(key,initial='')=>{try{return sessionStorage.getItem(storage+key)??initial}catch{return initial}}
 const save=(key,value)=>{try{sessionStorage.setItem(storage+key,value);return true}catch{return false}}
 const interval=3*86400000
 function due(){
  const today=projects.filter(k=>Learning.book?.due(k)>0&&Learning.book?.due(k)<=Date.now())
  if(!today.length)return ''
  return '<p class="bridge">'+t('Hora de tentar outra amostra. ','Time to try a fresh sample. ')+today.map(relatedUnit).join(' · ')+'</p>'
 }
 function scenario(key,v){
  const a=[42,28,53,36][v],b=[19,11,27,14][v],diff=[4,6,8,3][v]
  const ids=[301,425,502,613][v],x=ids,y=x+1,z=x+2
  const money=n=>CaseFormat.money(n,lang)
  const sum=money(2*a)
  if(key==='P03')return {
   title:t('A loja abriu outro caixa','A new register opened'),
   story:t('Cada linha abaixo é um item. O valor do pedido aparece inteiro em cada linha. A última venda foi cancelada.','Each row is an item. Each line repeats the full order value. The last sale was canceled.'),
   data:`order  item  amount  canceled\n${x}    A     ${a}      0\n${x}    B     ${a}      0\n${y}    C     ${a}      0\n${z}    D     ${b}      1`,
   ask:t('Quanto a loja vendeu?','How much did the store sell?'),expected:2*a,
   prompt:t('Qual chave você usaria em Python ou SQL? Explique por que somar preços distintos falha.','Which key would you use in Python or SQL? Why would summing distinct prices fail?'),
   why:t(`Conte cada pedido válido uma vez. ${x} e ${y} têm o mesmo valor, mas são vendas diferentes. Juntos somam ${sum}.`,`Count each valid order once. ${x} and ${y} have the same value but represent separate sales. Together they total ${sum}.`),link:'03.04'
  }
  if(key==='P06')return {
   title:t('Uma correção chegou antes da venda','A correction arrived before the sale'),
   story:t('Os registros estão em ordem de chegada. A maior versão de cada pedido substitui o valor inteiro. DELETE retira a venda.','Rows are in arrival order. The highest version per order replaces its full value. DELETE removes a sale.'),
   data:`id   version  op      amount\n${x}  2        UPSERT  ${a}\n${y}  1        UPSERT  ${b}\n${x}  1        UPSERT  ${a+diff}\n${y}  2        DELETE  –\n${x}  2        UPSERT  ${a}\n${y}  1        UPSERT  ${b}`,
   ask:t('Qual saldo permanece ativo?','What amount is still active?'),expected:a,
   prompt:t('Qual estado mínimo você guardaria para que o replay de amanhã não mude a resposta?','What state would you retain so tomorrow’s replay leaves the answer unchanged?'),
   why:t(`Guarde a versão 2 de ambas as chaves, inclusive a exclusão de ${y}. Só ${x} contribui com ${money(a)}. Uma versão antiga não reabre a venda.`,`Retain version 2 of both keys, including the deletion of ${y}. Only ${x} contributes ${money(a)}. An old version cannot reopen a sale.`),link:'05.05'
  }
  if(key==='P09')return {
   title:t('A soma passou no teste','The total passed the check'),
   story:t('O extrato é a referência. A publicação exige igualdade por pedido. Uma equipe externa quer uma cópia com os nomes dos clientes para estimar o impacto.','The bank statement is authoritative. Publishing requires a match per order. An external team wants customer names to estimate the impact.'),
   data:`id   bank  report\n${x}  ${a}    ${a+diff}\n${y}  ${b}    ${b-diff}\n${z}  ${a}    ${a}`,
   ask:t('Qual é a soma das diferenças em valor absoluto?','What is the sum of the absolute differences?'),expected:diff*2,
   prompt:t('O que bloquear, o que reenviar e qual informação a equipe realmente precisa?','What would you block, what would you replay and what does the other team actually need?'),
   why:t(`As diferenças de +${diff} e −${diff} se anulam no total. Segure a publicação. Confira as duas chaves na origem, corrija e repita o teste. Para estimar o impacto, comece pela contagem e pelo desvio agregado, sem nomes.`,`The +${diff} and −${diff} cancel out. Hold publication. Check both keys at the source, fix and retest. Start with a count and aggregate discrepancy without names.`),link:'08.03'
  }
  return {
   title:t('O painel está verde. E o fechamento?','The dashboard is green. Can we close?'),
   story:t(`São 17h40. O prazo mudou para 17h50. O último lote contém divergências em duas chaves. A equipe precisa de três minutos para validar o resultado após o processamento. A tarifa é ${money(diff)} por worker por minuto, só durante o processamento.`,`It is 5:40 PM. The new deadline is 5:50 PM. Two keys disagree in the latest batch. Allow three minutes for validation after processing. Each worker costs ${money(diff)} per minute during processing only.`),
   data:`plan   workers   minutes\nA      2         8\nB      4         6\nC      8         4`,
   ask:t('Quanto custa a opção mais barata que cabe no prazo, se a correção já estiver disponível?','What does the cheapest feasible plan cost if the fix is ready now?'),expected:24*diff,
   prompt:t('Agora a correção só chegará às 17h44. O que o consumidor pode ver? A quem você avisa e quando volta a avaliar?','The fix will now arrive at 5:44 PM. What can consumers see? Who do you notify and when do you reassess?'),
   why:t(`A leva 11 minutos com a validação. B custa ${money(24*diff)} e leva 9. C leva 7 e custa mais. Com só 6 minutos, nenhuma serve. Preserve a última edição segura com a data visível, avise Finanças e Operações e renegocie o prazo antes de publicar.`,`A takes 11 minutes including validation. B costs ${money(24*diff)} and takes 9. C takes 7 and costs more. With just 6 minutes left, none fits. Keep the last safe edition with its timestamp, notify Finance and Operations and renegotiate the deadline before publishing.`),link:'12.05'
  }
 }
 function draw(box,key,v){
  const q=scenario(key,v),name=key+'-'+v+'-'+lang
  box.innerHTML=`<summary>${t('Depois do projeto','After the project')} · ${q.title}</summary>
   <p>${t('Amostra','Sample')} ${v+1}/4 · ${q.story}</p><pre>${q.data}</pre>
   <label>${q.ask} <input inputmode="numeric" type="number" step="1"></label>
   <label>${q.prompt}<textarea rows="3" maxlength="3000"></textarea></label>
   <div class="odChoices"><button data-verify>${t('Conferir meu raciocínio','Check my reasoning')}</button><button data-new>${t('Outra amostra','Another sample')}</button></div>
   <div role="status"></div>`
  const note=box.querySelector('textarea'),amount=box.querySelector('input'),out=box.querySelector('[role=status]')
  note.value=read(name)
  box.oninput=()=>{out.textContent='';save(name,note.value)}
  box.querySelector('[data-new]').onclick=()=>{save(key+'-sample',(v+1)%4);draw(box,key,(v+1)%4);box.querySelector('summary').focus()}
  box.querySelector('[data-verify]').onclick=()=>{
   if(!note.value.trim()||!amount.value){out.textContent=t('Registre o número e explique sua escolha antes de conferir.','Enter a number and explain your choice before checking.');return}
   if(amount.valueAsNumber!==q.expected){
    out.innerHTML='<p>'+t('O valor ainda não fecha. Refaça uma linha por vez. Se precisar, reveja ','The amount does not match yet. Check one row at a time. For a refresher, see ')+relatedUnit(q.link)+'</p>'
    return
   }
   save(key+'-sample',(v+1)%4)
   const saved=Learning.book?.schedule(key,Date.now()+interval)
   out.textContent=t('O valor confere. Compare sua justificativa com esta leitura. ','The number matches. Compare your reasoning with this interpretation. ')+q.why+' '+(saved?t('Em três dias, a grade vai sugerir uma nova tentativa.','In three days the curriculum will suggest a fresh attempt.'):t('Anote uma revisão para daqui a três dias.','Set a reminder to try again in three days.'))
  }
 }
 function mount(key){
  if(!projects.includes(key))return
  const box=document.createElement('details')
  box.className='odCase'
  main.querySelector('article').append(box)
  draw(box,key,Number(read(key+'-sample'))>>>0 & 3)
 }
 function agenda(){
  const items=projects.map(id=>[id,Learning.book?.due(id)]).filter(([,when])=>when>0&&when<8640000000000000).sort((a,b)=>a[1]-b[1])
  return items.map(([id,date])=>'<p>'+relatedUnit(id)+'<br>'+ (date<=Date.now()?t('Já pode tentar de novo','Ready for another try'):new Date(date).toLocaleDateString(lang?'en-US':'pt-BR',{dateStyle:'medium'}))+'</p>').join('')||'<p>'+t('Depois do desafio extra dos projetos P03, P06, P09 e P12, você verá aqui quando tentar outra amostra.','After the follow-up challenge in P03, P06, P09 or P12, check here to see when to try a new sample.')+'</p>'
 }
 return {mount,due,scenario,agenda}
})()
