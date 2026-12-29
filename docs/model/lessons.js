const ModelLessons=(()=>{
 const topic=['contrato grão estorno grain refund','fato dimensão estrela star schema unknown key','corte calendário atraso cutoff calendar late data','scd type 1 type 2 intervalos vigência gaps overlaps','indicador camada semântica ticket médio saldo razão semantic layer weighted average','revisão snapshot versão fechamento restatement','reconciliação ponte relatório reconciliation bridge']
 const coreFor=lang=>`CREATE VIEW d_day AS
SELECT d::DATE AS day_id, strftime(d, '%Y-%m') AS period
FROM generate_series(DATE '2026-01-30', DATE '2026-02-09', INTERVAL 1 DAY) cal(d);
CREATE TABLE d_store (store_id VARCHAR PRIMARY KEY, store_name VARCHAR);
INSERT INTO d_store VALUES ('007','Farol ${lang?'Downtown':'Centro'}'),('7','Farol ${lang?'Beach':'Praia'}'),('?','?');
CREATE VIEW f_order AS
SELECT order_id, store_id, ordered_on, amount AS sales
FROM orders WHERE canceled = 0;
CREATE VIEW f_item AS
SELECT i.order_id, i.line_id, i.sku, i.amount AS line_amount,
       o.store_id, o.ordered_on
FROM items i JOIN f_order o USING (order_id);
CREATE VIEW f_cash AS
SELECT p.event_id, p.order_id, o.store_id, p.posted_on,
       p.amount AS cash,
       CASE WHEN p.event_id = 'E09' THEN DATE '2026-02-09'
            ELSE p.posted_on END AS available_on
FROM payments p JOIN orders o USING (order_id);`
 const regionsFor=lang=>(start='02-01',end='02-01')=>`CREATE TABLE store_history (
  version_id INTEGER PRIMARY KEY, store_id VARCHAR, region VARCHAR,
  valid_from DATE, valid_to DATE
);
INSERT INTO store_history VALUES
  (1,'007','${lang?'North':'Norte'}','2025-01-01','2026-${end}'),
  (2,'007','${lang?'South':'Sul'}','2026-${start}',NULL),
  (3,'7','${lang?'East':'Leste'}','2025-01-01',NULL);`
 const versions=`CREATE TABLE releases (edition VARCHAR PRIMARY KEY, cutoff DATE, reason VARCHAR);
INSERT INTO releases VALUES
 ('v1','2026-02-08','initial'), ('v2','2026-02-09','late E09');
CREATE TABLE published AS
SELECT r.edition, r.cutoff, c.event_id, c.order_id, c.posted_on, c.cash
FROM releases r JOIN f_cash c ON c.available_on <= r.cutoff;`
 const sales=`SELECT strftime(ordered_on, '%Y-%m') AS period, SUM(amount) AS sales
FROM orders WHERE canceled = 0
GROUP BY period ORDER BY period;`
 const cash=`SELECT strftime(posted_on, '%Y-%m') AS period, SUM(amount) AS cash
FROM payments GROUP BY period ORDER BY period;`
 const asof=`FROM f_order o
LEFT JOIN store_history h ON h.store_id = o.store_id
  AND o.ordered_on >= h.valid_from
  AND (o.ordered_on < h.valid_to OR h.valid_to IS NULL)`
 const alarms=`SELECT o.order_id, COUNT(h.version_id) AS matches
${asof}
GROUP BY o.order_id
HAVING COUNT(h.version_id) <> 1
ORDER BY o.order_id;`
 const components=`CREATE VIEW store_metrics AS
SELECT store_id, SUM(sales) AS revenue, COUNT(*) AS orders_sold
FROM f_order GROUP BY store_id;`
 const reconcile=`WITH sold AS (
 SELECT d.period, SUM(o.sales) AS sales
 FROM f_order o JOIN d_day d ON d.day_id = o.ordered_on
 GROUP BY d.period
), paid AS (
 SELECT d.period, SUM(c.cash) AS cash
 FROM f_cash c JOIN d_day d ON d.day_id = c.posted_on
 GROUP BY d.period
)
SELECT period, sales, cash, cash - sales AS difference
FROM sold FULL JOIN paid USING (period)
ORDER BY period;`
 const bridge=`SELECT c.event_id, c.order_id, o.ordered_on, c.posted_on, c.cash
FROM f_cash c JOIN f_order o USING (order_id)
WHERE c.posted_on >= DATE '2026-02-01'
  AND c.posted_on < DATE '2026-03-01'
  AND (o.ordered_on < DATE '2026-02-01' OR c.cash < 0)
ORDER BY c.event_id;`
 const compare=`SELECT edition, SUM(cash) AS feb_cash
FROM published WHERE posted_on >= DATE '2026-02-01'
  AND posted_on < DATE '2026-03-01'
GROUP BY edition ORDER BY edition;`
 const model=`SELECT 'orders' AS fact, COUNT(*) AS n, COUNT(DISTINCT order_id) AS keys_found FROM f_order
UNION ALL
SELECT 'items', COUNT(*), COUNT(DISTINCT (order_id,line_id)) FROM f_item
UNION ALL
SELECT 'cash', COUNT(*), COUNT(DISTINCT event_id) FROM f_cash
ORDER BY fact;`
 const keys=[['cash',8,8],['items',8,8],['orders',7,7]]
 function make(lang){
  const core=coreFor(lang),regions=regionsFor(lang)
  const north=lang?'North':'Norte',south=lang?'South':'Sul'
  const L=s=>s.split('|')[lang]
  const step=(label,title,task,sql,expected,tip,why,options={})=>({label:L(label),title:L(title),task:L(task),sql,expected,tip:L(tip),why:L(why),extra:core,...options})
  const toggle=(name,sql,expected,extra)=>({name:L(name),sql,expected,extra})
  const amount=[['2026-01',200],['2026-02',450]],money=[['2026-01',120],['2026-02',510]]
  const when=day=>`SELECT posted_on, SUM(cash) AS net
FROM f_cash
WHERE available_on <= DATE '2026-02-${day}'
  AND posted_on >= DATE '2026-02-01'
GROUP BY posted_on ORDER BY posted_on;`
  const before=[['2026-02-01',320],['2026-02-02',40],['2026-02-03',60],['2026-02-04',110]]
  const tests=[
   toggle('Sem falha|Valid',alarms,[],core+'\n'+regions()),
   toggle('Sobreposição|Overlap',alarms,[[1004,2]],core+'\n'+regions('02-01','02-02')),
   toggle('Lacuna|Gap',alarms,[[1004,0]],core+'\n'+regions('02-02'))
  ]
  const release={extra:core+'\n'+versions}
  const history={extra:core+'\n'+regions()}
  const metrics={extra:core+'\n'+components}
  const orphan=`WITH batch(order_id, store_id, sales) AS (VALUES (1011,'009',35))
SELECT b.order_id, b.store_id, COALESCE(d.store_id,'?') AS store_key, b.sales
FROM batch b JOIN d_store d ON b.store_id = d.store_id;`
  const pairs=`FROM f_order o JOIN f_item i USING (order_id)
JOIN f_cash c USING (order_id)
WHERE o.order_id = 1001`
  return [
   [
    step('Pergunta|Question','Quanto vendemos em fevereiro?|How much did we sell in February?',
     'Na reunião da Farol, Vendas apresentou R$ 450 para fevereiro e o Financeiro, R$ 510. Antes de corrigir um dos relatórios, execute as consultas separadamente. Que data cada equipe usou para incluir uma compra no mês?|Sales reported $450 for February and Finance reported $510. Before changing either report, run the two queries separately. Which date did each team use to decide what belongs in February?',
     sales,amount,'Veja qual coluna de data aparece em cada consulta.|Look at the date column used by each query.',
     'Vendas acompanha os pedidos válidos pela data da compra. O Financeiro acompanha o dinheiro que entrou e saiu pela data do lançamento. O mês tem o mesmo nome nos dois relatórios, mas a data que coloca uma linha nele muda.|Sales tracks eligible orders by purchase date. Finance tracks money in and out by posting date. Both reports say February, yet different dates decide which rows belong there.',
     {variants:[toggle('Vendas|Sales',sales,amount),toggle('Caixa|Cash',cash,money)],panel:'compare'}),
    step('Compra|Purchase','A compra foi em janeiro. E o pagamento?|The order came in January. What about the payment?',
     'Siga o pedido 1002. Localize a data da compra, o código do lançamento, a data em que o dinheiro entrou e o valor. Em qual relatório de janeiro ele aparece?|Trace order 1002. Find its purchase date, posting ID, payment date and amount. Which January report includes it?',
     `SELECT o.ordered_on, p.event_id, p.posted_on, p.amount
FROM orders o JOIN payments p USING (order_id)
WHERE o.order_id = 1002;`,[['2026-01-31','E02','2026-02-01',80]],
     'O último dia de janeiro e o primeiro de fevereiro são meses diferentes.|January 31 and February 1 belong to different months.',
     'Os R$ 80 entram em vendas de janeiro e em caixa de fevereiro. Se a pergunta for sobre demanda, use a data da compra. Para saber quanto entrou no banco, use a do lançamento.|$80 goes into January sales and February cash. Purchase dates help measure demand. Posting dates answer how much arrived in the bank.',{panel:'dates'}),
    step('Estorno|Refund','Um pedido pode movimentar o caixa duas vezes?|Can one order move cash twice?',
     'O pedido 1001 foi pago e depois teve um estorno parcial. A consulta só mostra entradas. Remova o filtro de valor para enxergar os dois movimentos. Quanto ficou no caixa dessa compra?|Order 1001 was paid and later partially refunded. This query shows inflows only. Remove the amount filter to see both postings. How much cash remains from this order?',
     'SELECT event_id, amount FROM payments\nWHERE order_id = 1001 AND amount > 0\nORDER BY event_id;',[['E01',120],['E09',-20]],'Confira separadamente as duas condições do filtro. Qual delas identifica a compra? Qual delas esconde um lançamento negativo?|Look at the two conditions separately. Which one identifies the order? Which one hides a negative entry?',
     'O caixa líquido dessa compra é R$ 100. Para esta loja, o estorno afeta o caixa no dia do lançamento. O valor bruto da venda continua em janeiro. Outra definição, como vendas líquidas de devoluções, exigiria outra regra.|This order leaves $100 in cash. Farol records refunds on their posting date and keeps gross sales in January. A measure such as sales net of returns would need its own rule.',
     {answer:'SELECT event_id, amount FROM payments\nWHERE order_id = 1001 ORDER BY event_id;',baseline:[['E01',120]]}),
    step('Contrato|Definition','Como outra pessoa repetiria sua conta?|Could a colleague repeat your calculation?',
     'Registre as regras de vendas e caixa. Para cada medida, escolha a unidade de contagem e a data. Complete as notas com filtro, sinal, corte e quem aprova. Confira os totais até 9 de fevereiro, inclusive.|Write down both definitions. Pick the grain and date for each measure. In your notes record the filter, sign convention, cutoff and approver. Check both totals through February 9.',
     `SELECT (SELECT SUM(sales) FROM f_order WHERE ordered_on <= DATE '2026-02-09') AS sales,
       (SELECT SUM(cash) FROM f_cash WHERE available_on <= DATE '2026-02-09') AS cash;`,[[650,630]],
     'Na carga de exemplo, f_order já exclui cancelados e f_cash guarda os dois sinais.|In the sample model, f_order excludes cancellations and f_cash keeps both signs.',
     'Chamamos esse acordo de <b>contrato da métrica</b>. As datas são dias locais da loja. Abra o SQL de carga para ver as regras das tabelas com prefixo f_. Neste cenário, todos os pedidos já eram conhecidos até o dia 8 e o E09 só ficou disponível no dia 9.|This agreement is a <b>metric contract</b>. Dates use the store’s local days. Open the setup SQL to inspect the tables beginning with f_. In this scenario all orders were known by the 8th and E09 arrived on the 9th.',{panel:'contract',memo:'model-contract'})
   ],
   [
    step('Grão|Grain','O que uma linha representa?|What does one row represent?',
     'Siga uma compra que tenha mais de um item ou lançamento. Selecione cada fato no desenho e veja o que identifica uma linha em cada tabela. Ao rodar a consulta, em que casos o número de linhas deve coincidir com o de chaves distintas?|Follow a purchase with multiple items or cash entries. Select each fact in the diagram. What identifies one row in each table? Run the query and compare the row count with the distinct key count.',
     model,keys,'Os itens do pedido cancelado ficaram fora de f_item. Cada posição é única dentro de um pedido.|The canceled order’s items are excluded from f_item. Each position is unique within an order.',
     'O <b>grão</b> diz o que uma linha representa. A tabela fato registra algo que aconteceu. Uma dimensão descreve o contexto, como loja ou dia. As dimensões podem servir a vários fatos com datas de papéis diferentes.|The <b>grain</b> defines one row. A fact table records what happened. A dimension describes context such as store or day. Multiple facts can share dimensions while using dates in different roles.',{panel:'star'}),
    step('Pares|Pairs','Como R$ 120 viraram R$ 480?|How did $120 turn into $480?',
     'O pedido 1001 tem dois itens e dois lançamentos. Confira os pares e depois some os valores. Quantas vezes o total da compra apareceu?|Order 1001 has two items and two postings. Inspect the pairs and then sum the amounts. How many times did the order total appear?',
     'SELECT i.sku, c.event_id, o.sales, c.cash\n'+pairs+' ORDER BY i.sku, c.event_id;',[['A','E01',120,120],['A','E09',120,-20],['B','E01',120,120],['B','E09',120,-20]],
     'Localize os itens A e B. Compare o código do lançamento que aparece ao lado de cada um. Quantas vezes o caixa recebeu esse pagamento?|Find items A and B. Compare the payment ID beside each item. How many times did the store receive that payment?',
     'Cada combinação repete R$ 120. O caixa líquido também dobra para R$ 200. A chave do pedido sozinha não identifica uma linha em nenhum dos dois lados do cruzamento.|Every pair repeats $120. Net cash also doubles to $200. Order ID alone does not identify a row on either side of this join.',{moreSQL:'SELECT o.order_id, SUM(o.sales) AS sales, SUM(c.cash) AS cash\n'+pairs+' GROUP BY o.order_id;',moreExpected:[[1001,480,200]],moreLabel:L('Somar os pares|Sum the pairs')}),
    step('Correção|Repair','Como colocar os três valores lado a lado?|How can we align all three amounts?',
     'Leia as duas consultas dentro de WITH. Cada uma resume um fato por pedido. Desça até o SELECT final e compare a venda, os itens e o caixa do 1001.|Read both queries inside WITH. Each summarizes one fact by order. Find the final SELECT and compare sales, lines and cash for 1001.',
     `WITH receipts AS (
 SELECT order_id, SUM(cash) AS cash FROM f_cash GROUP BY order_id
), lines AS (
 SELECT order_id, SUM(line_amount) AS subtotal FROM f_item GROUP BY order_id
)
SELECT o.order_id, o.sales, l.subtotal, r.cash
FROM f_order o LEFT JOIN lines l USING (order_id)
LEFT JOIN receipts r USING (order_id)
WHERE o.order_id = 1001;`,[[1001,120,120,100]],'Observe as duas cláusulas GROUP BY order_id.|Look for both GROUP BY order_id clauses.',
     'O livro de R$ 70 e o estojo de R$ 50 explicam a venda. O estorno explica os R$ 20 a menos em caixa. Para abrir por produto, volte aos itens. O pagamento não informa qual deles teve o estorno.|The $70 book and $50 case explain the sale. The refund explains the $20 cash gap. Use lines to break down products. The payment record cannot tell you which product was refunded.'),
    step('Sem loja|Unknown','A loja nova ainda não chegou ao cadastro|A new store is missing from the directory',
     'Incluímos uma venda de R$ 35 da loja 009. Um INNER JOIN a elimina. Troque JOIN por LEFT JOIN e mantenha a venda com a chave provisória ?. Como você a identificaria para corrigir depois?|We added a $35 order from store 009. An inner join hides it. Change JOIN to LEFT JOIN and keep the sale under temporary key ?. How will you find it later?',
     orphan,[[1011,'009','?',35]],'Preserve a tabela batch à esquerda.|Keep batch on the left.',
     'A chave ? aponta para o membro desconhecido. Guarde 009 e 1011 para reprocessar depois do cadastro e monitore o total pendente. Se o contrato exigir loja reconhecida, separe a linha e informe o valor retido.|Key ? points to the unknown member. Keep 009 and 1011 to retry once the directory catches up and monitor pending amounts. If only known stores are allowed, quarantine the row and disclose the amount held back.',
     {baseline:[],answer:orphan.replace('JOIN','LEFT JOIN')})
   ],
   [
    step('Calendário|Calendar','Onde foi parar o dia 5?|Where did February 5 go?',
     'Entre 4 e 7 de fevereiro, houve movimento em apenas dois dias. Quem recebe o relatório precisa distinguir um dia sem vendas de uma data esquecida. Mude o JOIN para que cada dia de <code>d_day</code> nesse intervalo apareça uma vez.|Only two days between February 4 and 7 had activity. Readers need to tell a quiet day from a missing date. Change the JOIN so every date in that range from <code>d_day</code> appears once.',
     `SELECT d.day_id, COALESCE(SUM(c.cash),0) AS net
FROM d_day d JOIN f_cash c ON c.posted_on = d.day_id
WHERE d.day_id BETWEEN DATE '2026-02-04' AND DATE '2026-02-07'
GROUP BY d.day_id ORDER BY d.day_id;`,[['2026-02-04',110],['2026-02-05',0],['2026-02-06',-20],['2026-02-07',0]],
     'Use LEFT JOIN com d_day à esquerda.|Use LEFT JOIN with d_day on the left.',
     'A dimensão calendário dá um lugar a cada dia, inclusive aos dias sem eventos. Neste primeiro teste assumimos que todos os arquivos chegaram. Na próxima etapa vamos tirar essa garantia.|The calendar dimension provides a row for every day, even without events. Here we assume all files arrived. The next step drops that assumption.',
     {answer:`SELECT d.day_id, COALESCE(SUM(c.cash),0) AS net
FROM d_day d LEFT JOIN f_cash c ON c.posted_on = d.day_id
WHERE d.day_id BETWEEN DATE '2026-02-04' AND DATE '2026-02-07'
GROUP BY d.day_id ORDER BY d.day_id;`}),
    step('Carga|Delivery','Quando é seguro escrever zero?|When is zero safe?',
     'Imagine dois dias sem lançamentos. No dia 5 o arquivo chegou vazio. No dia 7 ele nem chegou. Execute a consulta e escolha qual dos dias você incluiria numa média de dias completos.|Imagine two days with no postings. The file for the 5th arrived empty. The one for the 7th never arrived. Run the query and choose which day belongs in an average of complete days.',
     `WITH audit(day_id, complete) AS (
 VALUES (DATE '2026-02-05', true), (DATE '2026-02-07', false)
)
SELECT a.day_id, a.complete,
       CASE WHEN a.complete THEN COALESCE(SUM(c.cash),0) END AS net
FROM audit a LEFT JOIN f_cash c ON c.posted_on = a.day_id
GROUP BY a.day_id, a.complete ORDER BY a.day_id;`,[['2026-02-05',true,0],['2026-02-07',false,null]],
     'O CASE sem ELSE devolve NULL quando a carga não foi confirmada.|CASE without ELSE returns NULL when delivery is unconfirmed.',
     'Dia 5 participa com zero. No dia 7 falta evidência. Exiba a cobertura junto com a média e investigue a carga. A tabela audit simula uma confirmação independente da existência de eventos.|The 5th contributes zero. The 7th lacks evidence. Report coverage with the average and investigate delivery. The audit table simulates a receipt independent of event counts.'),
    step('Chegada|Arrival','Qual data vai para o relatório?|Which date belongs in the report?',
     'Nesta simulação o estorno E09 ocorreu dia 6, mas chegou ao banco dia 9. Compare as duas datas e calcule o atraso em dias.|In this scenario E09 occurred on the 6th but reached the database on the 9th. Compare both dates and calculate the delay in days.',
     `SELECT event_id, posted_on, available_on,
       available_on - posted_on AS delay_days
FROM f_cash WHERE available_on > posted_on;`,[['E09','2026-02-06','2026-02-09',3]],
     'A data de chegada foi acrescentada no SQL de carga.|The setup SQL added the arrival date.',
     'A data do lançamento decide em que dia registrar o movimento. A data de chegada decide se a equipe já podia conhecê-lo. Uma carga considerada completa ainda pode receber uma correção tardia.|Posting date determines when activity belongs. Arrival date determines when the team could know about it. A delivery marked complete may still receive a late correction.',{panel:'delay'}),
    step('Corte|Cutoff','O que sabíamos no dia 8?|What did we know on the 8th?',
     'Feche o caixa de fevereiro duas vezes. Escolha o corte, execute e veja em qual dia aparece a linha nova. Todos os demais eventos chegaram na própria data.|Close February cash twice. Switch the cutoff, run the query and find the date of the new row. Every other event arrived on its posting day.',
     when('08'),before,'Para decidir o que já sabíamos no dia do corte, consulte <code>available_on</code>. Para decidir em qual dia do caixa o valor entra, consulte <code>posted_on</code>. Em qual dessas datas uma entrega tardia do arquivo interfere?|Use <code>available_on</code> to decide what was known by the cutoff and <code>posted_on</code> to assign the amount to a business day. Which date changes if the file arrives late?',
     'O dia 8 termina com R$ 530 conhecidos em fevereiro. No dia 9 o total revisto é R$ 510. Guarde o corte em cada publicação. Aqui o corte inclui o dia inteiro, no calendário local.|February cash known by the 8th totals $530. On the 9th the revised figure is $510. Store the cutoff with each release. It includes the entire local day.',
     {panel:'cut',variants:[toggle('8 de fevereiro|February 8',when('08'),before),toggle('9 de fevereiro|February 9',when('09'),[...before,['2026-02-06',-20]])]})
   ],
   [
    step('Cadastro|Directory','A loja mudou. O passado muda junto?|Should old sales move with the store?',
     'Em 1º de fevereiro, a loja 007 passou da região Norte para a Sul. Use a consulta com o cadastro atual e procure a venda de janeiro. Se alguém perguntar qual região era responsável por ela na data da compra, essa consulta serve? Para qual pergunta ela serviria?|Store 007 moved from North to South on February 1. Find January’s sale using the current store directory. Can you tell which region was responsible at the time of sale? What question could this query answer instead?',
     `SELECT o.order_id, h.region
FROM f_order o JOIN store_history h USING (store_id)
WHERE o.store_id = '007' AND h.valid_to IS NULL
ORDER BY o.order_id;`,[[1001,south],[1004,south],[1006,south],[1008,south]],
     'A versão sem data final é a atual nesta base.|The open-ended version is current here.',
     'Na SCD tipo 1, a dimensão mantém o valor atualizado. Isso ajuda a corrigir um erro de grafia ou analisar a carteira de hoje. Usar só a versão atual aqui simula esse resultado. Para avaliar a equipe da época, precisamos do histórico.|A Type 1 slowly changing dimension keeps the updated value. It suits spelling corrections or today’s portfolio. Selecting the current row here simulates that result. To evaluate past teams, we need history.',history),
    step('Vigência|Validity','Quem atendia a loja na data da compra?|Who managed the store at purchase time?',
     'A dimensão agora guarda versões. Siga o pedido 1001 e depois o 1004. O que acontece exatamente em 1º de fevereiro?|The dimension keeps versions. Trace 1001, then 1004. What happens exactly on February 1?',
     `SELECT o.order_id, o.ordered_on, h.region
${asof}
WHERE o.store_id = '007' ORDER BY o.order_id;`,[[1001,'2026-01-30',north],[1004,'2026-02-01',south],[1006,'2026-02-02',south],[1008,'2026-02-04',south]],
     'O início entra no intervalo. O fim já pertence ao próximo período.|The start is included. The end belongs to the next period.',
     'Na SCD tipo 2, o código de negócio continua 007. Cada versão recebe sua própria chave. O intervalo [início, fim) permite que uma versão termine no mesmo dia em que outra começa.|In a Type 2 dimension the business code remains 007. Each version gets its own key. The interval [start, end) lets one version end on the day the next begins.',{...history,panel:'span'}),
    step('Teste|Check','Quantas regiões o pedido encontrou?|How many regions matched the order?',
     'Execute com o cadastro correto. Depois provoque as duas falhas e rode o mesmo teste. Observe o dia 1º. Se a consulta voltar vazia, confira o HAVING antes de concluir que faltam vendas.|Run the clean directory first. Then introduce both faults and run the same check. Watch February 1. If no rows appear, inspect HAVING before concluding that sales are missing.',
     alarms,[],'Quando falta uma versão, a linha do pedido continua no resultado. Compare <code>COUNT(*)</code> com <code>COUNT(h.version_id)</code> nessa linha. Qual deles permite detectar que houve zero correspondências?|When no version matches, the order still appears in the result. Compare <code>COUNT(*)</code> and <code>COUNT(h.version_id)</code> for that order. Which count reveals that there were zero matches?',
     'O teste só devolve pedidos que não têm exatamente uma versão. Duas versões podem duplicar o valor e nenhuma versão pode apagar a venda em um INNER JOIN. Aqui o LEFT JOIN deixa a falha visível.|Only orders without exactly one matching version appear. Two versions can double an amount. No version can hide a sale in an inner join. A left join makes the failure visible.',
     {...history,panel:'span',variants:tests}),
    step('Decisão|Decision','A checagem de pedidos é suficiente?|Does the order check cover every day?',
     'Simule uma lacuna em 31 de janeiro, dia sem compra válida da loja 007. O teste por pedido encontra algo? Use o calendário para verificar a cobertura de cada dia de 30 de janeiro a 2 de fevereiro.|Simulate a gap on January 31, when store 007 had no eligible sale. Does the order check find it? Check every date from January 30 through February 2 against the calendar.',
     alarms,[['2026-01-31',0]],'Parta de d_day. Restrinja a loja no ON para preservar dias sem versão.|Start with d_day. Filter the store in ON to keep unmatched days.',
     'Um teste por fato protege o relatório observado. Um teste por dia protege todo o período que a dimensão deveria cobrir. Defina quando a loja começou a operar antes de classificar ausências como erros.|A fact check protects the observed report. A daily check protects the entire promised coverage period. Confirm when the store opened before calling a missing day an error.',
     {extra:core+'\n'+regions('02-01','01-31'),baseline:[],answer:`SELECT d.day_id, COUNT(h.version_id) AS matches
FROM d_day d LEFT JOIN store_history h ON h.store_id = '007'
  AND d.day_id >= h.valid_from
  AND (d.day_id < h.valid_to OR h.valid_to IS NULL)
WHERE d.day_id BETWEEN DATE '2026-01-30' AND DATE '2026-02-02'
GROUP BY d.day_id HAVING COUNT(h.version_id) <> 1
ORDER BY d.day_id;`})
   ],
   [
    step('Ticket|Order value','Qual é o valor médio de uma compra em cada loja?|What is an average order worth at each store?',
     'O ticket médio deve responder quanto uma pessoa gasta, em média, por compra. Veja como a view <code>store_metrics</code> reúne vendas e compras válidas no SQL de carga. Calcule a média de cada loja e confira quais compras entraram no denominador.|How much does a customer spend per purchase on average? Open the definition of <code>store_metrics</code> in the setup SQL. Use the sales total and valid purchase count to calculate each store’s average. Which purchases went into the denominator?',
     `SELECT store_id, revenue, orders_sold,
       ROUND(revenue / NULLIF(orders_sold,0),2) AS ticket
FROM store_metrics ORDER BY store_id;`,[['007',420,4,105],['7',230,3,76.67]],
     'Divida 420 por quatro e 230 por três.|Divide 420 by four and 230 by three.',
     'Uma camada semântica organiza definições para vários relatórios. Aqui começamos com uma view comum e uma regra para o ticket. Guarde os componentes sem arredondar. Uma loja sem vendas não tem ticket médio.|A semantic layer organizes definitions across reports. We start with a shared view and an order value rule. Keep unrounded components. A store with no orders has no average order value.',metrics),
    step('Rede|All stores','As duas lojas têm o mesmo peso?|Should both stores get equal weight?',
     'A primeira consulta dá o mesmo peso a cada loja. A gerência quer o valor médio por pedido da rede. Refaça o cálculo usando as duas somas. Experimente mudar o volume no simulador antes de executar.|The starter query gives each store equal weight. Management wants the average per order across both stores. Recalculate using both sums. Change the volume in the simulator before running.',
     'SELECT ROUND(AVG(revenue / orders_sold), 2) AS ticket\nFROM store_metrics;',[[92.86]],'Se todas as vendas estivessem numa lista só, qual seria o total vendido? Por quantos pedidos você dividiria esse valor?|If every sale were on one list, what would the total revenue be? How many orders would you divide it by?',
     'R$ 90,83 responde pela média dos tickets das lojas. Para dar um voto a cada compra, divida R$ 650 por sete. O simulador repete todo o conjunto da segunda loja e mantém o SQL na base original.|$90.83 averages the two store averages. For one vote per purchase, divide $650 by seven. The simulator repeats the second store’s whole batch. SQL keeps the original data.',
     {...metrics,baseline:[[90.83]],answer:'SELECT ROUND(SUM(revenue) / NULLIF(SUM(orders_sold),0),2) AS ticket\nFROM store_metrics;',panel:'weight'}),
    step('Taxa|Rate','Qual foi a pontualidade da rede?|How often were deliveries on time?',
     'Entre pedidos entregues, a loja 007 cumpriu dois de três prazos. A loja 7 cumpriu os dois. Compare a média simples das taxas com a taxa da rede. Qual delas você publicaria como percentual de entregas pontuais?|Among completed deliveries, store 007 met two of three deadlines. Store 7 met both. Compare the average of the two rates with the overall rate. Which would you publish as the percentage of deliveries on time?',
     `WITH stores AS (
 SELECT store_id, COUNT(*) AS delivered,
        COUNT(*) FILTER (WHERE delivered_on <= due_on) AS on_time
 FROM orders WHERE canceled = 0 AND delivered_on IS NOT NULL
 GROUP BY store_id
)
SELECT ROUND(AVG(100.0 * on_time / delivered),2) AS mean_store,
       ROUND(100.0 * SUM(on_time) / NULLIF(SUM(delivered),0),2) AS overall
FROM stores;`,[[83.33,80]],
     'Quatro entregas no prazo entre cinco concluídas.|Four on-time deliveries out of five completed.',
     'A taxa de 80% responde pela rede. A média simples de 83,33% trata cada loja como uma observação. Se a pergunta incluir pedidos em aberto, muda também o denominador.|The overall rate is 80%. The simple mean of 83.33% treats each store as one observation. Including open orders would change the denominator too.'),
    step('Saldo|Balance','Se eu somar todos os saldos, quanto dinheiro invento?|What goes wrong when we sum balances?',
     'O caixa começou em zero. Calcule o saldo ao fim de cada dia com movimento. Compare a soma desses saldos com o último saldo. Por que nem MAX resolve?|Cash started at zero. Compute the balance at the end of every active day. Compare the sum of balances with the last balance. Why is MAX also misleading?',
     `WITH daily AS (
 SELECT posted_on, SUM(cash) AS net FROM f_cash GROUP BY posted_on
), balances AS (
 SELECT posted_on, SUM(net) OVER (ORDER BY posted_on) AS balance
 FROM daily
)
SELECT SUM(balance), MAX(balance), arg_max(balance, posted_on)
FROM balances;`,[[2860,650,630]],
     'O estorno vem depois do pico de R$ 650.|The refund comes after the $650 peak.',
     'O fluxo de caixa pode ser somado ao longo do tempo. O saldo já inclui dias anteriores. Neste exemplo arg_max escolhe o valor da última data. Com mais de uma conta, alinhe os cortes antes de combinar saldos.|Cash flow adds across time. A balance already includes prior days. Here arg_max picks the value at the latest date. With multiple accounts, align cutoffs before combining balances.')
   ],
   [
    step('Edições|Releases','Você consegue reproduzir o relatório de ontem?|Can you reproduce yesterday’s report?',
     'Seu relatório de ontem mostra um valor diferente do que aparece hoje. A equipe guardou duas edições do caixa em <code>published</code>. Procure em <code>releases</code> a data de corte de cada edição e o motivo da nova publicação. Qual delas você usaria para reproduzir o que viu ontem?|Yesterday’s cash report differs from the one on screen today. The team kept both editions in <code>published</code>. Look up their cutoff dates and the reason for the update in <code>releases</code>. Which edition would reproduce what you saw yesterday?',
     'SELECT edition, cutoff, reason FROM releases ORDER BY edition;',[['v1','2026-02-08','initial'],['v2','2026-02-09','late E09']],
     'Cada edição tem sua própria chave.|Each release has its own key.',
     'Cada snapshot guarda os registros conhecidos até o corte. O mesmo evento pode aparecer nas duas edições. A chave da publicação é o par edição e evento. Abra o SQL de carga para ver a cópia de cada edição.|Each snapshot keeps rows known by its cutoff. An event can appear in both releases. The published key is the pair of release and event. Open setup SQL to see how each copy was created.',release),
    step('Valores|Amounts','Por que o caixa passou de mil reais?|Why did cash go over a thousand dollars?',
     'Alguém somou as duas versões de fevereiro. Separe as edições e mostre o código e o total de cada uma, na ordem de publicação.|Someone summed both February versions. Separate them and return each release code and its total in publication order.',
     "SELECT SUM(cash) FROM published\nWHERE posted_on >= DATE '2026-02-01';",[['v1',530],['v2',510]],
     'Inclua edition no SELECT, GROUP BY e ORDER BY.|Include edition in SELECT, GROUP BY and ORDER BY.',
     'R$ 1.040 soma duas leituras do mesmo período. O painel deve indicar a edição consultada. Neste caso, R$ 530 reproduz o primeiro envio e R$ 510 mostra a revisão.|$1,040 adds two readings of the same period. Label the dashboard with its release. Here $530 reproduces the first report and $510 shows the revision.',{...release,baseline:[[1040]],answer:compare}),
    step('Diferença|Changes','Qual linha mudou de uma edição para a outra?|Which row changed between releases?',
     'Compare as edições pelo código do evento. Rode a consulta com FULL JOIN e depois com INNER JOIN. Qual delas deixa uma inclusão desaparecer?|Compare editions by event ID. Run the full join and then try an inner join. Which hides an added event?',
     `WITH a AS (SELECT * FROM published WHERE edition = 'v1'),
     b AS (SELECT * FROM published WHERE edition = 'v2')
SELECT event_id, a.cash AS old_amount, b.cash AS new_amount,
       COALESCE(b.cash,0) - COALESCE(a.cash,0) AS delta
FROM a FULL JOIN b USING (event_id)
WHERE a.cash IS DISTINCT FROM b.cash ORDER BY event_id;`,[['E09',null,-20,-20]],
     'Procure um evento que só apareceu na segunda edição. Se a consulta conservar apenas as chaves da primeira, onde esse evento vai aparecer?|Look for an event that first appeared in the second edition. Where would it show up if the query kept only keys from the first edition?',
     'NULL em old_amount significa que E09 ainda não estava na cópia. Usamos zero apenas na conta da diferença. Se uma data também puder mudar, inclua essa coluna na comparação.|NULL in old_amount means E09 was missing from the earlier copy. Zero is used only for the difference. If dates can change, compare them too.',release),
    step('Reprodução|Replay','E se a origem mudar depois do envio?|What if the source changes after publication?',
     'Na cópia de teste, altere o estorno para −R$ 30. Confira as duas edições já fechadas e o saldo da fonte atual. Escreva uma nota curta sobre o que exigiria uma terceira edição.|In a test copy change the refund to −$30. Inspect the closed editions and the current source. Write a brief note about what would justify a third release.',
     `UPDATE payments SET amount = -30 WHERE event_id = 'E09';
SELECT (SELECT SUM(cash) FROM published WHERE edition='v1') AS first_total,
       (SELECT SUM(cash) FROM published WHERE edition='v2') AS revised_total,
       (SELECT SUM(cash) FROM f_cash) AS current_total;`,[[650,630,620]],
     'Desta vez somamos janeiro e fevereiro. published é uma tabela e f_cash é uma view.|This time both months count. published is a table and f_cash a view.',
     'A alteração afeta a leitura ao vivo. As cópias preservam o que foi enviado. Antes de republicar, confirme a correção com o Financeiro, registre a versão da regra e avise quem consumiu o relatório.|Live results change. The snapshots preserve what was sent. Before another release, confirm the correction with Finance, record the rule version and notify report users.',{...release,memo:'model-release'})
   ],
   [
    step('Modelo|Model','O que você entregaria à diretoria?|What would you send to management?',
     'A diretoria quer um único número para fevereiro. Leia os dois contratos e decida se um valor atende às duas perguntas. Para sustentar a resposta, mostre o nome do fato, a contagem de linhas e a de chaves distintas para cash, items e orders, nessa ordem.|The directors want one figure for February. Read both definitions. Could a single figure answer both questions? Back up your decision with the fact name, row count and distinct key count for cash, items and orders, in that order.',
     "SELECT 'orders' AS fact, COUNT(*) AS n FROM f_order;",keys,
     'Use UNION ALL. A chave de f_item inclui order_id e line_id.|Use UNION ALL. The f_item key includes order_id and line_id.',
     'Registre o grão, a data e o responsável de cada indicador. Explique como tratou cancelamentos e estornos. Os contratos e as notas desta etapa acompanham a entrega final.|Record the grain, date and owner for each metric. Explain cancellations and refunds. The definitions and notes from this step accompany the final delivery.',{...release,panel:'contract',memo:'model-contract',answer:model}),
    step('Meses|Months','Os dois relatórios fecham nos dois meses?|Can you reconcile both months?',
     'Entregue mês no formato AAAA-MM, vendas, caixa e a diferença caixa menos vendas. Use os dados completos, ordene por mês e preserve as datas próprias de cada medida.|Return month in YYYY-MM form, sales, cash and cash minus sales. Use the complete dataset, order by month and respect each measure’s own date.',
     'SELECT * FROM d_day ORDER BY day_id;',[['2026-01',200,120,-80],['2026-02',450,510,60]],
     'Quantas linhas cada tabela tem em fevereiro? Se combinar os registros um a um, quantas vezes cada valor vai aparecer? Use <code>d_day.period</code> para comparar os meses.|How many February rows does each table hold? If you join the individual rows, how often will each amount appear? Use <code>d_day.period</code> to compare months.',
     'A diferença de janeiro e a de fevereiro somam −R$ 20. Verifique se isso bate com os dois meses juntos. Se faltar um mês de algum lado, investigue a cobertura antes de assumir zero.|The two gaps add up to −$20. Reconcile this with the full period. If a month is missing from either side, investigate coverage before assuming zero.',{...release,answer:reconcile}),
    step('Ponte|Bridge','Quais eventos explicam os R$ 60?|Which events explain the $60?',
     'Uma ponte de reconciliação mostra os ajustes que levam de um total ao outro. Selecione os movimentos que transformam as vendas de fevereiro no caixa do mês. Depois liste os lançamentos que vieram de vendas anteriores ou são estornos. Mostre evento, pedido, data de compra, data de lançamento e valor. Ordene por evento.|A reconciliation bridge shows how one total leads to another. Choose the adjustments that turn February sales into February cash. Then list postings for earlier sales or refunds. Return event, order, purchase date, posting date and amount. Sort by event.',
     'SELECT * FROM f_cash ORDER BY event_id;',[['E02',1002,'2026-01-31','2026-02-01',80],['E09',1001,'2026-01-30','2026-02-06',-20]],
     'Filtre fevereiro por posted_on. Entre parênteses, use OR para unir as duas razões.|Filter February by posted_on. Use OR inside parentheses to combine both reasons.',
     'Neste lote, todas as vendas de fevereiro foram pagas no próprio mês. Em outra base, a ponte também precisaria descontar vendas ainda sem recebimento e tratar pagamentos parciais.|Here every February sale was paid in February. Another dataset might require subtracting unpaid sales and accounting for partial payments.',{...release,answer:bridge,panel:'bridge'}),
    step('Entrega|Handoff','Qual versão você publicaria?|Which release would you publish?',
     'Compare o caixa de fevereiro das duas edições. Mostre a edição e o total, em ordem. Escreva uma mensagem de três frases para a diretoria. Explique as duas datas, o efeito do E09 e como recuperar a primeira edição.|Compare February cash across releases. Show each release and amount in order. Write three sentences to management explaining both dates, the impact of E09 and how to retrieve the first edition.',
     'SELECT * FROM releases ORDER BY edition;',[['v1',530],['v2',510]],
     'Use published, agrupe por edition e filtre o mês do lançamento.|Use published, group by edition and filter the posting month.',
     'Separe as duas comparações. Os R$ 60 comparam caixa e vendas de fevereiro na edição revista. Os −R$ 20 comparam duas edições do caixa. A mensagem e a escolha de publicação ficam para revisão humana.|Keep both comparisons separate. $60 compares revised February cash to sales. −$20 compares two cash releases. A person should review your message and publication decision.',{...release,memo:'model-handoff',answer:compare,modelDelivery:true})
   ]
  ]
 }
 return {make,topic,coreFor,versions,regionsFor,components}
})()
