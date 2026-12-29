// O conteúdo das duas línguas usa os mesmos registros e cálculos.
const Farol = (() => {
 const storeKey='open-data.farol.1'
 const units=syllabus.data.units
 const orders=farolData.orders, items=farolData.items
 const S=Object.create(null)
 let storage=true
 try{Object.assign(S,JSON.parse(sessionStorage.getItem(storeKey)||'{}'))}catch{storage=false}
 const save=()=>{try{sessionStorage.setItem(storeKey,JSON.stringify(S))}catch{storage=false}}
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const pct=(n,d)=>d?(100*n/d).toLocaleString(lang?'en-US':'pt-BR',{maximumFractionDigits:1})+'%':'—'
 const day=s=>CaseFormat.date(s,lang,true)
 const status=o=>o.canceled==='1'?0:!o.delivered_on?1:o.delivered_on<=o.due_on?2:3
 const names=()=>t(['Cancelado','Em aberto','No prazo','Com atraso'],['Canceled','Open','On time','Late'])
 const text=(a,b)=>'<p>'+t(a,b)+'</p>'
 const head=(a,b)=>'<h2>'+t(a,b)+'</h2>'
 const note=(a,b)=>'<div class="take">'+t(a,b)+'</div>'
 const more=(title,body)=>'<details class="deeper"><summary>'+title+'</summary>'+body+'</details>'
 const pick=(key,labels,initial=0)=>'<div class="picks">'+labels.map((s,i)=>`<button type="button" data-set="${key}" data-num="${i}" aria-pressed="${Number(S[key]??initial)===i}">${s}</button>`).join('')+'</div>'
 const table=(headers,rows)=>`<table class="learnTable"><thead><tr>${headers.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((x,i)=>i?'<td data-label="'+headers[i]+'">'+x+'</td>':'<th scope="row">'+x+'</th>').join('')+'</tr>').join('')}</tbody></table>`
 const result=(ok,msg)=>`<div role="status" class="reason ${ok?'yes':'retry'}"><b>${ok?t('Isso mesmo.','That’s right.'):t('Vale conferir.','Take another look.')}</b> ${msg}</div>`
 const question=(key,title,options,ans,feedback)=>`<div class="ask" data-valid="${S[key]===ans}"><h3>${title}</h3>${pick(key,options,-1)}${S[key]!=null?result(S[key]===ans,feedback[S[key]]):''}</div>`
 const orderLabel=()=>t('Pedido','Order')
 function receipt(){
 const index=S.receipt??0, current=orders[index]
 const basket=items.filter(x=>x.order_id===current.order_id)
 const names=t(['Livro','Estojo','Mochila'],['Book','Pencil case','Backpack'])
 return `<div class="receipt">
 <div class="selection">${orders.slice(0,2).map((o,i)=>`<button data-set="receipt" data-num="${i}" aria-pressed="${i===index}"><span>${orderLabel()} <strong>${o.order_id}</strong></span><b>${CaseFormat.money(+o.amount,lang)}</b></button>`).join('')}</div>
 <div class="slip" aria-live="polite"><div class="slipTop"><b>${t('Loja Farol','Farol Store')}</b><span>#${current.order_id}</span></div>
 ${basket.map(x=>{const j='ABC'.indexOf(x.sku);return `<div class="product">${basketArt(j)}<span>${names[j]}</span><b>${CaseFormat.money(+x.amount,lang)}</b></div>`}).join('')}
 <div class="slipSum"><span>${t('Total pago','Amount paid')}</span><strong>${CaseFormat.money(basket.reduce((n,x)=>n+Number(x.amount),0),lang)}</strong></div></div></div>`
 }
 function orderTable(byItem,first){return (byItem?table([orderLabel(),t('Item','Item'),t('Preço','Price')],items.slice(0,3).map((x,j)=>[x.order_id,t(['Livro','Estojo','Mochila'],['Book','Pencil case','Backpack'])[j],CaseFormat.money(x.amount,lang)])):table([orderLabel(),t('Loja','Store'),'Total'],first.map(x=>[x.order_id,x.store_id,CaseFormat.money(Number(x.amount),lang)])))}
 function lesson1(i){
 const byItem=S.perItem===1
 const first=orders.slice(0,2)
 switch(i){
 case 0:return head('Dois pedidos, três produtos','Two orders, three products')+
 text('Na loja Farol, a Ana comprou um livro e um estojo. O Pedro levou uma mochila. No fim do dia, a loja registrou três linhas de venda. Será que alguém contou uma compra a mais?','Ana bought a book and a pencil case at Farol. Pedro bought a backpack. At closing time the sales file had three rows. Did someone count an extra purchase?')+
 text('Selecione cada pedido e veja o que veio nele.','Select each order to see what was in it.')+receipt()+
 question('q10',t('Quantas vezes a Ana passou pelo caixa?','How many times did Ana check out?'),t(['Uma vez','Duas vezes'],['Once','Twice']),0,t(['O livro e o estojo aparecem no mesmo comprovante. Os dois juntos custaram R$ 120.','Conte os comprovantes, não os produtos. O livro e o estojo têm o mesmo número de pedido.'],['The book and pencil case share one receipt. Together they cost $120.','Count receipts, not products. The book and pencil case share an order number.']))
 case 1:return head('A mesma venda, vista de dois jeitos','Two ways to record the same sale')+
 text('Leia a tabela da esquerda para a direita para ver uma <b>linha</b>. Agora leia de cima para baixo para acompanhar uma <b>coluna</b>. Use os botões para destacar cada uma.','Read across the table to see one <b>row</b>. Read down it to follow a <b>column</b>. Use the buttons to highlight each one.')+
 pick('axis',t(['Destacar a primeira linha','Destacar a coluna de pedidos'],['Highlight the first row','Highlight the order column']))+
 '<div class="axis'+(S.axis??0)+'">'+orderTable(byItem,first)+'</div>'+
 text('Troque a forma de registrar a venda. Quantas linhas o pedido 1001 ocupa agora?','Change the way sales are recorded. How many rows does order 1001 take up now?')+
 pick('perItem',t(['Uma linha por pedido','Uma linha por item'],['One row per order','One row per item']))+
 note(byItem?'Três linhas. O 1001 se repete porque o livro e o estojo ocupam linhas separadas.':'Duas linhas. O pedido 1001 ocupa uma só, com o total da compra.',byItem?'Three rows. Order 1001 repeats because each product has its own row.':'Two rows. Order 1001 has one row showing the whole purchase.')+
 text('Esse nível de detalhe se chama <b>granularidade</b>. Um jeito de descobri-lo é completar a frase “cada linha desta tabela representa…”.','We call that level of detail the <b>grain</b>. To find it, finish the sentence “each row in this table represents…”.')+
 more(t('Como isso aparece nos arquivos?','What do the files look like?'),text('Em <code>orders.csv</code>, o campo <code>amount</code> é o total da compra. Em <code>items.csv</code>, o mesmo nome indica o valor de uma linha de item. Os nomes dos produtos aqui são exemplos para os códigos A, B e C.','In <code>orders.csv</code>, <code>amount</code> is the order total. In <code>items.csv</code>, it is the line amount. Product names here illustrate codes A, B and C.'))
 case 2:return head('De onde vieram os R$ 120 a mais?','Where did the extra $120 come from?')+
 text('Alguém colocou o total de cada compra ao lado dos produtos. Escolha uma coluna para somar. A loja só recebeu R$ 200.','Someone put the full order total next to each product. Choose a column to add up. The store only received $200.')+
 pick('sumCol',t(['Somar os itens','Somar o total repetido'],['Add line amounts','Add repeated totals']))+
 table([orderLabel(),t('Valor do item','Line amount'),t('Total do pedido','Order total')],[[1001,70,120],[1001,50,120],[1002,80,80]].map(r=>r.map((x,j)=>!j?x:j===1+(S.sumCol??0)?'<mark>'+CaseFormat.money(x,lang)+'</mark>':CaseFormat.money(x,lang))))+
 note(S.sumCol?'120 + 120 + 80 = R$ 320. O pedido 1001 entrou duas vezes na conta.':'70 + 50 + 80 = R$ 200. Cada produto entrou uma vez.',S.sumCol?'120 + 120 + 80 = $320. Order 1001 was counted twice.':'70 + 50 + 80 = $200. Each item was counted once.')+
 text('Se você só tem os totais, conte cada <b>pedido</b> uma vez. Duas compras diferentes podem ter o mesmo preço.','If all you have is the totals, count each <b>order</b> once. Different purchases can have identical prices.')+
 question('q12',t('Dois pedidos diferentes custam R$ 60 cada. Quanto entrou no caixa?','Two different orders cost $60 each. How much came in?'),[60,120].map(x=>CaseFormat.money(x,lang)),1,t(['O preço se repete, mas os pedidos são diferentes. Some os dois.','A identidade da venda vem do pedido. O valor sozinho não identifica uma venda.'],['The price repeats, but the orders are different. Add both.','Order IDs tell sales apart. An amount alone cannot identify a sale.']))
 case 3:return head('Agora você está na bilheteria','Now you run the box office')+
 text('Uma linha para cada ingresso vendido. Repare no código da reserva antes de responder.','One row per ticket sold. Look at the booking reference before answering.')+
 table(t(['Reserva','Assento','Preço'],['Booking','Seat','Price']),[['F8','A1',CaseFormat.money(30,lang)],['F8','A2',CaseFormat.money(30,lang)],['F9','C4',CaseFormat.money(30,lang)],['G2','A3',CaseFormat.money(30,lang)]])+
 question('q13',t('Quantas reservas foram feitas?','How many bookings were made?'),['2','3','4'],1,t(['Procure os códigos diferentes. Além de F8 e F9, há G2.','F8 comprou dois ingressos. F9 e G2 compraram um cada. São três reservas e quatro ingressos.','Você contou os ingressos. A reserva F8 inclui dois lugares.'],['Look for distinct codes. Besides F8 and F9 there is G2.','F8 covers two tickets. F9 and G2 cover one each. Three bookings, four tickets.','You counted tickets. F8 includes two seats.']))+
 question('q14',t('Que conta dá o total recebido pelos ingressos?','How would you calculate ticket revenue?'),t(['3 × R$ 30','4 × R$ 30'],['3 × $30','4 × $30']),1,t(['Cada ingresso tem preço próprio, mesmo quando dois estão na mesma reserva.','São R$ 120. A coluna de preço descreve um ingresso, por isso entram as quatro linhas.'],['Each ticket has a price even if two share one booking.','$120. Each price describes one ticket, so all four rows count.']))
 }
}

 function lesson2(i){
 const numeric=S.code===1, k=S.key??0
 switch(i){
 case 0:return head('Como uma loja sumiu da planilha?','Where did the second store go?')+
 text('A Farol tem duas lojas. Uma usa o código <b>007</b> e a outra usa <b>7</b>. Troque o tipo da coluna e veja o que acontece com os dois primeiros pedidos.','Farol has two stores. One uses the code <b>007</b>, the other <b>7</b>. Change the column type and watch the first two orders.')+
 pick('code',t(['Ler como texto','Ler como número'],['Read as text','Read as numbers']))+
 table([orderLabel(),t('Código original','Original code'),t('Na planilha','In the spreadsheet')],orders.slice(0,2).map(o=>[o.order_id,o.store_id,'<mark>'+(numeric?Number(o.store_id):o.store_id)+'</mark>']))+
 note(numeric?'A planilha mostra uma loja só. Como número, 007 vale 7. A distinção se perdeu.':'Dois códigos, duas lojas. Como texto, cada caractere faz diferença, inclusive o zero à esquerda.',numeric?'The spreadsheet shows just one store. As a number, 007 equals 7. The distinction is gone.':'Two codes, two stores. Text keeps every character, even leading zeros.')+
 text('Se a loja pedir o cadastro de 007, você precisa dos três dígitos para encontrá-la. É por isso que escolhemos o <b>tipo</b> texto para esse campo. Com o preço, queremos fazer contas e precisamos de um tipo numérico.','A lookup for store 007 needs all three digits. That’s why we choose text as the <b>data type</b> for the code. Prices need a numeric type so we can add them up.')+
 more(t('Posso pôr os zeros de volta?','Can I put the zeros back?'),text('Imagine que você complete todos os códigos com zeros até chegar a três dígitos. Como distinguir as duas lojas agora? Reabra o arquivo original e escolha texto na importação.','Imagine padding every code to three digits with zeros. How would you tell the stores apart now? Reopen the original file and import the codes as text.'))
 case 1:return head('Quanto custa um produto de “1250”?','How much does “1250” cost?')+
 text('O sistema do caixa grava o preço em centavos. O relatório da loja usa reais. Escolha como interpretar o número que veio do caixa.','The register records prices in cents. The report uses dollars. Choose how to interpret the number from the register.')+
 pick('money',['1250 '+t('reais','dollars'),'1250 '+t('centavos','cents')])+
 note(S.money?'R$ 12,50. Dividimos 1250 por 100 porque há 100 centavos em um real.':'R$ 1.250,00. O relatório ficou cem vezes mais caro do que a etiqueta.',S.money?'$12.50. Divide 1250 by 100 because there are 100 cents in a dollar.':'$1,250.00. The report shows a price a hundred times too high.')+
 text('A <b>unidade</b> dá sentido ao número. No arquivo de pedidos, <code>amount</code> já está em reais. O ponto separa os centavos.','The <b>unit</b> gives a number meaning. In the orders file, <code>amount</code> is already in dollars. A decimal point separates dollars from cents.')+
 table(t(['Campo','Exemplo','Como ler'],['Field','Example','Meaning']),[['store_id','007',t('Código da loja','Store code')],['amount','120.00',CaseFormat.money(120,lang)],['ordered_on','2026-01-30',CaseFormat.date('2026-01-30',lang)]])+
 question('q21',t('As datas seguem ano, mês e dia. Qual é 2026-02-03?','Dates use year, month, day. What is 2026-02-03?'),t(['2 de março','3 de fevereiro'],['March 2','February 3']),1,t(['O mês está no meio. 02 é fevereiro.','O último par, 03, é o dia. Esse formato evita a dúvida entre 03/02 e 02/03.'],['The month is in the middle. 02 means February.','The last pair, 03, gives the day. Writing Feb 3 avoids confusion with Mar 2.']))
 case 2:return head('Como localizar o estojo sem confundir com o livro?','Which row is the pencil case?')+
 text('O caixa numera os itens a partir de 1 em cada pedido. Tente criar uma etiqueta diferente para cada linha.','The register numbers items starting at 1 for each order. Try making a unique label for every row.')+
 pick('key',t(['Só pedido','Só posição','Pedido + posição'],['Order only','Position only','Order + position']))+
 table([orderLabel(),t('Posição','Position'),'Item',t('Etiqueta','Label')],items.slice(0,3).map((x,j)=>[x.order_id,x.line_id,t(['Livro','Estojo','Mochila'],['Book','Case','Backpack'])[j],'<mark>'+[x.order_id,x.line_id,x.order_id+' · '+x.line_id][k]+'</mark>']))+
 note(['O livro e o estojo ficaram com a mesma etiqueta, 1001.','O livro e a mochila ficaram com a posição 1.','Agora só o estojo tem a etiqueta 1001 · 2.'][k],['The book and case both have label 1001.','The book and backpack both have position 1.','Only the pencil case has label 1001 · 2.'][k])+
 text('Chamamos essa etiqueta de <b>chave</b>. Ela identifica uma linha. Em pedidos basta o número do pedido. Em itens usamos o par <code>order_id</code> e <code>line_id</code>. Quando precisamos de mais de uma coluna, temos uma <b>chave composta</b>.','A <b>key</b> identifies a row. An order number works for orders. For items we use <code>order_id</code> and <code>line_id</code> together. A key with multiple columns is a <b>composite key</b>.')+
 more(t('E se o preço for único hoje?','What if every price is unique today?'),text('A próxima venda pode repetir o preço. Uma chave precisa continuar funcionando quando chegarem novos dados. Confirme a regra com quem gera o arquivo.','The next sale could have the same price. A key must keep working as rows arrive. Check the rule with whoever supplies the file.'))
 case 3:return head('Quem é a camisa 10?','Who wears number 10?')+
 text('Em uma partida, cada time usa uma vez cada número. As duas equipes têm uma camisa 10.','During one match, each team uses a jersey number only once. Both teams have a number 10.')+
 table(t(['Time','Camisa','Nome'],['Team','Jersey','Name']),[[t('Azul','Blue'),'10','Lia'],[t('Verde','Green'),'10','Ana'],[t('Verde','Green'),'08','Lia']])+
 question('q23',t('Que informação identifica uma jogadora nesta partida?','What identifies a player in this match?'),t(['Nome','Camisa','Time e camisa'],['Name','Jersey','Team and jersey']),2,t(['Duas jogadoras se chamam Lia.','O número 10 aparece nos dois times.','A camisa 10 do Verde é da Ana. No Azul, é da Lia.'],['Two players are named Lia.','Both teams have a number 10.','Green 10 is Ana. Blue 10 is Lia.']))+
 question('q24',t('Se o arquivo reunir vários jogos e a escalação mudar, o que falta na chave?','If the lineup changes across matches, what should you add to the key?'),t(['Código da partida','Placar'],['Match ID','Final score']),0,t(['Partida, time e camisa localizam a jogadora naquela escalação.','Dois jogos podem terminar em 2 a 1. O placar não distingue as partidas.'],['Match, team and jersey locate a player in that lineup.','Two matches can end 2–1. The score cannot tell them apart.']))
 }
 }
 const groups=()=>t(['Cancelado','Em aberto','Entregue'],['Canceled','Open','Delivered'])
 function classify(project){
 const key=project?'pj':'group', opts=project?names():groups(), checked=S[key+'Check']
 let score=0
 const rows=orders.map(o=>{
 const field=key+o.order_id, value=Number(S[field]??-1), correct=project?status(o):Math.min(2,status(o))
 const ok=value===correct
 if(ok)score++
 const hint=ok?'✓':value<0?t('Escolha uma opção','Choose a group'):t(['Veja o cancelamento.','Sem entrega e sem cancelamento.','Compare com o prazo. Vale o próprio dia.','A entrega veio depois do prazo.'],['Check cancellation.','Neither delivered nor canceled.','The due date itself counts.','Delivery was after the due date.'])[correct]
 return [o.order_id,o.canceled==='1'?t('Sim','Yes'):t('Não','No'),...(project?[day(o.due_on)]:[]),day(o.delivered_on),`<select aria-label="${orderLabel()} ${o.order_id}" data-field="${field}" data-check="${key}Check"><option value="-1">—</option>${opts.map((x,j)=>`<option value="${j}" ${value===j?'selected':''}>${x}</option>`).join('')}</select>${checked?'<small class="'+(ok?'good':'bad')+'">'+hint+'</small>':''}`]
 })
 return '<div class="classify">'+table([orderLabel(),t('Cancelou?','Canceled?'),...(project?[t('Prazo','Due')]:[]),t('Entrega','Delivered'),t('Sua escolha','Your choice')],rows)+'</div>'+
 `<button class="action" data-checknow="${key}Check">${t('Conferir pedidos','Check orders')}</button>`+
 (checked?result(score===8,score===8?(project?t('Um cancelado, dois em aberto, quatro no prazo e um com atraso.','One canceled, two open, four on time and one late.'):t('Um cancelado, cinco entregues e dois em aberto. Cada pedido entrou em um só grupo.','One canceled, five delivered and two open. Each order fits one group.')):score+t(' de 8. Revise as linhas com uma pista.',' of 8. Review the rows with a hint.')):'')
 }
 function lesson3(i){
 switch(i){
 case 0:return head('Frete grátis ou preço desconhecido?','Free shipping or an unknown price?')+
 text('O caixa quer avisar os clientes sobre o frete. Em quais destes três pedidos você já consegue informar o valor? Em quais precisaria perguntar à loja primeiro?','The cashier needs to quote shipping costs for three orders. Which customers can you give a price to right now? When would you need to check with the store first?')+
 table(t(['Compra','Frete','O que sabemos'],['Order','Shipping','What we know']),[[1,CaseFormat.money(0,lang),t('A loja pagou o envio.','The store covered shipping.')],[2,'—',t('A transportadora ainda vai calcular.','The carrier will quote a price.')],[3,'—',t('A pessoa retirou na loja.','The customer picked it up.')]])+
 question('q30',t('Em qual compra o envio custou zero ao cliente, com certeza?','Which order definitely shipped at zero cost to the customer?'),t(['Na primeira','Nas três'],['The first','All three']),0,t(['O segundo frete ainda pode ser cobrado. No terceiro pedido nem houve envio.','No segundo, o preço ainda não chegou. No terceiro, não houve envio.'],['The second fee could still be charged. The third order never shipped.','The second fee is unknown. The third order never shipped.']))+
 note('Zero é um valor conhecido. O traço indica que falta um valor. Em bancos de dados, você vai encontrar <b>NULL</b> para representar essa ausência. O motivo depende do contexto.','Zero is a known value. A dash means a value is missing here. In databases, <b>NULL</b> represents a missing value. The reason depends on the context.')
 case 1:return head('Dois espaços vazios, duas histórias','Two blanks, two different stories')+
 text('Vamos fechar o relatório no fim de <b>8 de fevereiro de 2026</b>. Essa é a nossa <b>data de corte</b>. Uma entrega de amanhã fica para o próximo relatório.','We close the report at the end of <b>February 8, 2026</b>. This is the <b>cutoff</b>. Tomorrow’s deliveries belong in the next report.')+
 pick('seeCancel',t(['Só a entrega','Ver também o cancelamento'],['Delivery only','Show cancellations too']))+
 table([orderLabel(),t('Entrega','Delivery'),...(S.seeCancel?[t('Cancelou?','Canceled?')]:[])],[orders[2],orders[6]].map(o=>[o.order_id,'—',...(S.seeCancel?[+o.canceled?t('Sim','Yes'):t('Não','No')]:[])]))+
 (S.seeCancel?note('O 1003 foi cancelado. O 1007 segue em aberto. Mesmo com o prazo vencido, ainda pode chegar.','Order 1003 was canceled. Order 1007 remains open. Even though it is overdue, it may still arrive.'):note('Os dois pedidos estão sem data de entrega. Revele a outra coluna. O que ela conta sobre o pedido 1003?','Neither order has a delivery date. Reveal the other column. What does it tell you about order 1003?'))+
 more(t('O que significa “em aberto” aqui?','What does “open” mean here?'),text('A Farol trata pedidos sem cancelamento e sem entrega registrada como abertos. Na prática, uma falha no registro também pode deixar o campo vazio. Confira a fonte antes de dizer que o pacote não chegou.','Farol treats orders with neither cancellation nor recorded delivery as open. A recording error can also leave a blank. Check the source before saying the package never arrived.'))
 case 2:return head('Separe os oito pedidos','Sort the eight orders')+
 text('Comece pelo cancelamento. Nos demais pedidos, uma data indica entrega. O traço indica que o pedido continua em aberto. Todas as datas são de fevereiro de 2026.','Check cancellation first. For the other orders, a date means delivered. A dash means still open. All dates are in February 2026.')+classify(false)
 case 3:return head('A nota que ainda não saiu','A missing test score')+
 text('Lia tirou 8, Raul tirou 0 e a prova de Bia ainda está na mesa da professora. A média das notas corrigidas é a soma das notas dividida pela quantidade de provas já corrigidas.','Lia scored 8, Raul scored 0 and Bia’s test is waiting to be graded. To find the mean, divide the sum of graded scores by the number of graded tests.')+
 question('q33',t('Qual é a média até agora?','What is the mean so far?'),t(['8','4','2,67'],['8','4','2.67']),1,t(['Raul fez a prova e recebeu nota. O zero também entra.','(8 + 0) ÷ 2 = 4. Falta corrigir uma prova, então avise que a média ainda pode mudar.','Dividir por três daria zero a Bia antes da correção.'],['Raul took the test. His zero counts.','(8 + 0) ÷ 2 = 4. One test is ungraded, so the mean may change.','Dividing by three assigns Bia a zero before grading.']))+
 more(t('E se Bia tirar 10?','What if Bia scores 10?'),text('Agora são três notas conhecidas. (8 + 0 + 10) ÷ 3 = 6. Mudaram a soma e a quantidade de provas corrigidas.','Now there are three known grades. (8 + 0 + 10) ÷ 3 = 6. Both the sum and the number of graded tests changed.'))
 }
 }


 function meter(n,d){
 return `<div class="meter" aria-live="polite"><strong>${n} / ${d}</strong><div><span style="width:${d?100*n/d:0}%"></span></div><strong>${pct(n,d)}</strong></div>`
 }
 function pool(sample=false){
 const mode=S.rate??0, subset=S.subset??0
 const incl=(x,j)=>status(x)>0&&(sample?(subset===0?j<4:subset===1?j>=4:subset===2?true:!!S['inc'+j]):mode===1?status(x)>=2:true)
 const hit=x=>sample||mode===0?status(x)>=2:status(x)===2
 const base=orders.filter(incl)
 const n=base.filter(hit).length
 const tiles=orders.map((o,j)=>{
 const checked=sample&&subset===3, inside=incl(o,j)
 const tag=checked?'button':'div'
 return `<${tag} class="parcel ${!inside?'out':hit(o)?'hit':'miss'}" ${checked?'data-sample="'+j+'" aria-pressed="'+!!S['inc'+j]+'"':''}><b>${o.order_id}</b><span>${names()[status(o)]}</span><small>${!inside?t('Fora','Excluded'):hit(o)?t('Conta ✓','Counts ✓'):t('Só na base','Base only')}</small></${tag}>`
 }).join('')
 return `<div class="parcels">${tiles}</div>`+meter(n,base.length)+
 (base.length?text(`${sample||mode===0?'Com entrega registrada':'No prazo'} · <b>${n}</b> de <b>${base.length}</b>.`,`${sample||mode===0?'Delivered':'On time'} · <b>${n}</b> of <b>${base.length}</b>.`):note('Sem pedidos na base, não há taxa para calcular. Isso é diferente de 0%, quando havia pedidos e nenhum atendeu à condição.','With no orders in the base the rate is undefined. At 0% there were orders but none met the condition.'))
 }
 function lesson4(i){
 switch(i){
 case 0:return head('Três de quatro é quanto em porcentagem?','What percentage is three out of four?')+
 text('Quatro colegas pediram almoço. Três já receberam a comida. Mude a quantidade de entregas para ver quanto vale cada uma.','Four coworkers ordered lunch. Three have received their food. Change the delivery count to see how much each one contributes.')+
 pick('lunch',[0,1,2,3,4],3)+meter(S.lunch??3,4)+
 text('Se mais um almoço chegar, qual número de 3/4 vai mudar? O de cima, o <b>numerador</b>, conta os almoços entregues. O de baixo, o <b>denominador</b>, continua sendo 4 porque os quatro colegas fizeram o pedido.','If another lunch arrives, which part of 3/4 changes? The top number, the <b>numerator</b>, counts lunches delivered. The bottom number, the <b>denominator</b>, stays at four because all four colleagues ordered.')+
 note('Divida a parte pelo total e multiplique por 100. Com três entregas, 3 ÷ 4 = 0,75. Isso equivale a 75%.','Divide the part by the total and multiply by 100. With three deliveries, 3 ÷ 4 = 0.75. That’s 75%.')
 case 1:return head('Chegou no último dia. Conta?','Does delivery on the due date count?')+
 text('A Farol promete entregar <b>até</b> a data combinada, inclusive. Compare as duas datas de cada pedido.','Farol promises delivery <b>by</b> the due date, including that day. Compare the dates for each order.')+
 table([orderLabel(),t('Prazo','Due'),t('Entrega','Delivery')],[orders[0],orders[3]].map(o=>[o.order_id,day(o.due_on),day(o.delivered_on)]))+
 question('q41',t('Qual pedido cumpriu o prazo?','Which order met the deadline?'),['1001','1004',t('Ambos','Both')],0,t(['O 1001 chegou no dia combinado. O 1004 chegou um dia depois.','O prazo do 1004 era dia 4. A entrega foi no dia 5.','Os dois chegaram, mas só o 1001 chegou até a data prometida.'],['1001 arrived on the agreed date. 1004 arrived a day late.','1004 was due on the 4th and arrived on the 5th.','Both arrived, but only 1001 met the deadline.']))+
 note('Neste relatório, a entrega precisa estar registrada até o fim de 08/02/2026. Um pedido em aberto com prazo vencido não é uma entrega atrasada já realizada.','Deliveries must be recorded by the end of February 8, 2026. An overdue open order is different from a completed late delivery.')
 case 2:return head('Por que a loja tem três taxas?','Why does the store have three rates?')+
 text('A loja chama de <b>válidos</b> os pedidos que não foram cancelados. O grupo que usamos como total é a <b>base</b> da taxa. Troque a pergunta e acompanhe os pedidos 1007 e 1008.','All orders except cancellations are <b>eligible</b>. The group we use as the total is the <b>base</b> for the rate. Change the question and follow orders 1007 and 1008.')+
 pick('rate',t(['Quantos chegaram?','Dos que chegaram, quantos vieram no prazo?','Do total válido, quantos vieram no prazo?'],['How many arrived?','Of deliveries, how many were on time?','Of all eligible orders, how many were on time?']))+pool()+
 note(['Cinco entregues entre sete pedidos válidos. Aqui só importa se chegaram.','Quatro das cinco entregas chegaram no prazo. O 1004 chegou tarde. Os dois abertos ficam de fora.','Os dois abertos voltaram à base. Continuam quatro entregas no prazo, agora em sete pedidos.'][S.rate??0],['Five deliveries out of seven eligible orders. Only delivery matters here.','Four out of five deliveries were on time. 1004 arrived late. Both open orders are excluded.','Both open orders are back in the base. There are still four on-time deliveries, now out of seven orders.'][S.rate??0])
 case 3:return head('Dá para tirar a média das duas taxas?','Can we average two rates?')+
 table(t(['Turma','Entregaram o trabalho','Taxa'],['Class','Submitted','Rate']),[['A','1 / 1','100%'],['B','1 / 3',pct(1,3)]])+
 question('q43',t('Qual foi a porcentagem de entregas entre os quatro estudantes?','What percentage of the four students submitted their work?'),['50%',pct(2,3),'100%'],0,t(['Some as pessoas. São duas entregas para quatro estudantes, ou 50%.','Essa média dá o mesmo peso às duas turmas, embora B tenha três vezes mais gente.','Só na turma A todos entregaram. Veja a turma B também.'],['Count people. Two submissions out of four students is 50%.','Averaging rates gives equal weight to both classes, though B has three times as many students.','Only class A had perfect participation. Include B too.']))+
 note('Guarde quantos estudantes entregaram a atividade e quantos havia em cada turma. Se ninguém estiver nas duas turmas, some as entregas e divida pelo total de estudantes.','Keep both counts for each class. How many students turned in the assignment? How many were enrolled? If the classes share no students, divide all submissions by total enrollment.')
 }
 }
 function waits(values,marked=-1){
 const max=Math.max(...values)
 return '<div class="waits">'+values.map((v,j)=>`<div class="${j===marked?'marked':''}"><span>${j+1}º</span><div><i style="width:${v/max*100}%"></i></div><b>${v} min</b></div>`.replace('º',lang?'':'º')).join('')+'</div>'
 }
 function lesson5(i){
 const last=S.slow??42, v=[1,2,2,3,last], avg=(8+last)/5
 switch(i){
 case 0:return head('Quanto tempo o cliente esperou?','How long did customers wait?')+
 text('Cinco pessoas ligaram para a loja. Os tempos de espera foram 3, 42, 2, 1 e 2 minutos. Coloque os tempos em ordem.','Five people called the store. They waited 3, 42, 2, 1 and 2 minutes. Put the times in order.')+
 pick('sort',t(['Ordem das ligações','Do menor para o maior'],['Call order','Shortest first']))+waits(S.sort?[1,2,2,3,42]:[3,42,2,1,2],S.sort?2:-1)+
 note(S.sort?'O terceiro valor, 2 minutos, fica no meio. Essa é a mediana. Há duas posições antes dele e duas depois.':'Quatro pessoas esperaram até três minutos. Uma ficou na linha por 42. Esse retrato de como os tempos se espalham é a <b>distribuição</b> das esperas.',S.sort?'The third value, 2 minutes, sits in the middle. That’s the median. Two positions come before it and two after.':'Four people waited at most three minutes. One waited 42. This pattern of how the times spread out is the <b>distribution</b> of waits.')+
 more(t('E com quatro pessoas?','What about four people?'),text('Em 1, 2, 4, 9, os dois tempos do meio são 2 e 4. A mediana é (2 + 4) ÷ 2 = 3 minutos.','For 1, 2, 4, 9 the two middle times are 2 and 4. The median is (2 + 4) ÷ 2 = 3 minutes.'))
 case 1:return head('Uma ligação muda a média de todo mundo','One call changes the average')+
 text('Mantenha as quatro esperas curtas. Arraste o controle de 42 até 92 minutos e acompanhe a média e a mediana.','Keep the four short waits fixed. Move the slider from 42 to 92 minutes and watch the mean and median.')+
 `<label class="slider">${t('Espera mais longa','Longest wait')} <output id="mins" for="slow">${last} min</output><input type="range" min="42" max="92" step="5" value="${last}" id="slow"></label><div id="stats" aria-live="polite"><div class="pair"><div>${t('Média','Mean')}<b>${avg} min</b>(8 + ${last}) ÷ 5</div><div>${t('Mediana','Median')}<b>2 min</b>1 · 2 · <mark>2</mark> · 3 · ${last}</div></div></div>`+
 text('As quatro esperas curtas somam 8 minutos. Junte a espera mais longa e divida o total pelas cinco pessoas para obter a <b>média</b>. Agora fica mais fácil entender o controle. Cada 5 minutos a mais para uma pessoa acrescentam 1 minuto à média das cinco.','The four short waits add up to 8 minutes. Add the longest wait and divide by five callers to get the <b>mean</b>. That’s why moving the slider by 5 minutes for one caller raises the mean by just 1 minute.')+
 note('Esse valor tão distante dos outros é um <b>valor extremo</b>. Confira se houve erro de registro antes de decidir o que fazer com ele. Alguém pode ter esperado mesmo.','A value far from the others is an <b>outlier</b>. Check for a recording error before deciding what to do. Someone may really have waited that long.')
 case 2:{
 const list=S.ten?[1,2,2,3,3,4,4,6,8,42]:[1,2,2,3,42],rank=Math.ceil(.9*list.length)
 return head('E quem ficou mais tempo na fila?','What about the longer waits?')+
 text('O <b>percentil 90</b>, ou P90, é um limite que cobre pelo menos 90% das esperas neste cálculo. Ordene os tempos, multiplique a quantidade por 0,9 e arredonde a posição para cima.','Here the <b>90th percentile</b>, or P90, is a cutoff covering at least 90% of waits. Sort the times, multiply the count by 0.9 and round the position up.')+
 pick('ten',t(['5 ligações','10 ligações'],['5 calls','10 calls']))+waits(list,rank-1)+
 note(`${S.ten?'10 × 0,9 = 9':'5 × 0,9 = 4,5, que sobe para 5'}. Na posição ${rank}, o P90 é <b>${list[rank-1]} minutos</b>.`,`${S.ten?'10 × 0.9 = 9':'5 × 0.9 = 4.5, rounded up to 5'}. At position ${rank}, P90 is <b>${list[rank-1]} minutes</b>.`)+
 more(t('Por que minha planilha deu outro valor?','Why does my spreadsheet disagree?'),text('Aqui, conte as posições a partir de 1. Se a conta der 4,5, use a 5ª posição. Algumas planilhas estimam um valor entre duas observações. Confira qual método a função usa antes de comparar os resultados.','Here, positions start at 1. If the calculation gives 4.5, use the fifth value. Some spreadsheets estimate a value between two observations. Check which method the function uses before comparing results.'))
 }
 case 3:return head('O que você diria a quem vai ligar?','What would you tell the next caller?')+
 text('Volte às cinco esperas de 1, 2, 2, 3 e 42 minutos.','Go back to the five waits of 1, 2, 2, 3 and 42 minutes.')+
 question('q53',t('Qual frase descreve melhor o que aconteceu?','Which sentence best describes what happened?'),t(['Todo mundo esperou uns 10 minutos.','Quatro esperaram até 3 minutos. Uma pessoa esperou 42.','Ninguém esperou mais de 2 minutos.'],['Everyone waited about 10 minutes.','Four waited up to 3 minutes. One waited 42.','No one waited more than 2 minutes.']),1,t(['A média é 10, mas ninguém esperou esse tempo.','Você mostrou o caso mais comum e o mais demorado. Com cinco ligações, o P90 ainda coincide com o maior tempo.','A mediana é 2. Duas pessoas esperaram mais.'],['The mean is 10, but no one waited 10 minutes.','You showed both typical waits and the longest. With five calls, P90 still equals the maximum.','The median is 2. Two people waited longer.']))+
 question('q54',t('Quantos minutos de espera a equipe acumulou?','How much total waiting time was there?'),['10','50'],1,t(['10 é a média por pessoa. Multiplique pelas cinco pessoas.','Some os tempos ou multiplique a média de 10 por 5.'],['10 is the mean per person. Multiply it by five.','Sum the waits or multiply the mean of 10 by 5.']))
 }
 }


 function lesson6(i){
 switch(i){
 case 0:return head('Entregamos tudo mesmo?','Did we deliver everything?')+
 text('Uma colega abriu o arquivo em ordem de compra e conferiu só as quatro primeiras linhas. Compare esse recorte com o restante. O cancelado fica fora da conta.','A colleague checked only the first four rows in purchase order. Compare that slice with the rest. Canceled orders are excluded.')+
 pick('subset',t(['Primeiras 4','Últimas 4','Todas','Escolher pedidos'],['First 4','Last 4','All','Pick orders']))+
 (S.subset===3?text('Toque nos pedidos para incluir ou retirar. O 1003 continua excluído pela regra da loja.','Select orders to include or remove them. Store policy still excludes 1003.'):'')+pool(true)+
 note('Uma <b>amostra</b> é a parte que observamos. O conjunto que queremos conhecer é a <b>população</b>. Aqui queremos falar de todos os pedidos válidos do arquivo.','A <b>sample</b> is the part we observe. The <b>population</b> is the group we want to describe. Here that means all eligible orders in this file.')
 case 1:return head('Quem ficou de fora?','Who got left out?')+
 table(t(['Pedidos','Datas da compra','Entregues'],['Orders','Purchase dates','Delivered']),[['1001–1004',t('30/01 a 01/02','Jan 30 to Feb 1'),'3 / 3'],['1005–1008',t('01/02 a 04/02','Feb 1 to Feb 4'),'2 / 4']])+
 text('Imagine que seu pedido entrou hoje e o meu, na semana passada. Qual teve mais tempo para chegar até a data de corte? Como o arquivo começa pelos pedidos antigos, conferir só o começo favorece esse grupo. É um exemplo de <b>viés de seleção</b>.','Your order came in today and mine came in last week. Which had more time to arrive by the cutoff? The file starts with the oldest orders, so checking just the first rows favors that group. That’s <b>selection bias</b>.')+
 question('q61',t('O que esses números permitem dizer?','What do these numbers support?'),t(['O entregador piorou.','Os quatro últimos têm duas entregas registradas.'],['The courier got worse.','The last four have two recorded deliveries.']),1,t(['Faltam dados sobre a transportadora, as rotas e os prazos. Só observamos uma diferença.','Podemos descrever a diferença. Para explicar a causa, precisaríamos investigar outras possibilidades.'],['We lack carrier, route and deadline data. We only observed a difference.','We can describe a difference. To explain its cause, we would need to investigate alternatives.']))
 case 2:return head('Como escolher 40 pedidos entre 400?','How would you pick 40 orders out of 400?')+
 text('Imagine outro mês da Farol. A loja 007 teve 300 pedidos válidos. A loja 7 teve 100. Queremos estimar a taxa de entrega da rede, cobrindo as quatro semanas.','Imagine another month at Farol. Store 007 had 300 eligible orders. Store 7 had 100. We want to estimate the overall delivery rate across four weeks.')+
 pick('plan',t(['40 da loja 007','20 de cada','30 e 10'],['40 from 007','20 each','30 and 10']))+
 meter([40,20,30][S.plan??0],40)+
 text('A loja 007 recebeu 300 dos 400 pedidos do mês, ou 75%. A barra mostra a parcela dessa loja na amostra. O que acontece com a barra quando você escolhe a mesma quantidade de cada loja?','Store 007 handled 300 of the month’s 400 orders, or 75%. The bar shows its share of the sample. What happens to the bar when you take the same number from each store?')+
 note(['Faltam os pedidos da loja 7. Aumentar a amostra só na 007 não corrige isso.','Cada loja ganhou metade da amostra. Para estimar a rede, dê peso de 75% à taxa da 007 e de 25% à outra.','A proporção das lojas foi mantida. Distribua as vagas de cada loja pelas semanas conforme o volume e sorteie dentro de cada grupo.'][S.plan??0],['Store 7 is missing. More orders from 007 alone will not fix this.','Each store got half the sample. To estimate the network rate, weight 007 at 75% and the other at 25%.','The store shares match. Allocate each store’s slots to weeks by volume and randomly draw from each group.'][S.plan??0])+
 more(t('Como fazer o sorteio na prática?','How would I draw the sample?'),text('Separe os pedidos por loja e semana, atribua um número aleatório a cada um e guarde os números. Ordene cada grupo pelo sorteio e pegue a quantidade planejada, sem repetir pedidos.','Group orders by store and week. Assign and save a random number for each order. Sort each group by that number and take the planned count without repeats.'))
 case 3:return head('Quem respondeu à pesquisa?','Who answered the survey?')+
 text('Uma escola enviou um formulário apenas a quem terminou o curso. Das 20 pessoas que responderam, 18 gostaram das aulas. Houve 80 matrículas.','A school sent a survey only to course finishers. Of 20 respondents, 18 liked the classes. There were 80 enrollments.')+
 question('q63',t('Qual frase cabe no relatório?','Which statement belongs in the report?'),t(['90% dos matriculados gostaram.','90% dos respondentes gostaram.','Só 18 pessoas gostaram.'],['90% of enrollees liked it.','90% of respondents liked it.','Only 18 people liked it.']),1,t(['Não sabemos o que pensam as outras 60 pessoas.','18 de 20 é 90%. Indique também quem recebeu o convite.','Outras pessoas podem ter gostado sem responder.'],['We do not know what the other 60 think.','18 out of 20 is 90%. Say who was invited too.','Others may have liked it without responding.']))+
 note('Para ouvir também quem saiu no meio, convide pessoas de ambos os grupos. Registre quantas responderam em cada grupo. A falta de resposta ainda pode afetar o resultado.','Invite people who left early as well as finishers. Record response counts for each group. Nonresponse may still affect the result.')
 }
 }
 const cutoff=()=>t('Fim de 08/02/2026','End of February 8, 2026')
 function fractions(after){
 const start=after?4:0, vals=after?[4,6,4,7]:[4,5,4,7],check=after?'after':'before'
 const field=i=>`<input data-field="f${start+i}" data-check="${check}" inputmode="numeric" pattern="[0-9]*" maxlength="2" value="${escape(S['f'+(start+i)])}" aria-label="${(i%2?t('Total','Total'):t('No prazo','On time'))+' · '+labels[Math.floor(i/2)]}">`
 const labels=t(['Entre os entregues','Entre todos os válidos'],['Among deliveries','Among all eligible orders'])
 return text('Digite a quantidade que chegou no prazo à esquerda e o total de cada grupo à direita.','Enter the on-time count on the left and each group’s total on the right.')+
 labels.map((x,j)=>{
 const i=2*j, ok=r=>String(S['f'+(start+r)])===String(vals[r])
 return `<div class="fraction"><div><b>${x}</b><span>${field(i)} / ${field(i+1)}</span></div>${S[check]?result(ok(i)&&ok(i+1),!ok(i)?t('Conte só quem chegou até o dia prometido.','Count only orders delivered by the due date.'):!ok(i+1)?(j?t('Retire apenas o cancelado dos oito pedidos.','Exclude only the cancellation from the eight orders.'):t('Conte todas as entregas, mesmo as atrasadas.','Count all deliveries, including late ones.')):vals[i]+' ÷ '+vals[i+1]+' ≈ '+pct(vals[i],vals[i+1])):''}</div>`
 }).join('')+`<button class="action" data-checknow="${check}">${t('Verificar cálculos','Check calculations')}</button>`
 }
 const sampleNote=()=>t('Os 80% consideram só as cinco entregas. Quatro chegaram no prazo. Dos sete pedidos válidos, dois ainda estavam em aberto, então a taxa no prazo sobre o total era 57,1%. Na simulação, o 1007 chegou tarde. A primeira taxa caiu para 66,7% e a segunda ficou em 57,1%.','The 80% covers only the five deliveries. Four were on time. Two of seven eligible orders were still open, so the overall on-time rate was 57.1%. In the simulation, 1007 arrived late. The first rate fell to 66.7% and the second stayed at 57.1%.')
 function transfer(){
 const [a,b]=[S.totalHits,S.totalBase]
 const input=(key,label)=>`<input inputmode="numeric" data-field="${key}" data-check="transferCheck" maxlength="2" aria-label="${label}" value="${escape(S[key])}">`
 const ok=a==='12'&&b==='15'
 return `<section class="brief"><div class="kicker">${t('Desafio sem roteiro','Independent challenge')}</div>
 <h2>${t('Posso mandar esse número para a diretoria?','Can I send this number to management?')}</h2>
 <blockquote>${fieldCases[0][lang]}</blockquote>
 <div class="fraction"><div><b>${t('No prazo / entregues','On time / delivered')}</b><span>${input('totalHits',t('No prazo','On time'))} / ${input('totalBase',t('Entregues','Delivered'))}</span></div></div>
 <label class="msg">${t('Sua resposta à gerente','Your reply to the manager')}<textarea rows="3" maxlength="800" data-field="manager${lang}">${escape(S['manager'+lang])}</textarea></label>
 <button class="action" data-checknow="transferCheck">${t('Verificar valores','Check values')}</button>
 ${S.transferCheck?result(ok,ok?fieldCases[0][2+lang]:t('Cada entrega tem o mesmo peso. Conte as entregas das duas lojas antes de calcular a porcentagem.','Each delivery has equal weight. Count the deliveries from both stores before calculating the percentage.')):''}
 ${more(t('Ver explicação','View explanation'),'<p>'+fieldCases[0][2+lang]+'</p>')}</section>`
 }
 function project(i){
 switch(i){
 case 0:return head('Os 80% incluem quem ainda está esperando?','Does the 80% include people still waiting?')+
 text('A Farol anunciou que 80% das entregas chegaram no prazo. A direção quer saber se a conta inclui quem ainda está esperando. Confira os oito pedidos e escreva uma resposta. No fim, você poderá baixar uma ficha com suas contas e a mensagem.','Farol says 80% of deliveries arrived on time. Management wants to know whether that figure includes customers still waiting. Check all eight orders and draft a reply. You can download your calculations and message together at the end.')+
 note('Use o fim de 08/02/2026 como corte. Marque os cancelados primeiro. Para os demais, o traço indica pedido em aberto. A entrega no último dia ainda vale.','Use the end of February 8, 2026 as your cutoff. Mark cancellations first. For the rest a dash means open. Delivery on the due date counts.')+classify(true)
 case 1:return head('Faça as duas contas','Calculate both rates')+
 text('O número de entregas no prazo será o mesmo nas duas. No primeiro total, conte os pedidos que chegaram. No segundo, conte todos, menos o cancelado.','The number of on-time deliveries stays the same. The group you compare them with changes.')+
 more(t('Rever os oito pedidos','Review the eight orders'),table([orderLabel(),t('Situação no corte','Status at cutoff')],orders.map(o=>[o.order_id,names()[status(o)]])))+fractions(false)
 case 2:return head('E se o pedido 1007 tivesse chegado no dia 8?','What if order 1007 had arrived on the 8th?')+
 text('Simule a mudança em uma cópia. O prazo era dia 6. Compare o registro original com o novo antes de refazer as contas.','Try the change in a copy. The due date was the 6th. Compare the original and the updated order before recalculating.')+
 pick('simulate',t(['Original','Registrar entrega em 08/02'],['Original','Record delivery on Feb 8']))+
 table([orderLabel(),t('Prazo','Due'),t('Entrega','Delivered'),t('Situação','Status')],[[1007,day(orders[6].due_on),S.simulate?day('2026-02-08'):'—',names()[S.simulate?3:1]]])+
 (S.simulate?fractions(true):note('O 1007 está em aberto e já faz parte dos pedidos válidos. Registre a entrega para calcular o novo resultado.','1007 is open and already eligible. Record the delivery to work out the new rates.'))
 case 3:return head('Escreva para a direção','Write to management')+
 text('Escreva três ou quatro frases para a gerente. A que grupo de pedidos os 80% se referem? Explique quais pedidos ficaram de fora e o que mudou na simulação.','Write three or four sentences to the manager. Which group does the 80% describe? Explain which orders you left out and what changed in the simulation.')+
 `<label class="msg">${t('Sua mensagem','Your message')}<textarea rows="5" maxlength="1800" data-field="message${lang}" placeholder="${t('Os 80% consideram…','The 80% covers…')}">${escape(S['message'+lang])}</textarea></label>`+
 more(t('Ver exemplo de resposta','View sample answer'),'<p>'+sampleNote()+'</p>'+text('O texto é para você revisar. A página confere os números dos exercícios, mas a clareza da mensagem fica a seu critério.','Review your own writing. The page checks the exercise numbers. You decide whether the message is clear.'))+
 transfer()+text('A ficha guarda suas respostas, inclusive as que você ainda quer rever. Confira antes de entregar.','Your sheet keeps your own answers, even those you still want to review. Check them before handing it in.')+
 `<div class="audit">${[orders.every(o=>Number(S['pj'+o.order_id])===status(o)),...[0,4].map((offset,j)=>[4,j?6:5,4,7].every((x,k)=>String(x)===S['f'+(offset+k)]))].map((ok,j)=>`<button data-stage="${j}">${steps(6)[j]} · ${ok?t('Confere ✓','Correct ✓'):t('Revisar →','Review →')}</button>`).join('')}</div>`+
 `<button class="action" data-export>${t('Baixar ficha','Download worksheet')} ↓</button>`
 }
 }
 function download(){
 const missing=t('[revisar]','[review]')
 const lines=[t('Qual é a taxa de entregas no prazo?', 'What is the on-time delivery rate?'),cutoff(),t('Fonte: orders.csv · Campos: order_id, canceled, due_on, delivered_on','Source: orders.csv · Fields: order_id, canceled, due_on, delivered_on'),t('Exclua cancelados. Vale entregar no último dia do prazo.','Exclude cancellations. Delivery on the due date counts.'),'',...orders.map(o=>o.order_id+' · '+(names()[S['pj'+o.order_id]]||missing))]
 for(let i=0;i<8;i+=2){
 if(i%4===0)lines.push('',i===0?t('Original','Original'):t('Simulação · 1007 entregue em 08/02','Simulation · 1007 delivered on February 8'))
 const a=S['f'+i],b=S['f'+(i+1)]
 lines.push((i%4?t('Todos os válidos','All eligible'):t('Entre entregues','Among deliveries'))+' · '+(a||missing)+' / '+(b||missing)+' · '+(a&&b?pct(+a,+b):missing))
 }
 lines.push('',t('Mensagem','Message'),S['message'+lang]?.trim()||missing)
 lines.push('',fieldCases[0][lang],(S.totalHits||missing)+' / '+(S.totalBase||missing),S['manager'+lang]?.trim()||missing)
 const link=document.createElement('a')
 link.download=t('farol-minha-ficha.txt','farol-worksheet.txt')
 link.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }


 const lessons=[lesson1,lesson2,lesson3,lesson4,lesson5,lesson6,project]
 function titles(){return units.map(u=>unitText(u)[0])}
 function steps(n){return t([
 ['Compras','Tabela','Soma','Cinema'],['Códigos','Unidades','Chaves','Partida'],['Frete','Entrega','Pedidos','Notas'],['Fração','Prazo','Taxas','Turmas'],['Mediana','Média','P90','Análise'],['Amostra','Viés','Sorteio','Pesquisa'],['Pedidos','Taxas','Simulação','Relato']
 ],[
 ['Receipts','Rows','Totals','Cinema'],['Codes','Units','Keys','Match'],['Shipping','Delivery','Orders','Grades'],['Fraction','Due date','Rates','Classes'],['Median','Mean','P90','Analysis'],['Sample','Bias','Draw','Survey'],['Orders','Rates','Scenario','Reply']
 ])[n]}
 const areaName=()=>t('Primeiros passos com dados','First steps with data')

 const topics=[
 'granularidade grain linha coluna comprovante pedido item duplicar soma recibo receipt row column',
 'tipo unidade chave composta código composite key data type unit zeros 007',
 'ausência cancelamento NULL missing valor vazio em aberto frete zero cutoff corte',
 'taxa proporção porcentagem denominador numerador rate percentage denominator numerator',
 'distribuição média mediana percentil P90 valor extremo distribution mean median percentile outlier',
 'amostra viés de seleção inferência população seleção aleatória sample selection bias population inference',
 'projeto ficha métrica pontualidade farol 80% metric delivery rate worksheet project'
 ]
 function recall(n){
 const checks=[
 ['Amanhã a loja vende dois livros no mesmo pedido. Quantas linhas vão aparecer em cada arquivo?', 'Em pedidos, uma linha. Em itens, depende da regra do caixa. Ele pode registrar uma linha com quantidade 2 ou duas linhas com quantidade 1. Veja como o sistema registra unidades iguais.', 'Tomorrow the store sells two copies of a book in one order. How many rows will each file have?', 'One order row. The register may create one item row with quantity 2 or two rows with quantity 1. Check how it records repeated units.'],
 ['Posso somar todas as colunas que só têm dígitos?', 'Pergunte primeiro o que o número representa. Somar preços na mesma moeda pode fazer sentido. Somar números de camisa ou códigos de loja não ajuda a identificar ninguém.', 'Can I add every column made of digits?', 'Ask what the number means. Prices in one currency can add up to sales. Adding jersey numbers or store codes does not identify anyone.'],
 ['O que perguntar quando falta uma data?', 'Esse evento era esperado? Já aconteceu? O registro chegou? No pedido 1003, o cancelamento explica a ausência. No 1007 precisamos acompanhar a entrega.', 'What should I ask about a missing date?', 'Was this event expected? Has it happened? Was it recorded? Cancellation explains the blank for 1003. Order 1007 still needs follow-up.'],
 ['Como eu apresentaria uma taxa a outra pessoa?', 'Diga a parte, o total e a data. Por exemplo, até 8 de fevereiro, quatro das cinco entregas da Farol chegaram no prazo. Assim outra pessoa consegue refazer a conta.', 'How would I explain a rate to someone else?', 'Give the part, the total and the date. For example, by February 8 four of Farol’s five deliveries were on time. Someone else can now repeat the calculation.'],
 ['Qual medida eu usaria para acompanhar a fila?', 'Para falar do meio da fila, use a mediana. Para acompanhar esperas longas, veja o P90 e quantas ligações entraram na conta. Com poucos dados, mostre também os valores individuais.', 'Which measure would I track for the queue?', 'Use the median for the middle wait. For long waits, report P90 and the call count. With few observations, also show individual times.'],
 ['Uma amostra maior sempre resolve?', 'Ouvir mais pessoas que concluíram o curso ainda deixa de fora quem saiu antes. Verifique quem teve chance de participar antes de decidir quantas respostas precisa.', 'Does a larger sample always help?', 'More responses from course finishers still exclude people who dropped out. Check who has a chance to participate before deciding on sample size.']
 ][n]
 return more(checks[lang*2],'<p>'+checks[lang*2+1]+'</p>')
 }
 function page(key,crumbs){
 const n=units.findIndex(u=>u.id===key), step=S['stage'+key]??0, labels=steps(n)
 const nextLabel=key==='P01'?t('Continuar com Python','Continue to Python'):units[n+1]?.id.startsWith('P')?t('Começar o projeto','Start the project'):titles()[n+1]
 const {nav,tabs:trail,prev:back,next}=LessonNav.controls(key,units,labels,step,{step:'stage',titles:titles(),nextLabel})
 return crumbs+`<div class="study farol" data-lesson="${key}" style="--tone:var(--tone1)">
 <aside>${coast()}<div class="sideTitle">${areaName()}</div><div class="unit-index">${nav}</div><a class="mapLink" href="${url('map')}/area-data">${t('Ver no mapa','Show on map')} ↗</a></aside>
 <article><div class="kicker">${n===6?t('Projeto','Project'):t('Aula','Lesson')} ${key}</div><h1 tabindex="-1">${titles()[n]}</h1>
 <div class="pathway" role="group" aria-label="${t('Partes da aula','Lesson sections')}">${trail}</div>
 <section class="activity">${lessons[n](step)}${step===3&&n<6?recall(n):""}</section>
 <div class="travel">${back}${next}</div>
 ${more(t('Arquivos da loja para praticar fora do site','Store files for offline practice'),text('Os dados da Farol são fictícios. Você pode fazer tudo aqui ou abrir os arquivos em um editor de texto. Em um CSV, cada linha é um registro e, nestes arquivos, a vírgula separa as colunas. Se usar uma planilha, importe <code>store_id</code> como texto.','Farol data is fictional. Work here or open the files in a text editor. Each CSV line is a record. In these files, commas separate columns. If using a spreadsheet, import <code>store_id</code> as text.')+'<div class="downloads"><a download href="caso/orders.csv">↓ orders.csv</a><a download href="caso/items.csv">↓ items.csv</a></div>')}
 <div class="saved">${Learning.labNotice(storage)}</div></article></div>`
 }
 document.addEventListener('click',e=>{
 const root=e.target.closest('.farol[data-lesson]'), b=e.target.closest('button')
 if(!root||!b)return
 const key=root.dataset.lesson,d=b.dataset
 if('export' in d)return download()
 if('stage' in d)S['stage'+key]=+d.stage
 else if('set' in d)S[d.set]=+d.num
 else if('sample' in d)S['inc'+d.sample]=!S['inc'+d.sample]
 else if('checknow' in d)S[d.checknow]=true
 else return
 const pos=b.getBoundingClientRect().top
 const selector='set' in d?`[data-set="${d.set}"][data-num="${d.num}"]`:'sample' in d?`[data-sample="${d.sample}"]`:`[data-checknow="${d.checknow}"]`
 const expanded=[...root.querySelectorAll('details')].filter(x=>x.open).map(x=>x.querySelector('summary').textContent)
 save()
 root.outerHTML=page(key,'')
 const newRoot=document.querySelector('.farol')
 if(d.set?.startsWith('q')){
  const question=newRoot.querySelector(selector)?.closest('.ask')
  Learning.assess(key,d.set)(question?.dataset.valid==='true')
 }
 if(d.checknow==='groupCheck')Learning.assess(key,d.checknow)(orders.every(o=>Number(S['group'+o.order_id])===Math.min(2,status(o))))
 if(d.checknow&&key==='P01')reviewProject()
 if('stage' in d){
 const h=newRoot.querySelector('h1')
 h.focus({preventScroll:true});newRoot.querySelector('.kicker').scrollIntoView({block:'start'})
 }else{
 newRoot.querySelectorAll('details').forEach(x=>x.open=expanded.includes(x.querySelector('summary').textContent))
 const active=newRoot.querySelector(selector)
 if(active){active.focus({preventScroll:true});window.scrollBy(0,active.getBoundingClientRect().top-pos)}
 if('checknow' in d)newRoot.querySelector('.reason')?.scrollIntoView({block:'nearest'})
 if(d.set?.startsWith('q'))active?.closest('.ask').querySelector('.reason')?.scrollIntoView({block:'nearest'})
 }
 })
 function reviewProject(){
  const valid=orders.every(o=>Number(S['pj'+o.order_id])===status(o))&&
    [4,5,4,7,4,6,4,7].every((v,i)=>S['f'+i]===String(v))&&S.transferCheck&&
    S.totalHits==='12'&&S.totalBase==='15'&&S['manager'+lang]?.trim()&&S['message'+lang]?.trim()
  Learning.assess('P01','delivery')(!!valid)
 }
 document.addEventListener('input',e=>{
 const el=e.target
 if(!el.closest('.farol'))return
 if(el.id==='slow'){
 S.slow=+el.value
 document.getElementById('mins').textContent=el.value+' min'
 const tmp=document.createElement('div')
 tmp.innerHTML=lesson5(1)
 document.getElementById('stats').innerHTML=tmp.querySelector('#stats').innerHTML
 }else if(el.dataset.field){
 if(el.tagName==='INPUT')el.value=el.value.replace(/\D/g,'')
 S[el.dataset.field]=el.value
 if(el.dataset.check){
 S[el.dataset.check]=false
 el.closest('.activity').querySelectorAll('.reason').forEach(x=>x.remove())
 el.parentElement.querySelector('small')?.remove()
 }
 }else return
 save()
 if(el.closest('.farol').dataset.lesson==='P01'&&el.tagName==='TEXTAREA')reviewProject()
 })
 return {page,topics}
})()

