const Teacher=(()=>{
 function guide(){
  return `<details class="material teaching"><summary>${t('Para quem vai conduzir uma turma','Teaching a class')}</summary>
  <div class="worksheet">
  <h2>${t('A soma está certa. Você publicaria?','The total matches. Would you publish?')}</h2>
  <p>${t('Oficina de 50 minutos · edição de 28/12/2026. A dupla precisa descobrir uma divergência e defender uma decisão. Antes da aula, abra a atividade e confira se o SQL carrega. Para a prática com APIs, marque a cópia local antes de executar.','50-minute workshop · December 28, 2026 edition. Pairs find a discrepancy and defend a decision. Before class, open the activity and check that SQL loads. For API exercises, select the local snapshot before running.')}</p>
  <ol>
   <li>${t('5 min · Peça uma previsão individual antes de mostrar qualquer consulta.','5 min · Ask for an individual prediction before showing a query.')}</li>
   <li>${t('15 min · Trabalhem em duplas. Uma pessoa escreve a consulta e a outra tenta encontrar um contraexemplo.','15 min · Work in pairs. One person writes a query and the other looks for a counterexample.')} ${relatedUnit('03.04')}</li>
   <li>${t('15 min · Troquem os papéis e comparem as fontes por chave.','15 min · Switch roles and compare the sources by key.')} ${relatedUnit('08.03')}</li>
   <li>${t('10 min · Cada dupla entrega a decisão com uma evidência e uma condição para reabrir a publicação.','10 min · Each pair submits a decision, evidence and a condition for resuming publication.')}</li>
   <li>${t('5 min · Troque os valores e peça uma explicação individual. Repita com outra amostra três dias depois.','5 min · Change the values and ask for an individual explanation. Repeat with a fresh sample three days later.')}</li>
  </ol>
  <h3>${t('Ficha individual','Individual worksheet')}</h3>
  <pre>order   bank   report
A       75     70
B       25     30</pre>
  ${[t('Qual é a chave e o que cada linha representa?','What is the key and what does each row represent?'),t('Quais diferenças você encontrou?','Which differences did you find?'),t('Quem deve agir e em que condição você liberaria o relatório?','Who should act, and when would you release the report?')].map(q=>'<p class="writeLine">'+q+'</p>').join('')}
  </div>
  <button type="button" data-print>${t('Imprimir ficha sem o gabarito','Print worksheet without answers')}</button>
  <details><summary>${t('Critérios e respostas comentadas','Rubric and sample responses')}</summary>
  <p><b>${t('Parcial','Partial')}</b> · ${t('“As duas somas dão 100. Eu aguardaria.” A conta está certa. Ainda faltam a chave, a evidência e a condição de liberação.','“Both totals are 100. I would wait.” The arithmetic is correct. The key, supporting evidence and release condition are missing.')}</p>
  <p><b>${t('Demonstrado','Demonstrated')}</b> · ${t('“Cada linha é um pedido. A está 5 abaixo e B está 5 acima do banco. Suspendo a publicação, envio as duas chaves ao responsável pela carga e só libero depois de refazer a conferência sem divergências.”','“Each row is an order. A is 5 below the bank and B is 5 above. I hold publication, send both keys to the ingestion owner and release only after a clean reconciliation.”')}</p>
  <p>${t('Avalie o cálculo, a tentativa de provocar uma falha, a reprodução e a justificativa separadamente. Peça o comando e uma segunda execução antes de marcar reprodução. Uma frase bem escrita sozinha não comprova os quatro itens.','Score the calculation, failure test, reproduction and reasoning separately. Ask for the command and a second run before crediting reproduction. A polished sentence alone cannot demonstrate all four.')}</p></details>
  <h3>${t('Como variar a avaliação','How to vary the assessment')}</h3>
  <p>${t('Cada projeto tem 12 amostras curtas. Peça à dupla que registre o projeto e o número da amostra. Primeiro, comparem decisões com o mesmo resultado numérico. Depois, troquem de papel e expliquem qual evidência mudou a decisão.','Each project has 12 short samples. Ask pairs to record the project and sample number. First, compare decisions with the same numerical result. Then switch roles and explain which evidence changed the decision.')}</p>
  <ul>
   <li>${relatedUnit('P06')} · ${t('Nas amostras 3 e 4 o saldo é zero. Em qual delas a equipe precisa falar com a origem?','Samples 3 and 4 both yield zero. Which one calls for a source investigation?')}</li>
   <li>${relatedUnit('P09')} · ${t('Nas amostras 2 e 3 os valores conferem. O parceiro pode receber as mesmas lojas?','Amounts reconcile in samples 2 and 3. Can the partner see the same stores?')}</li>
  </ul>
  <p>${t('Para a segunda rodada, abra Bibliotecas no fim de cada projeto abaixo. Use o mesmo CSV para contar empréstimos, reconstruir o estado atual, proteger os leitores e decidir se o painel pode sair. Peça uma consulta ou planilha reproduzível junto com a justificativa.','For a second round, open Libraries at the end of each project below. Use the same CSV to count loans, rebuild current state, protect readers and decide whether to release the dashboard. Ask for a reproducible query or spreadsheet with the explanation.')}</p>
  <p>${['P03','P06','P09','P12'].map(relatedUnit).join(' · ')}</p>
  </details>`
 }
 function print(){
  const copy=document.querySelector('.worksheet').cloneNode(true)
  copy.className='printOnly'
  document.body.append(copy)
  window.addEventListener('afterprint',()=>copy.remove(),{once:true})
  window.print()
 }
 return {guide,print}
})()
