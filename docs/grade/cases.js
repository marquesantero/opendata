// Synthetic, reproducible samples. A case number identifies the same rows in both languages.
const ReviewCases=(()=>{
 const count=12
 const headers={
  loan_id:'Empréstimo',branch:'Unidade',reader_id:'Leitor',state:'Estado',
  id:'ID',order_id:'Pedido',item:'Item',amount:'Valor',canceled:'Cancelado',on_time:'No prazo',delivered:'Entregue',
  store:'Loja',month:'Mês',sale:'Venda',paid:'Pago',batch:'Lote',checksum:'Conteúdo',
  version:'Versão',op:'Operação',bank:'Extrato',report:'Relatório',people:'Pessoas',offset:'Offset',
  committed:'Gravado',plan:'Plano',workers:'Workers',minutes:'Minutos',seconds:'Segundos',cost:'Custo',
  delay_min:'Atraso (min)',retention_h:'Histórico (h)'
 }
 const heading=key=>lang?key.replaceAll('_',' ').replace(/\bid\b/g,'ID').replace(/^./,c=>c.toUpperCase()):headers[key]
 function scenario(key,v){
  if(!/^P(0[1-9]|1[0-2])$/.test(key)||!Number.isInteger(v)||v<0||v>=count)throw Error('sample')
  const i=v%4,group=Math.floor(v/4)
  const a=[42,28,53,36,75,19,63,81,37,95,21,66][v],b=[19,11,27,14,25,8,31,47,12,62,15,10][v]
  const d=[4,6,8,3,7,2,5,9,3,8,4,6][v],x=301+v*17,y=x+1,z=x+2
  const money=n=>CaseFormat.money(n,lang)
  function make(title,story,columns,rows,ask,expected,options,choice,prompt,partial,why,hint,link){
   return {key,v,title,story,columns:columns.split(' '),rows,ask,expected,options,choice,prompt,partial,why,hint,link}
  }
  const total=t('Qual é o total válido?','What is the valid total?')
  const release=t('Publicar','Publish'),hold=t('Suspender a publicação','Hold publication')
  const noPlan=t('Nenhum plano atende','No plan fits')
  switch(key){
   case 'P01':{
    const n=4+group*2,good=[n-1,n/2,0,n][i],delivered=i===2?0:n
    const rows=Array.from({length:n+2},(_,j)=>[x+j,+(j<delivered),j<delivered?+(j<good):null,+(j===n+1)])
    return make(t('Dá para prometer pontualidade?','Can we promise on-time delivery?'),
     t('A loja promete entregar pelo menos 75% no prazo. Use só pedidos entregues e não cancelados. 1 significa sim, 0 significa não. Um traço indica que ainda não sabemos.','The store promises at least 75% on time. Count only delivered, noncanceled orders. 1 means yes, 0 means no. A dash means we don’t know yet.'),
     'order_id delivered on_time canceled',rows,t('Quantos pedidos chegaram no prazo?','How many deliveries were on time?'),good,
     [t('Meta atingida','Target met'),t('Abaixo da meta','Below target'),t('Sem entregas para avaliar','No deliveries to assess')],!delivered?2:good*4>=3*delivered?0:1,
     t('Quais pedidos entraram na conta? Explique como tratou os pedidos em aberto.','Who counts? Explain how you handled open orders.'),
     t('Contei os pedidos que chegaram.','I counted the orders that arrived.'),
     delivered?t(`Foram ${good} de ${delivered}. Comparei ${good} × 4 com ${delivered} × 3 para decidir sem arredondar. Excluí o pedido em aberto e o cancelado.`,`${good} out of ${delivered} were on time. I compared ${good} × 4 with ${delivered} × 3 to avoid rounding. I excluded the open and canceled orders.`):
      t('Não houve entrega. O numerador é zero, mas o denominador também. Espero a primeira entrega antes de divulgar uma taxa.','No orders were delivered. Both numerator and denominator are zero. I’ll wait for the first delivery before reporting a rate.'),
     t('Conte primeiro as entregas. Sem nenhuma entrega, a taxa fica indefinida.','Count deliveries first. Without deliveries there is no rate to report.'),'01.04')
   }
   case 'P02':{
    const rows=[[x,a],[y,i===1?null:b],[i===0?z:x,i===2?a:i===3?b:d]]
    return make(t('Uma linha a mais no arquivo','An extra line in the file'),
     t('Cada ID vale uma vez. Separe linhas sem valor. Se um ID tiver dois valores válidos diferentes, isole todas as linhas desse ID. Repetições idênticas contam uma vez.','Each ID counts once. Set aside missing amounts. If an ID has two different valid amounts, isolate every row for that ID. Count identical repeats once.'),
     'id amount',rows,total,[a+b+d,0,a+b,b][i],
     [t('Aceitar tudo','Accept all rows'),t('Remover só a repetição','Remove only the repeat'),t('Isolar os registros com problema','Quarantine the affected records')],[0,2,1,2][i],
     t('Diga quais IDs passam e como você testaria uma segunda leitura.','Which IDs pass? How would you test a second read?'),
     t('Eu removeria duplicatas.','I would remove duplicates.'),
     [t(`Os três IDs são diferentes. Aceito os três e verifico se a releitura mantém ${money(a+b+d)}.`,`All three IDs differ. I accept all three and check that a replay still gives ${money(a+b+d)}.`),
      t(`${y} veio sem valor e ${x} tem dois valores. Isolo os dois IDs e confirmo que a saída continua vazia na segunda leitura.`,`${y} has no amount and ${x} has two values. I quarantine both IDs and verify a second read still returns no rows.`),
      t(`${x} é uma cópia exata. Guardo uma ocorrência e ${y}. Repito a leitura e espero duas linhas.`,`${x} is an exact duplicate. I keep one copy plus ${y}. A replay should still yield two rows.`),
      t(`Os valores de ${x} divergem. Só ${y} passa. A releitura deve manter ${money(b)} até a origem resolver a divergência.`,`The amounts for ${x} disagree. Only ${y} passes. A replay must keep ${money(b)} until the source resolves the conflict.`)][i],
     t('Compare todos os valores do mesmo ID antes de escolher uma linha.','Compare all amounts for an ID before choosing a row.'),'02.05')
   }
   case 'P03':{
    const item=i===1,local=i===2
    const rows=[['A',x,'K',a,0],[local?'B':'A',x,'L',item?b:i===3?b:a,0],['A',y,'M',a,0],['B',z,'N',d,1]]
    return make(t('Duas vendas com o mesmo preço','Two sales at the same price'),
     t('Ignore cancelamentos (1). ','Exclude canceled sales (1). ')+(item?
      t('O valor pertence ao item. Cada item aparece uma vez.','The amount belongs to the item. Each item appears once.'):
      t('O valor é o total do pedido, repetido por item. ','Each item repeats the full order amount. ')+(local?t('Cada loja numera seus pedidos.','Each store assigns its own order IDs.'):t('Os IDs valem para toda a rede. Isole um pedido se seus valores divergirem.','Order IDs are global. Quarantine an order if its amounts disagree.'))),
     'store order_id item amount canceled',rows,total,[2*a,2*a+b,3*a,a][i],
     [t('Agrupar só pelo número do pedido','Group by order ID alone'),t('Somar itens','Sum the items'),t('Agrupar por loja e pedido','Group by store and order'),t('Isolar o pedido inconsistente','Quarantine the inconsistent order')],i,
     t('Escolha a regra mais específica. Cite duas linhas e explique o que seria perdido com SUM(DISTINCT amount).','Pick the most specific rule. Cite two rows and explain what SUM(DISTINCT amount) would lose.'),
     t('Retirei as linhas canceladas antes de somar.','I excluded canceled rows before adding the amounts.'),
     [t(`${x} aparece duas vezes, mas ${y} é outra venda de ${money(a)}. Somo cada pedido uma vez. DISTINCT perderia uma venda.`,`${x} appears twice, but ${y} is another sale of ${money(a)}. I count each order once. DISTINCT would drop one sale.`),
      t('K e L têm preços próprios. Somo os três itens ativos. K e M custam o mesmo, mas os dois foram vendidos.','K and L have their own prices. I add all three active items. K and M cost the same, but both sold.'),
      t(`A e B usaram ${x} para vendas diferentes. Com ${y}, são três vendas. Uma soma por preço contaria só uma.`,`A and B used ${x} for separate sales. Including ${y}, that makes three. Summing by price would count one.`),
      t(`K e L discordam sobre ${x}. Separo o pedido inteiro para conferir na origem. Só ${y} entra. DISTINCT misturaria dois totais incompatíveis.`,`K and L disagree about ${x}. I set the whole order aside for a source check. Only ${y} counts. DISTINCT would mix incompatible totals.`)][i],
     t('Antes de somar, descubra se o valor pertence à linha ou ao pedido inteiro.','First decide whether the amount describes a line or the whole order.'),'03.04')
   }
   case 'P04':{
    const rows=[[x,1,i===1?2:1,a],[y,i===2?2:1,1,b],[z,1,i===3?null:1,d]]
    const sales=a+d+(i===2?0:b),cash=b+(i===1?0:a)+(i===3?0:d)
    return make(t('Janeiro em dois relatórios','Two views of January'),
     t('Venda e pagamento usam o mês 1 para janeiro e 2 para fevereiro. O traço indica pagamento em aberto. Compare o valor vendido em janeiro com o recebido em janeiro.','Sale and payment use 1 for January and 2 for February. A dash means unpaid. Compare January sales with January receipts.'),
     'id sale paid amount',rows,t('Qual é a diferença em valor absoluto?','What is the absolute difference?'),Math.abs(sales-cash),
     [t('Valores iguais','Equal amounts'),t('Vendas maiores','Sales are higher'),t('Recebimentos maiores','Receipts are higher')],sales===cash?0:sales>cash?1:2,
     t('Qual data você usaria em cada relatório? Mostre os dois totais.','Which date belongs in each report? Show both totals.'),
     t('Usei o mês da venda para medir as vendas.','I used sale month to measure sales.'),
     t(`Pelo mês da venda obtenho ${money(sales)}. Pelo mês do pagamento obtenho ${money(cash)}. `,`The sale month gives ${money(sales)}. The payment month gives ${money(cash)}. `)+
     [t('Todos os pedidos foram pagos no mês.','All orders were paid that month.'),t(`${x} só entra no caixa em fevereiro.`,`${x} reaches cash in February.`),t(`${y} foi pago antecipadamente, antes da venda de fevereiro.`,`${y} was prepaid before the February sale.`),t(`${z} ainda não entrou no caixa.`,`${z} has not reached cash yet.`)][i],
     t('Filtre cada coluna de mês separadamente.','Filter each month column separately.'),'04.01')
   }
   case 'P05':{
    const rows=[[x,'A',a],[y,'B',b],[i===1?z:x,i===0?'A':'C',i===0?a:i===3?a:d]]
    return make(t('O fornecedor reenviou um arquivo','A supplier resent a file'),
     t('Os dois primeiros lotes já foram gravados. A última linha acaba de chegar. Mesmo lote e mesmo conteúdo indicam replay. Se o conteúdo mudou, preserve a versão gravada até confirmar a correção.','The first two batches were committed. The last row just arrived. Same batch and content means replay. If the content changed, keep the committed version until the correction is confirmed.'),
     'batch checksum amount',rows,t('Quanto fica gravado após a decisão?','How much stays committed after your decision?'),a+b+(i===1?d:0),
     [t('Ignorar o replay','Ignore the replay'),t('Inserir o novo lote','Insert the new batch'),t('Reter a chegada para análise','Hold the incoming file for review')],[0,1,2,2][i],
     t('Qual par de campos você consulta antes de escrever?','Which two fields do you check before writing?'),
     t('Conferi se o número do lote já existia.','I checked whether the batch ID already existed.'),
     [t(`O par ${x}/A já existe. Não gravo de novo.`,`The pair ${x}/A exists. I skip the write.`),t(`${z}/C é novo. Registro o par na mesma transação do lote.`,`${z}/C is new. I record the pair in the batch transaction.`),
      t(`${x} passou de A para C. A diferença de valor não autoriza substituir o lote.`,`${x} changed from A to C. The amount change does not authorize a replacement.`),
      t(`${x} manteve o valor, mas o conteúdo mudou de A para C. Aguardo confirmação do fornecedor.`,`${x} kept its amount, but the content changed from A to C. I wait for supplier confirmation.`)][i],
     t('O valor sozinho não identifica um arquivo.','An amount alone cannot identify a file.'),'05.05')
   }
   case 'P06':{
    const rows=[[x,2,'UPSERT',a],[y,1,'UPSERT',b],[x,1,'UPSERT',a+d],[y,2,'DELETE',null],
     [x,2,'UPSERT',i===2?a+d:a],i===1?[y,3,'UPSERT',d]:i===3?[x,3,'DELETE',null]:[y,1,'UPSERT',b]]
    return make(t('A atualização chegou fora de ordem','An update arrived out of order'),
     t('Leia em ordem de chegada. Vale a maior versão por ID. DELETE cancela a venda até chegar uma versão maior. Isole IDs com versões iguais e conteúdo diferente.','Read in arrival order. Highest version per ID wins. DELETE cancels the sale until a higher version arrives. Quarantine IDs with different payloads at the same version.'),
     'id version op amount',rows,t('Quanto permanece ativo fora da quarentena?','What amount stays active outside quarantine?'),[a,a+d,0,0][i],
     [t(`Manter só ${x}`,`Keep only ${x}`),t('Manter as duas vendas','Keep both sales'),t('Isolar o conflito','Quarantine the conflict'),t('Registrar duas exclusões, sem conflito','Keep two deletions, no conflict')],i,
     t('Quais versões você guarda para impedir que um replay mude o resultado?','Which versions prevent a replay from changing your result?'),
     t('Comparei as versões de cada ID.','I compared versions for each ID.'),
     [t(`Guardo a versão 2 de ambos. A exclusão de ${y} impede que a versão 1 reabra a venda.`,`I keep version 2 for both. The deletion of ${y} stops version 1 from reopening it.`),
      t(`${y} voltou com a versão 3 e vale ${money(d)}. Para ${x}, a versão 2 continua válida.`,`${y} returned at version 3 for ${money(d)}. Version 2 still wins for ${x}.`),
      t(`A versão 2 de ${x} traz dois valores. Peço uma correção à origem e mantenho a exclusão de ${y} na versão 2.`,`Version 2 of ${x} has two amounts. I request a source correction and keep the version 2 deletion of ${y}.`),
      t(`Guardo a exclusão de ${x} na versão 3 e a de ${y} na 2. Não há vendas ativas.`,`I retain the version 3 deletion for ${x} and version 2 deletion for ${y}. No sales remain active.`)][i],
     t('Duas versões iguais podem ser cópias ou um conflito. Compare os conteúdos.','Equal versions may be retries or a conflict. Compare their payloads.'),'06.05')
   }
   case 'P07':{
    const start=100+v*10
    const flags=[[1,1,0,0],[1,1,1,1],[0,1,0,0],[0,0,0,0]][i].concat(Array(group).fill(+(i===1)))
    const rows=flags.map((f,j)=>[start+j,f])
    return make(t('A confirmação se perdeu','A lost acknowledgment'),
     t('O consumidor voltou ao primeiro evento de uma partição. A coluna “Gravado” vale 1 quando o destino já confirmou o evento. O destino aceita gravação por offset sem duplicar. O checkpoint só pode avançar por uma sequência sem lacunas.','The consumer restarted at the first event in a partition. A committed value of 1 means the sink confirmed that event. The sink supports idempotent writes by offset. A checkpoint can only advance across a gap-free sequence.'),
     'offset committed',rows,t('Quantos eventos ainda precisam ser gravados?','How many events still need a write?'),i===1?0:[2,0,3,4][i]+group,
     [t('Retomar do primeiro pendente até o fim','Resume from the first pending event to the end'),t('Apenas confirmar o checkpoint','Only acknowledge the checkpoint'),t('Reparar a lacuna e pular o que já está gravado','Repair the gap and skip committed events'),t('Processar todas as linhas','Process every row')],i,
     t('Quais offsets você grava e quando confirma o próximo?','Which offsets do you write and when do you acknowledge the next one?'),
     t('Conferi os offsets gravados no destino.','I checked the offsets committed at the sink.'),
     [t(`Gravo os offsets de ${start+2} a ${start+3+group}. Os dois primeiros já estão no destino.`,`I write offsets ${start+2} through ${start+3+group}. The first two already exist.`),
      t('O destino confirmou todos os offsets. Não faço outra escrita de dados.','All offsets are committed. I skip data writes.'),
      t(`Falta ${start}. Não posso saltar para ${start+2}. Reparo o primeiro, pulo ${start+1} e gravo os demais.`,`Offset ${start} is missing. I repair it, skip ${start+1} and write the remaining events.`),
      t('Nenhuma gravação foi confirmada. Reprocesso todos por offset.','No writes were confirmed. I replay all events by offset.')][i]+
     t(` Só confirmo ${start+4+group} depois de conferir todos no destino.`,` I acknowledge ${start+4+group} only after verifying every event at the sink.`),
     t('Um offset alto gravado não comprova os anteriores.','A committed high offset tells you nothing about earlier offsets.'),'07.03')
   }
   case 'P08':{
    const limit=[1,1,1,0][i]
    const rows=[[x,a,a+(i===0?0:d)],[y,b,b-(i===2?d:0)],[z,d,d]]
    const errors=[0,1,2,1][i]
    return make(t('Quando o threshold muda','A different threshold'),
     t(`O extrato é a referência. Conte os pedidos divergentes. Com zero erros, publique tudo. ${limit?'Se só um pedido divergir, isole esse pedido e publique os demais. Com dois ou mais erros, bloqueie o lote.':'O threshold é zero. Um único erro bloqueia o lote.'}`,`The statement is authoritative. Count mismatched orders. With zero errors, release everything. ${limit?'If one order differs, quarantine it and release the rest. Block the batch for two or more errors.':'The threshold is zero. One mismatch blocks the batch.'}`),
     'id bank report',rows,t('Quantos pedidos divergem?','How many orders disagree?'),errors,
     [release,t('Isolar e publicar o restante','Quarantine and publish the rest'),hold],errors===0?0:errors<=limit?1:2,
     t('Cite os IDs afetados e explique como o threshold muda a decisão.','Name the affected IDs and explain how the threshold changes the decision.'),
     t('Comparei o relatório com o extrato por pedido.','I compared the report with the bank statement by order.'),
     [t('As três chaves conferem. Publico tudo e guardo o resultado da comparação.','All three keys match. I release the batch and retain the check result.'),
      t(`Só ${x} diverge. Está no limite de um erro. Isolo esse pedido e libero os outros dois com aviso.`,`Only ${x} differs. One error is allowed. I quarantine that order and release the other two with a notice.`),
      t(`${x} e ${y} se compensam no total. Os dois erros excedem o limite de um. Peço a correção antes de liberar.`,`${x} and ${y} cancel out in the total. Two errors exceed the limit of one. I request a fix before release.`),
      t(`Só ${x} diverge. O limite é zero, então aguardo a correção do pedido e refaço a conferência.`,`Only ${x} differs. The threshold is zero, so I wait for a fix and recheck the batch.`)][i],
     t('Compare linha a linha antes de olhar a soma.','Compare individual rows before looking at the total.'),'08.03')
   }
   case 'P09':{
    const minimum=5+group
    const rows=[['A',a,a+([0,3].includes(i)?d:0),minimum],['B',b,b-(i===0?d:0),i===2?minimum-1:minimum+2],['C',a,a,minimum+1]]
    return make(t('Um extrato para o parceiro','A statement for a partner'),
     t(`Use o extrato como referência. Qualquer diferença por loja bloqueia o envio inteiro. Se tudo fechar, envie somente totais de lojas com pelo menos ${minimum} pessoas. O acordo proíbe nomes e o total geral que revelaria uma loja omitida.`,`Use the bank statement as your reference. Any store mismatch blocks the whole export. If all stores match, send only totals for stores with at least ${minimum} people. The agreement excludes names and any grand total that could reveal a suppressed store.`),
     'store bank report people',rows,t('Qual é a soma das diferenças em valor absoluto?','What is the sum of absolute differences?'),[2*d,0,0,d][i],
     [t('Bloquear o envio','Block the export'),t('Enviar os três totais por loja','Send all three store totals'),t('Enviar só os totais de A e C','Send only totals for A and C')],[0,1,2,0][i],
     t('Quais lojas o parceiro pode ver? Cite a regra que você aplicou primeiro.','Which stores may the partner see? Which rule did you apply first?'),
     t('O parceiro não pode receber nomes.','The partner cannot receive names.'),
     [t(`A e B diferem em sentidos opostos. O total esconde ${money(2*d)} em desvios absolutos. Bloqueio tudo e peço reconciliação por loja.`,`A and B differ in opposite directions. The total hides ${money(2*d)} in absolute discrepancies. I block the export and request a store-level reconciliation.`),
      t(`Todas as lojas conferem. A tem exatamente ${minimum} pessoas e também passa. Envio A, B e C sem nomes.`,`Every store matches. A has exactly ${minimum} people and qualifies too. I send A, B and C without names.`),
      t(`Os valores conferem, mas B tem só ${minimum-1} pessoas. Envio A e C sem o total geral, para impedir o cálculo de B por subtração.`,`The amounts match, but B has only ${minimum-1} people. I send A and C without a grand total so B cannot be inferred by subtraction.`),
      t(`A diverge em ${money(d)}. Mesmo com grupos grandes, não envio nenhuma loja até corrigir e repetir a conferência.`,`A differs by ${money(d)}. Even with large groups, I withhold all stores until the fix passes a recheck.`)][i],
     t('Primeiro valide o extrato de cada loja. Só depois aplique a regra de acesso.','Reconcile each store first. Then apply the access rule.'),'09.05')
   }
   case 'P10':{
    const limit=[210,150,100,80][i],cost=a+d
    const rows=[['A',210,a],['B',145,cost],['C',90,cost+b]]
    return make(t('Qual configuração contratar?','Which configuration should we use?'),
     t(`Cada linha traz a duração medida em segundos e o custo completo por execução. Escolha a mais barata que termine em até ${limit} segundos. Se nenhuma servir, informe zero.`,`Each row gives runtime in seconds and total cost per run. Choose the cheapest option that finishes within ${limit} seconds. Enter zero if none qualifies.`),
     'plan seconds cost',rows,t('Quanto custa a execução escolhida?','How much does the selected run cost?'),[a,cost,cost+b,0][i],
     ['A','B','C',noPlan],i,t('Qual medição elimina ou justifica a alternativa mais barata?','Which measurement rules out or supports the cheapest option?'),
     t('Comparei os tempos com o prazo.','I checked runtime against the deadline.'),
     i===3?t('A mais rápida leva 90 segundos e o limite é 80. Não contrato nenhuma antes de testar outra configuração.','The fastest takes 90 seconds and the limit is 80. I would test another configuration before committing.'):
     t(`${rows[i][0]} leva ${rows[i][1]} segundos e custa ${money(rows[i][2])}. `,`${rows[i][0]} takes ${rows[i][1]} seconds and costs ${money(rows[i][2])}. `)+
     [t('A cumpre o limite exato. Pagar mais não é necessário.','A meets the exact limit. There is no need to pay more.'),t('A passa de 150 segundos. C custa mais que B.','A exceeds 150 seconds. C costs more than B.'),t('A e B passam de 100 segundos.','Both A and B exceed 100 seconds.')][i],
     t('Filtre pelo tempo antes de ordenar pelo custo.','Filter by runtime before sorting by cost.'),'10.01')
   }
   case 'P11':{
    const delay=[15,5,5,2][i],hours=[24,24,48,72][i]
    const rows=[['A',15,24,b],['B',5,24,a],['C',5,48,a+d]]
    return make(t('O painel e o histórico','The dashboard and its history'),
     t(`O painel aceita até ${delay} minutos de atraso. Para reconstruir o fechamento, preserve pelo menos ${hours} horas de histórico. Entre as opções que atendem aos dois requisitos, escolha a de menor custo diário.`,`The dashboard allows up to ${delay} minutes of delay. Rebuilding the close requires at least ${hours} hours of history. Pick the lowest daily cost that meets both requirements.`),
     'plan delay_min retention_h cost',rows,t('Quantos planos atendem aos dois requisitos?','How many plans meet both requirements?'),3-i,
     ['A','B','C',noPlan],i,t('Qual alternativa você descartou? Como testaria a recuperação?','Which alternative did you rule out? How would you test recovery?'),
     t('Conferi o atraso de cada plano.','I checked the delay of each plan.'),
     [t('A atende aos dois limites e custa menos.','A meets both limits and costs least.'),t('A atrasa 15 minutos. B atende ao prazo e custa menos que C.','A lags by 15 minutes. B meets the deadline and costs less than C.'),
      t('B entrega em 5 minutos, mas só C permite voltar 48 horas.','B delivers in 5 minutes, but only C can replay 48 hours.'),
      t('Nem C cobre 72 horas. Peço outra proposta antes de assumir o compromisso.','Even C cannot cover 72 hours. I request another option before committing.')][i]+
     t(` Eu simularia a perda do painel e compararia as chaves das últimas ${hours} horas com a origem.`,` I would simulate dashboard loss and compare the last ${hours} hours of keys with the source.`),
     t('Atraso é um máximo. Histórico é um mínimo.','Delay is a maximum. History is a minimum.'),'11.01')
   }
   case 'P12':{
    const minutes=[10,11,7,6][i]
    const size=v+2
    const rows=[['A',size,8],['B',2*size,6],['C',4*size,4]]
    const winner=[1,0,2,3][i]
    return make(t('Finanças adiantou o fechamento','Finance moved up the close'),
     t(`A correção acaba de chegar. Faltam ${minutes} minutos para o fechamento. Reserve 3 minutos para conferir o resultado. Cada worker custa ${money(d)} por minuto de processamento. A conferência não tem custo adicional. Escolha o plano viável mais barato. Se nenhum couber, informe zero.`,`The fix just arrived. We have ${minutes} minutes until close. Allow 3 minutes to check the results. Each worker costs ${money(d)} per processing minute. Validation is free. Pick the cheapest feasible plan. If none fits, enter zero.`),
     'plan workers minutes',rows,t('Qual é o custo do plano escolhido?','How much does your chosen plan cost?'),[12,8,16,0][i]*size*d,
     ['A','B','C',noPlan],winner,
     t('Mostre a conta. Se a conferência falhar, o que fica visível e quem precisa saber?','Show your calculation. If validation fails, what remains visible and who needs to know?'),
     t('Reservei três minutos para a conferência.','I set aside three minutes for validation.'),
     (winner===3?t('O plano mais rápido exige 4 + 3 minutos. Com apenas 6, não inicio uma publicação que não consigo validar.','The fastest plan needs 4 + 3 minutes. With only 6, I cannot validate a release.'):
     t(`${rows[winner][0]} leva ${rows[winner][2]} + 3 minutos. O custo é ${rows[winner][1]} × ${rows[winner][2]} × ${d} = ${money(rows[winner][1]*rows[winner][2]*d)}. É o menor custo entre os planos que cabem no prazo.`,`${rows[winner][0]} takes ${rows[winner][2]} + 3 minutes. Cost is ${rows[winner][1]} × ${rows[winner][2]} × ${d} = ${money(rows[winner][1]*rows[winner][2]*d)}. It is the lowest cost among feasible plans.`))+
     t(' Sem aprovação, mantenho a última edição segura com o horário visível e aviso Finanças e Operações.','Without approval, I keep the last safe release with its timestamp and notify Finance and Operations.'),
     t('Some os 3 minutos ao prazo necessário, mas não à cobrança.','Include 3 minutes in elapsed time, but exclude them from the bill.'),'12.05')
   }
  }
 }
 // One event log, four independent questions. The same loan can have multiple
 // versions, and a replay can arrive after the return it predates.
 function library(key){
  const rows=[]
  for(let n=0;n<180;n++){
   const j=n%6,k=Math.floor(n/6)
   const loan=9001+n,branch='ABCDEF'[j],reader=100*(j+1)+k%[13,7,5,4,11,3][j]
   const opened=[loan,branch,reader,1,'OPEN']
   rows.push(opened)
   if((k+2*j)%4===0)rows.push([loan,branch,reader,2,'RETURNED'])
   if(n%5===0)rows.push(opened)
  }
  const common=t('Seis bibliotecas enviaram seus eventos em ordem de chegada. Cada loan_id identifica um empréstimo. OPEN indica retirada e RETURNED, devolução. Pode haver reenvios.','Six libraries sent events in arrival order. Each loan_id identifies one loan. OPEN means checkout and RETURNED means return. Retries can repeat events.')
  const current=t('Vale a maior versão de cada empréstimo. Só OPEN nessa versão conta como ativo.','Use the highest version of each loan. Only OPEN at that version counts as active.')
  const base={key,v:count,context:common,title:t('Uma rede de bibliotecas','A library network'),columns:['loan_id','branch','reader_id','version','state'],rows}
  switch(key){
   case 'P03':return {...base,story:'',
    ask:t('Quantos empréstimos diferentes foram feitos, incluindo os já devolvidos?','How many distinct loans were made, including returns?'),
    expected:180,choice:1,options:[t('Contar linhas','Count rows'),t('Contar empréstimos distintos','Count distinct loan IDs'),t('Contar leitores distintos','Count distinct readers')],
    prompt:t('Por que as três primeiras linhas representam uma única retirada?','Why do the first three rows represent a single checkout?'),
    partial:t('Removi as linhas repetidas.','I removed duplicate rows.'),
    why:t('As três linhas de 9001 registram retirada, devolução e reenvio da retirada. Mesmo removendo cópias idênticas, sobram duas versões. Conto uma vez por loan_id e obtenho 180 empréstimos nas 261 linhas.','Loan 9001 shows a checkout, a return and a replay of the checkout. Removing exact copies still leaves two versions. Counting each loan_id once gives 180 loans across 261 rows.'),
    hint:t('Um leitor pode retirar vários livros. Experimente COUNT(DISTINCT loan_id).','A reader can borrow several books. Try COUNT(DISTINCT loan_id).'),link:'03.04'}
   case 'P06':return {...base,story:current,
    ask:t('Quantos empréstimos continuam ativos?','How many loans are still active?'),expected:135,choice:2,
    options:[t('Usar a última linha que chegou','Use the last row received'),t('Filtrar OPEN antes de comparar versões','Filter to OPEN before comparing versions'),t('Escolher a maior versão antes de filtrar OPEN','Pick the highest version before filtering to OPEN')],
    prompt:t('Mostre o efeito de reprocessar a terceira linha do arquivo.','What happens if you replay the third row of the file?'),
    partial:t('Eu removeria os reenvios.','I would remove retries.'),
    why:t('O empréstimo 9001 já foi devolvido na versão 2. O reenvio da versão 1 não reabre a retirada. Mantenho as 45 devoluções e sobram 135 ativos, mesmo se o lote voltar.','Loan 9001 was returned at version 2. Replaying version 1 cannot reopen it. Keeping the 45 returns leaves 135 active loans, even after a replay.'),
    hint:t('Separe a última versão por loan_id. Só então confira o estado.','Find the latest version per loan_id, then check its state.'),link:'06.06'}
   case 'P09':return {...base,story:current+t(' A regra do parceiro exige pelo menos cinco leitores distintos com empréstimos ativos por unidade. Envie apenas contagens permitidas, sem IDs ou total geral.',' The partner requires at least five distinct readers with active loans per branch. Send eligible counts only, with no IDs or grand total.'),
    ask:t('Quantas unidades podem entrar no relatório?','How many branches qualify?'),expected:4,choice:0,
    options:[t('Enviar A, B, C e E','Send A, B, C and E'),t('Enviar todas as unidades','Send all branches'),t('Enviar A, B e E','Send A, B and E')],
    prompt:t('Compare C e D. Por que o número de empréstimos não basta?','Compare C and D. Why is the loan count insufficient?'),
    partial:t('As duas têm mais de cinco empréstimos.','Both have more than five loans.'),
    why:t('De A a F há 13, 7, 5, 3, 11 e 3 leitores ativos distintos. C tem exatamente cinco e entra. D tem 23 empréstimos, mas só três leitores. Omito D e F e não envio o total geral.','A through F have 13, 7, 5, 3, 11 and 3 distinct active readers. C meets the cutoff exactly. D has 23 loans but just three readers. I omit D and F and withhold the grand total.'),
    hint:t('Depois de filtrar os ativos, conte reader_id distintos por branch.','After filtering to active loans, count distinct reader_id values per branch.'),link:'09.05'}
   case 'P12':return {...base,story:current+t(' O painel interno mostra 24, 21, 22, 23, 22 e 23 empréstimos ativos, de A a F. A publicação é única e exige que cada unidade confira. Há uma edição anterior validada.',' The internal dashboard shows 24, 21, 22, 23, 22 and 23 active loans for A through F. The release is atomic and every branch must reconcile. A verified previous edition is available.'),
    ask:t('Qual é a soma das diferenças absolutas por unidade?','What is the sum of absolute differences by branch?'),expected:4,choice:1,
    options:[t('Publicar pelo total da rede','Publish based on the network total'),t('Manter a edição validada','Keep the verified edition'),t('Publicar só as unidades que conferem','Publish only matching branches')],
    prompt:t('Quais unidades você investigaria? Quando liberaria a nova edição?','Which branches would you investigate? When would you release the new edition?'),
    partial:t('O painel também mostra 135.','The dashboard also shows 135.'),
    why:t('A origem traz 22, 23, 22, 23, 22 e 23. O painel soma dois a mais em A e dois a menos em B. Mantenho a edição anterior com o horário visível, aviso a operação e só publico quando a nova conferência por unidade zerar.','The source gives 22, 23, 22, 23, 22 and 23. The dashboard overstates A by two and understates B by two. I keep the previous edition with its timestamp, notify operations and release only after all branches reconcile.'),
    hint:t('Calcule a diferença absoluta antes de somar. Sinais opostos podem se cancelar.','Take the absolute difference before summing. Opposite signs can cancel.'),link:'12.05'}
   default:throw Error('project')
  }
 }
 function solution(key){
  if(key==='P03')return 'SELECT COUNT(DISTINCT loan_id) AS loans_made\nFROM loans'
  const active=`WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY loan_id ORDER BY version DESC
  ) AS rn
  FROM loans
), active AS (
  SELECT * FROM ranked
  WHERE rn = 1 AND state = 'OPEN'
)`
  if(key==='P06')return active+'\nSELECT COUNT(*) AS open_loans FROM active'
  if(key==='P09')return active+`
SELECT branch, COUNT(DISTINCT reader_id) AS readers
FROM active
GROUP BY branch
HAVING COUNT(DISTINCT reader_id) >= 5
ORDER BY branch`
  return active+`, dashboard(branch, shown) AS (
  VALUES ('A',24), ('B',21), ('C',22),
         ('D',23), ('E',22), ('F',23)
), actual AS (
  SELECT branch, COUNT(*) AS total
  FROM active GROUP BY branch
)
SELECT SUM(ABS(COALESCE(shown,0) - COALESCE(total,0))) AS gap
FROM dashboard FULL JOIN actual USING (branch)`
 }
 return {scenario,library,solution,count,heading}
})()
