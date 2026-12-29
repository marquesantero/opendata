// Small exercises use the same isolated workers as the full lessons.
const Basics=(()=>{
 function steps(py){
  if(py)return [
   [t('Uma etiqueta para o preço','A price tag'),t('Leia de cima para baixo. Na primeira linha, price recebe o valor 30. Na segunda, print mostra esse valor. Rode uma vez e depois mude o preço para 35.','Read from top to bottom. The first line assigns 30 to price. On the next line, print displays that value. Run once, then change the price to 35.'),'price = 30\nprint(price)','price == 35 and _out.strip() == "35"',t('Troque o número na primeira linha. Mantenha o nome nas duas.','Change the number on the first line. Keep the same name on both lines.'),
    t('Ao mudar price, você mudou o número que print mostra. Que valor apareceria se o caderno voltasse a custar 30?','Changing price changed the number that print displayed. What would you see if the notebook went back to 30?')],
   [t('O preço dos cadernos','The cost of the notebooks'),t('Cada caderno custa 12. O asterisco multiplica. Mude a quantidade para três e mostre o total usando os dois nomes.','Each notebook costs 12. The asterisk multiplies. Set the quantity to three and display the total using both names.'),'price = 12\nquantity = 2\nprint(price * quantity)','price == 12 and quantity == 3 and _out.strip() == "36"',t('Mude quantity. A última linha já usa o valor atualizado.','Change quantity. The last line already uses the new value.'),
    t('Três cadernos a 12 custam 36. Confira onde você alteraria o preço de cada caderno sem mudar a quantidade.','Three notebooks at 12 each cost 36. Where would you change the unit price without changing the quantity?')],
   [t('O limite também vale','Include the boundary'),t('A loja dá frete grátis a partir de 50. A linha recuada pertence ao if. Teste com total igual a 49 e depois a 51. Para conferir a resposta, volte a total = 50. O programa deve mostrar 0.','Shipping is free from 50 up. The indented line belongs to if. Try setting total to 49, then 51. To check your answer, set total back to 50. The program should print 0.'),'total = 50\nshipping = 8\nif total > 50:\n    shipping = 0\nprint(shipping)','total == 50 and _out.strip() == "0"',t('Leia a condição em voz alta com total igual a 50. A loja inclui esse valor na oferta. A comparação faz o mesmo?','Read the condition aloud with total set to 50. The store includes that amount in the offer. Does your comparison include it too?'),
    t('O frete ficou grátis na compra de 50. Compare com a compra de 49. Por que uma unidade faz diferença nesse ponto?','An order of 50 ships free. Compare that with an order of 49. Why does a difference of one matter here?')],
   [t('Uma venda de cada vez','One sale at a time'),t('Os colchetes guardam uma lista. O for pega um preço por vez. Acrescente 7 ao fim da lista sales. O total só deve aparecer uma vez, depois do laço.','Brackets hold a list. The for loop reads one price at a time. Add 7 to the end of the sales list. Show the total once, after the loop.'),'sales = [12, 18]\ntotal = 0\nfor price in sales:\n    total = total + price\nprint(total)','sales == [12,18,7] and _out.strip() == "37"',t('Confira se sales contém 12, 18 e 7. Mostre a soma uma única vez. Se usar for, deixe print fora do laço.','Check that sales contains 12, 18 and 7. Print the sum once. If you use a for loop, put print after the loop.'),
    t('O total de 37 inclui a terceira venda. Se print ficasse dentro do laço, que valores apareceriam antes do total?','The total of 37 includes the third sale. If print ran inside the loop, which numbers would appear before the total?')],
   [t('Uma regra que pode ser chamada','A rule you can call'),t('def dá nome a uma função. return devolve a resposta para quem chamou. Corrija a regra de frete para cobrar 8 abaixo de 50 e 0 a partir de 50.','def names a function. return sends a result back to its caller. Fix shipping so it costs 8 below 50 and 0 from 50 up.'),'def fee(total):\n    return 8\n\nprint(fee(49), fee(50))','[fee(x) for x in (0,49,50,80)] == [8,8,0,0]',t('Compare fee(49) e fee(50). Se as duas chamadas devolvem 8, em que momento a função consulta o valor de total?','Compare fee(49) and fee(50). If both calls return 8, where does the function check the value of total?'),
    t('A função calcula o frete para cada compra. Se a loja mudar o limite, onde você fará o ajuste para que ele valha em todas as chamadas?','The function works out shipping for each order. If the store changes the cutoff, where can you update it for every call?')],
   [t('Sua vez','Your turn'),t('Escreva a função net(price, discount). Ela deve devolver o preço menos o desconto, sem deixar o resultado ficar negativo. Teste com (30, 5) e (4, 9).','Write net(price, discount). Return the price minus the discount, with a minimum of zero. Try (30, 5) and (4, 9).'),'','[net(a,b) for a,b in [(30,5),(4,9),(2,2),(31,6),(75,5)]] == [25,0,0,25,70]',t('Use def, calcule a diferença e teste se ela ficou abaixo de zero.','Use def, compute the difference and check whether it fell below zero.'),
    t('O desconto pode consumir todo o preço. Compare os resultados quando o desconto é igual ao preço e quando é maior. Por que ambos dão zero?','A discount can cover the entire price. Compare a discount equal to the price with one larger than the price. Why do both give zero?')]
  ]
  return [
   [t('Ler uma coluna','Read one column'),t('A tabela counter tem três vendas. SELECT escolhe as colunas. FROM indica a tabela. Veja os códigos e depois troque id por amount para exibir os preços.','The counter table has three sales. SELECT chooses columns. FROM names the table. Read the IDs, then replace id with amount to display the prices.'),'SELECT id FROM counter ORDER BY id;',[[15],[25],[40]],t('Mude só a palavra depois de SELECT. ORDER BY mantém a ordem dos pedidos.','Change only the word after SELECT. ORDER BY keeps the order IDs sorted.'),
    t('Você trocou os códigos pelos preços. Por que ainda há três linhas, mesmo que outra coluna apareça no resultado?','You swapped the IDs for prices. Why are there still three rows even though the result shows a different column?')],
   [t('Escolher linhas','Choose rows'),t('WHERE mantém apenas as linhas que passam no teste. Há uma venda de 25. Ajuste o filtro para incluí-la, junto com as maiores.','WHERE keeps rows that pass a test. One sale is exactly 25. Include it along with larger sales.'),'SELECT id, amount FROM counter\nWHERE amount > 25 ORDER BY id;',[[2,25],[3,40]],t('Compare > e >=. Só um deles aceita o próprio limite.','Compare > with >=. Only one includes the boundary.'),
    t('A venda de 25 entrou junto com a de 40. Qual delas desapareceria se o filtro aceitasse apenas valores maiores que 25?','The result includes the sales of 25 and 40. Which would disappear if the filter accepted only amounts greater than 25?')],
   [t('O maior primeiro','Largest first'),t('DESC coloca os valores maiores primeiro. LIMIT restringe a quantidade de linhas. Traga os dois maiores preços.','DESC puts larger values first. LIMIT controls the number of rows. Show the two highest prices.'),'SELECT amount FROM counter\nORDER BY amount DESC LIMIT 1;',[[40],[25]],t('Quantas linhas você quer manter depois de ordenar?','How many rows should remain after sorting?'),
    t('Os dois maiores preços aparecem primeiro. O que mudaria se você invertesse a ordem e mantivesse o mesmo limite de linhas?','You found the two highest prices. What would change if you reversed the sort order and kept the same row limit?')],
   [t('Sua vez','Your turn'),t('A coluna canceled vale 1 quando a venda foi cancelada. Escreva uma consulta que mostre id e amount das vendas válidas, da mais cara para a mais barata.','The canceled column equals 1 for a canceled sale. Write a query to show id and amount for valid sales, highest price first.'),'',[[3,40],[1,15]],t('Separe as duas decisões. Qual valor de canceled identifica uma venda válida? Qual coluna determina a ordem dos preços?','Make two decisions. Which value of canceled marks a valid sale? Which column should you sort to put the highest price first?'),
    t('O pedido 2 tinha o segundo maior preço. Confira a coluna canceled para explicar por que ele ficou de fora da lista final.','Order 2 had the second-highest price. Use the canceled column to explain why it dropped out of the final list.')]
  ]
 }
 const setup='CREATE TABLE counter AS SELECT * FROM (VALUES (1,15,0),(2,25,1),(3,40,0)) AS c(id,amount,canceled);'
 function markup(py){
  const title=py?t('Primeira vez com Python?','New to Python?'):t('Primeira vez com SQL?','New to SQL?')
  const intro=py?t('Comece mudando o preço de um caderno. Em seis passos, você vai escrever uma função que calcula descontos.','Start by changing the price of a notebook. In six steps, you’ll write a function that applies a discount.'):
    t('Use três vendas para aprender a escolher colunas, filtrar linhas e ordenar o resultado em quatro passos.','Use three sales to practice selecting columns, filtering rows and sorting the results in four steps.')
  return `<section class="odPractice" aria-label="${title}" data-basic="${py?'py':'sql'}">
   <strong>${title}</strong>
   <p>${intro}</p>
   <div class="odChoices"><button type="button" data-start>${t('Começar do zero','Start with the basics')}</button>
    <button type="button" data-challenge>${t('Testar o que já sei','Test my skills')}</button></div>
   <div data-practice hidden></div>
  </section>`
 }
 function draw(box,i){
  const py=box.dataset.basic==='py',list=steps(py),item=list[i],panel=box.querySelector('[data-practice]')
  box.dataset.i=i
  panel.innerHTML=`<p><b>${i+1} / ${list.length} · ${item[0]}</b></p><p>${item[1]}</p>
   ${py?'':'<pre>id   amount   canceled\n 1       15          0\n 2       25          1\n 3       40          0</pre>'}
   <textarea spellcheck="false" rows="${Math.max(4,item[2].split('\n').length+1)}" aria-label="${py?'Python':'SQL'}"></textarea>
   <div class="odChoices"><button data-run>${t('Executar','Run')}</button><button data-hint>${t('Dica','Hint')}</button><button data-reset>${t('Recomeçar','Reset')}</button></div>
   <pre role="status"></pre><div class="odChoices">${i?'<button data-move="-1">'+t('Voltar','Back')+'</button>':''}<button data-move="1">${i===list.length-1?t('Seguir para a aula','Go to lesson'):t('Próximo passo','Next step')}</button></div>`
  const input=panel.querySelector('textarea'),key='open-data.study.1.'+box.dataset.basic+i
  input.value=item[2]
  try{input.value=sessionStorage.getItem(key)??item[2]}catch{}
  input.oninput=()=>{try{sessionStorage.setItem(key,input.value)}catch{}}
  const out=panel.querySelector('pre[role=status]')
  panel.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.hasAttribute('data-reset')){input.value=item[2];input.oninput();out.textContent='';return}
   if(b.hasAttribute('data-hint')){out.textContent=item[4];return}
   if(b.dataset.move){
    if(i+Number(b.dataset.move)===list.length){
     panel.hidden=true
     box.nextElementSibling.querySelector('[aria-current="step"]')?.focus()
     return
    }
    draw(box,i+Number(b.dataset.move));box.querySelector('textarea').focus();return
   }
   b.disabled=true;out.textContent=t('Executando…','Running…')
   const source=input.value
   try{
    let ok,value
    if(py){
     const r=await new Promise(done=>PythonRunner.launch({source,args:[],files:{},checks:'assert '+item[3]},m=>{if(m.kind!=='ready')done(m)}))
     if(!r.result)throw Error()
     ok=r.result.pass
     value=r.result.error?r.result.error+' · '+r.result.detail:r.result.out
    }else{
     const r=await SqlEngine.run({sql:source,setup,files:{}})
     if(!r.result){out.textContent=r.message||item[4];return}
     ok=JSON.stringify(r.result.rows)===JSON.stringify(item[3])
     value=[r.result.columns,...r.result.rows].map(row=>row.join('   ')).join('\n')
    }
    if(source!==input.value)return
    const final=i===list.length-1
    const feedback=ok?t('Conferiu! ','That matches! ')+item[5]:
      item[4]+(final?' '+t('Se precisar, volte a “Começar do zero”.','For a walkthrough, choose “Start with the basics”.'):'')
    out.textContent=value.trim()+'\n'+feedback
   }catch{out.textContent=t('Tente novamente com um programa curto.','Try again with a short program.')}finally{b.disabled=false}
  }
 }
 function mount(key){
  if(!['02.01','03.01'].includes(key)||location.hash.split('/')[4])return
  const target=main.querySelector('article .pathway')
  if(!target)return
  target.insertAdjacentHTML('beforebegin',markup(key==='02.01'))
  const box=target.previousElementSibling
  const start=i=>{
   draw(box,i)
   box.querySelector('[data-practice]').hidden=false
   box.querySelector('textarea').focus()
  }
  box.querySelector('[data-start]').onclick=()=>start(0)
  box.querySelector('[data-challenge]').onclick=()=>start(steps(key==='02.01').length-1)
 }
 return {mount,steps,setup}
})()
