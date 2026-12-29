// As aulas consultam os mesmos arquivos das áreas de dados e programação.
const SqlLessons=(()=>{
const setup=`CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  store_id VARCHAR NOT NULL,
  ordered_on DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL CHECK (amount >= 0),
  canceled INTEGER NOT NULL CHECK (canceled IN (0, 1)),
  due_on DATE NOT NULL,
  delivered_on DATE
);
CREATE TABLE items (
  order_id INTEGER REFERENCES orders(order_id),
  line_id INTEGER,
  sku VARCHAR NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (order_id, line_id)
);
CREATE TABLE payments (
  event_id VARCHAR PRIMARY KEY,
  order_id INTEGER REFERENCES orders(order_id),
  posted_on DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL
);
INSERT INTO orders SELECT * FROM read_csv('orders.csv', header=true, all_varchar=true);
INSERT INTO items SELECT * FROM read_csv('items.csv', header=true, all_varchar=true);
INSERT INTO payments SELECT * FROM read_csv('payments.csv', header=true, all_varchar=true);`
const bank=`CREATE TABLE account (id INTEGER PRIMARY KEY, balance INTEGER);
INSERT INTO account VALUES (1, 630);
CREATE TABLE ledger (id INTEGER PRIMARY KEY, amount INTEGER);`
const deposit=`BEGIN;
UPDATE account SET balance = balance + 40 WHERE id = 1;
INSERT INTO ledger VALUES (1, 40);`
const inspect=`SELECT balance, (SELECT COUNT(*) FROM ledger) AS entries
FROM account WHERE id = 1;`
const scale=`CREATE TABLE tickets AS
SELECT i AS id, i % 100 AS region, 'ref-' || i AS ref
FROM range(100000) t(i);
ANALYZE tickets;`
const index='CREATE INDEX ticket_id ON tickets(id);'
const single='SELECT ref FROM tickets WHERE id = 72459;'
const broad='SELECT count(*) FROM tickets WHERE id < 99000;'
const original=`SELECT order_id, store_id, amount
FROM orders
ORDER BY order_id
LIMIT 2;`
const firstRows=[[1001,'007',120],[1002,'7',80]]
const pending=`SELECT order_id, due_on
FROM orders
WHERE delivered_on IS NULL
  AND canceled = 0
ORDER BY due_on, order_id;`
const counts=`SELECT COUNT(*) AS eligible,
       COUNT(delivered_on) AS delivered,
       SUM(CASE WHEN delivered_on <= due_on
                THEN 1 ELSE 0 END) AS on_time
FROM orders
WHERE canceled = 0`
const rates=`WITH totals AS (
${counts}
)
SELECT ROUND(100.0 * delivered / NULLIF(eligible, 0), 1) AS delivered_pct,
       ROUND(100.0 * on_time / NULLIF(delivered, 0), 1) AS on_time_pct,
       ROUND(100.0 * on_time / NULLIF(eligible, 0), 1) AS overall_pct
FROM totals;`
const joined=`FROM orders o
JOIN items i ON i.order_id = o.order_id
WHERE o.order_id IN (1001, 1002)`
const grouped=`WITH lines AS (
  SELECT order_id, SUM(amount) AS line_total
  FROM items
  GROUP BY order_id
)`
const missing='DELETE FROM items WHERE order_id = 1006;'
const duplicate=`INSERT INTO orders VALUES
  (1009, '007', DATE '2026-02-04', 60, 0, DATE '2026-02-09', NULL),
  (1010, '7', DATE '2026-02-04', 60, 0, DATE '2026-02-09', NULL);
INSERT INTO items VALUES (1009, 1, 'X', 60), (1010, 1, 'Y', 60);`
const diagnostic=`${grouped}
SELECT o.order_id, o.amount, l.line_total
FROM orders o
LEFT JOIN lines l ON o.order_id = l.order_id
WHERE o.canceled = 0
  AND (l.order_id IS NULL OR l.line_total <> o.amount)
ORDER BY o.order_id;`
const report=`SELECT store_id, COUNT(*) AS order_count, SUM(amount) AS sales_amount
FROM orders
WHERE canceled = 0
GROUP BY store_id
ORDER BY store_id;`
const storeTotals=[['007',4,420],['7',3,230]]
const recon=`SELECT
  (SELECT SUM(amount) FROM orders WHERE canceled = 0) AS sales,
  (SELECT SUM(amount) FROM payments) AS cash,
  (SELECT SUM(amount) FROM payments WHERE amount < 0) AS refunds;`
const flow=`WITH movements AS (
  SELECT event_id, posted_on, amount,
         SUM(amount) OVER (
           ORDER BY posted_on, event_id
           ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
         ) AS balance
  FROM payments
)`
const balances=[['E01',120],['E02',200],['E04',350],['E05',440],['E06',480],['E07',540],['E08',650],['E09',630]]
const totals=`${flow}
SELECT event_id, balance
FROM movements
ORDER BY posted_on, event_id;`
const lag=`${flow}
SELECT event_id, balance,
       balance - LAG(balance, 1, 0) OVER (
         ORDER BY posted_on, event_id
       ) AS change_cost
FROM movements
ORDER BY posted_on, event_id;`
const delta=balances.map(([id,b],i)=>[id,b,b-(balances[i-1]?.[1]||0)])
const months=source=>`SELECT strftime(ordered_on, '%Y-%m') AS period,
       SUM(amount) AS sales
FROM ${source}
WHERE canceled = 0
GROUP BY period
ORDER BY period;`
const csv="read_csv('orders.csv', types = {'store_id':'VARCHAR', 'amount':'DECIMAL(12,2)'})"
const parquet="read_parquet('orders.parquet')"
const doc=`LOAD json;
SELECT json_object(
  'order_id', order_id, 'store', store_id,
  'amount', amount
) AS document
FROM orders WHERE order_id = 1001;`
const sessionActions=[
 ['Abrir em A|Start in A','A',deposit+'\n'+inspect,[[670,1]]],
 ['Consultar B|Read B','B',inspect,[[630,0]]],
 ['Confirmar A|Commit A','A','COMMIT;\n'+inspect,[[670,1]]],
 ['Reler em B|Read B again','B',inspect,[[670,1]]]
]
const scenarios=[['Base original|Original data','',storeTotals],['Pedido 1006 sem itens|Order 1006 without items',missing,storeTotals],['Duas vendas de R$ 60|Two $60 sales',duplicate,[['007',5,480],['7',4,290]]]]
const topic=['primary key foreign key create table insert restrição chave estrangeira','select where null projeção filtro sort','group by having count case taxa','join left cardinalidade fanout 320','cte over sum lag janela window','commit rollback begin transação isolation concorrência','index explain analyze plano scan','parquet csv json nosql objetos leitura','receita caixa 650 630 relatório']
function make(lang){
 const L=s=>s.split('|')[lang]??s
 const step=(label,title,task,sql,expected,tip,why,options={})=>({label:L(label),title:L(title),task:L(task),sql,expected,tip:L(tip),why:L(why),...options})
 const wrongKey=`INSERT INTO items VALUES (9999, 1, 'Z', 12);`
 const checkJoin=`SELECT o.order_id, i.sku, o.amount
${joined}
ORDER BY o.order_id, i.line_id;`
 const noBase=`WITH sample(store_id, canceled, delivered) AS (
  VALUES ('A', 0, 0), ('B', 1, 0)
)
SELECT store_id,
       SUM(CASE WHEN canceled = 0 THEN 1 ELSE 0 END) AS eligible,
       ROUND(100.0 * SUM(delivered) /
         NULLIF(SUM(CASE WHEN canceled = 0 THEN 1 ELSE 0 END), 0), 1) AS pct
FROM sample GROUP BY store_id ORDER BY store_id;`
 return [
 [
 step('Consulta|Query','Quanto custaram as duas primeiras compras?|How much did the first two orders cost?',
 'A Farol guarda as compras na tabela <code>orders</code>. Execute a consulta e confira os valores dos dois primeiros pedidos. Se trocar <b>LIMIT 2</b> por <b>LIMIT 3</b>, qual compra entra na lista? Faça a troca e veja quanto ela custou.|Farol records purchases in <code>orders</code>. Run the query and check the first two amounts. Which purchase will join them if you change <b>LIMIT 2</b> to <b>LIMIT 3</b>? Try it and read off the new order’s price.',
 original,[...firstRows,[1003,'007',50]],'Mude o 2 na última linha. Mantenha ORDER BY para que “primeiros” tenha um significado preciso.|Change the 2 on the last line. Keep ORDER BY to define what “first” means.',
 '<code>SELECT</code> escolhe as colunas. <code>FROM</code> indica onde procurar. <code>ORDER BY</code> ordena as linhas e <code>LIMIT</code> limita quantas aparecem. O pedido 1003 existe mesmo tendo sido cancelado.|<code>SELECT</code> picks columns. <code>FROM</code> names the source. <code>ORDER BY</code> sorts the rows and <code>LIMIT</code> caps how many appear. Order 1003 still exists even though it was canceled.',
 {answer:original.replace('LIMIT 2','LIMIT 3'),baseline:firstRows,visual:'labels'}),
 step('Tipos|Types','As duas lojas continuam separadas?|Can you still tell the stores apart?',
 'Crie uma tabela pequena para o caixa. Antes de executar, veja como ela guarda a loja e o preço. Depois substitua <code>VARCHAR</code> por <code>INTEGER</code> e compare os códigos.|Create a small register table. Look at how it stores the store code and price. Then replace <code>VARCHAR</code> with <code>INTEGER</code> and compare the codes.',
 `CREATE TABLE sample (
  id INTEGER PRIMARY KEY,
  store VARCHAR NOT NULL,
  price DECIMAL(12,2) CHECK (price >= 0)
);
INSERT INTO sample VALUES (1, '007', 120), (2, '7', 80);
SELECT * FROM sample ORDER BY id;`,[[1,'007',120],[2,'7',80]],
 'Com INTEGER, os dois códigos viram 7. Restaure VARCHAR para guardar os zeros.|With INTEGER both codes become 7. Restore VARCHAR to keep leading zeros.',
 '<code>CREATE TABLE</code> define a estrutura. <code>INSERT</code> inclui linhas. <code>NOT NULL</code> exige um valor. <code>DECIMAL(12,2)</code> guarda até 12 dígitos, dois após o ponto. O CHECK rejeita preços negativos. Teste −1.|<code>CREATE TABLE</code> defines the structure. <code>INSERT</code> adds rows. <code>NOT NULL</code> requires a value. <code>DECIMAL(12,2)</code> holds up to 12 digits, two after the decimal point. CHECK rejects negative prices. Try −1.'),
 step('Chave|Key','O livro pode ocupar a mesma posição duas vezes?|Can the book take the same position twice?',
 'O pedido 1001 já tem um livro na posição 1 e um estojo na 2. Tente cadastrar o item Z na posição 1. Leia o erro e mude a posição para 3.|Order 1001 already has a book at position 1 and a case at 2. Try adding item Z at position 1. Read the error and move it to position 3.',
 `INSERT INTO items VALUES (1001, 1, 'Z', 12);
SELECT line_id, sku FROM items
WHERE order_id = 1001 ORDER BY line_id;`,[[1,'A'],[2,'B'],[3,'Z']],
 'No INSERT, altere o segundo valor. A combinação 1001 e 1 já existe.|Change the second value in INSERT. The pair 1001 and 1 already exists.',
 'Uma <b>chave primária</b> identifica uma linha. Em pedidos basta order_id. Em itens usamos <code>PRIMARY KEY (order_id, line_id)</code>. A posição 1 pode se repetir em outro pedido. Experimente também o par 1002 e 2.|A <b>primary key</b> identifies one row. Orders need only order_id. Items use <code>PRIMARY KEY (order_id, line_id)</code>. A different order can also have position 1. Try 1002 and 2 as well.',
 {failure:'constraint',answer:`INSERT INTO items VALUES (1001, 3, 'Z', 12);
SELECT line_id, sku FROM items
WHERE order_id = 1001 ORDER BY line_id;`}),
 step('Vínculo|Link','De quem é este item?|Which order owns this item?',
 'Tente inserir um item do pedido 9999. Esse pedido ainda não existe. Corrija a instrução para registrar Z na posição 2 do pedido 1002. Consulte os dois itens desse pedido.|Try adding an item to order 9999. It does not exist. Fix the statement to put Z at position 2 of order 1002. Return both of its items.',
 wrongKey+`
SELECT line_id, sku FROM items
WHERE order_id = 1002 ORDER BY line_id;`,[[1,'C'],[2,'Z']],
 'Use (1002, 2, \u0027Z\u0027, 12). Uma chave válida também precisa apontar para um pedido existente.|Use (1002, 2, \u0027Z\u0027, 12). The key must point to an existing order.',
 'A <b>chave estrangeira</b> liga o item a um pedido. A regra <code>REFERENCES orders(order_id)</code> impede que o item fique sem dono. Abra o esquema para ver onde ela foi declarada.|A <b>foreign key</b> links an item to an order. <code>REFERENCES orders(order_id)</code> prevents orphans. Open the schema to see the declaration.',
 {failure:'constraint',answer:`INSERT INTO items VALUES (1002, 2, 'Z', 12);
SELECT line_id, sku FROM items
WHERE order_id = 1002 ORDER BY line_id;`})
 ],
 [
 step('Colunas|Columns','O que a equipe de entregas precisa ver?|What does the delivery team need?',
 'Para conferir os prazos, a equipe só precisa do código do pedido e da data prometida. O asterisco trouxe todas as colunas. Troque-o por <code>order_id</code> e <code>due_on</code>, nessa ordem, e confira se continuam aparecendo os mesmos dois pedidos.|The delivery team needs an order ID and a due date. The star brought back every column. Replace it with <code>order_id</code> and <code>due_on</code>, in that order, and check that you still see the same first two orders.',
 'SELECT * FROM orders\nORDER BY order_id LIMIT 2;',[[1001,'2026-02-02'],[1002,'2026-02-03']],
 'Separe os dois nomes com uma vírgula depois de SELECT.|Separate both names with a comma after SELECT.',
 'Escolher as colunas é uma <b>projeção</b>. A tabela original continua com todas as informações. Na consulta acima, o primeiro pedido tem prazo em 2 de fevereiro de 2026.|Choosing columns is called <b>projection</b>. The source table keeps all its fields. The first order is due February 2, 2026.',
 {answer:'SELECT order_id, due_on FROM orders\nORDER BY order_id LIMIT 2;'}),
 step('Filtro|Filter','Quais pedidos são da loja 007?|Which orders came from store 007?',
 'Um filtro escolhe as linhas. Rode a consulta e acrescente <code>AND canceled = 0</code> antes da ordenação. Qual pedido saiu?|A filter chooses rows. Run the query, then add <code>AND canceled = 0</code> before the sort. Which order disappeared?',
 `SELECT order_id FROM orders
WHERE store_id = '007'
ORDER BY order_id;`,[[1001],[1004],[1006],[1008]],
 'A loja é texto e precisa das aspas simples. O 1003 foi cancelado.|Store codes need single quotes. Order 1003 was canceled.',
 'Na álgebra relacional, filtrar linhas recebe o nome de <b>seleção</b>. Use <code>WHERE</code> para indicar o que cada linha precisa satisfazer. Com AND, as duas condições precisam ser verdadeiras.|Relational algebra calls filtering rows <b>selection</b>. Use <code>WHERE</code> to state the conditions. With AND, both must be true.',
 {answer:`SELECT order_id FROM orders
WHERE store_id = '007' AND canceled = 0
ORDER BY order_id;`,baseline:[[1001],[1003],[1004],[1006],[1008]]}),
 step('Ausência|Missing','Por que a busca não encontrou ninguém?|Why did the search find nothing?',
 'Há três pedidos sem data de entrega. Rode a consulta com <code>= NULL</code>. Troque a comparação por <code>IS NULL</code> e observe a coluna de cancelamento.|Three orders have no delivery date. Try <code>= NULL</code>. Replace the comparison with <code>IS NULL</code> and look at the cancellation flag.',
 `SELECT order_id, canceled FROM orders
WHERE delivered_on = NULL
ORDER BY order_id;`,[[1003,1],[1007,0],[1008,0]],
 'A linha do filtro deve terminar em delivered_on IS NULL.|The filter should end with delivered_on IS NULL.',
 'Uma comparação com NULL produz um resultado desconhecido. WHERE conserva só o que é verdadeiro. <code>IS NULL</code> testa a ausência diretamente. Já duas aspas simples juntas formam um texto de comprimento zero.|A comparison with NULL yields unknown. WHERE keeps only true results. <code>IS NULL</code> tests for absence directly. Two adjacent single quotes mean a known, empty string.',
 {answer:`SELECT order_id, canceled FROM orders
WHERE delivered_on IS NULL ORDER BY order_id;`,moreSQL:"SELECT NULL IS NULL AS missing, '' IS NULL AS empty_is_missing, LENGTH('') AS size;",moreExpected:[[true,false,0]],moreLabel:L("Comparar NULL e texto vazio|Compare NULL and empty text"),baseline:[]}),
 step('Fila|Queue','Quem ainda está esperando?|Who is still waiting?',
 'A loja quer uma fila de pedidos em aberto no fim de 08/02/2026. Mostre só pedido e prazo, com o vencimento mais próximo primeiro. Desempate pelo número do pedido.|Build the open-order queue at the end of February 8, 2026. Return only order ID and due date, earliest first. Break ties by order ID.',
 'SELECT order_id, due_on\nFROM orders;',[[1007,'2026-02-06'],[1008,'2026-02-07']],
 'Procure o pedido 1003 entre os que estão sem data de entrega. Ele deve entrar na fila? Confira também qual coluna decide a ordem quando dois prazos coincidem.|Look for order 1003 among those with no delivery date. Does it belong in the queue? Check which column breaks a tie when two orders share a due date.',
 'Este arquivo é uma fotografia da loja na data de corte. Se ele passasse a incluir entregas posteriores, seria necessário verificar a data de cada evento e o momento do cancelamento.|This file is a snapshot at the cutoff. If it grew to include later deliveries, you would need event dates and the time of cancellation.',{answer:pending})
 ],


 [
 step('Contar|Count','Sete pedidos ou cinco entregas?|Seven orders or five deliveries?',
 'A equipe quer saber quantos pedidos ainda estão a caminho. Deixe o cancelado de fora e execute a consulta. A primeira coluna conta linhas e a segunda, datas de entrega preenchidas. Como usar esses dois números para acrescentar a resposta na terceira coluna?|How many orders are still on their way? Exclude the cancellation and run the query. The first column counts rows and the second counts recorded delivery dates. Use those counts to add a third column with the answer.',
 `SELECT COUNT(*) AS eligible,
       COUNT(delivered_on) AS delivered
FROM orders WHERE canceled = 0;`,[[7,5,2]],
 'Um pedido em aberto entra em qual das duas contagens? Use a diferença para criar a coluna <code>open_orders</code>.|Which count includes an open order? Use the difference between the counts to build the <code>open_orders</code> column.',
 'Uma <b>agregação</b> resume várias linhas. COUNT(*) inclui todas as linhas que passaram pelo filtro. COUNT(coluna) deixa de fora os valores NULL. AS dá um nome à coluna do resultado.|An <b>aggregate</b> summarizes rows. COUNT(*) includes every row that passed the filter. COUNT(column) leaves out NULL values. AS gives the result column a name.',
 {baseline:[[7,5]],answer:`SELECT COUNT(*) AS eligible,
       COUNT(delivered_on) AS delivered,
       COUNT(*) - COUNT(delivered_on) AS open_orders
FROM orders WHERE canceled = 0;`}),
 step('Lojas|Stores','Qual loja tem pelo menos quatro vendas?|Which store has at least four sales?',
 'Primeiro, veja o total das duas lojas. Depois inclua <code>HAVING COUNT(*) >= 4</code> entre GROUP BY e ORDER BY. Observe quem saiu.|Look at both stores first. Insert <code>HAVING COUNT(*) >= 4</code> between GROUP BY and ORDER BY. See which store disappears.',
 report,[storeTotals[0]],'WHERE age antes de agrupar. HAVING testa o resultado de cada grupo.|WHERE acts before grouping. HAVING checks the result for each group.',
 'O GROUP BY reúne os pedidos por loja. Somamos R$ 420 e R$ 230, total de R$ 650. Aplicar HAVING esconde o grupo menor no relatório. O faturamento da loja continua o mesmo.|GROUP BY collects orders by store. $420 plus $230 gives $650. HAVING hides the smaller group in this report. The underlying sales stay the same.',
 {baseline:storeTotals,answer:report.replace('ORDER BY','HAVING COUNT(*) >= 4\nORDER BY')}),
 step('Taxas|Rates','Por que 80% e 57,1% podem estar certos?|How can 80% and 57.1% both be right?',
 'Leia o CASE como uma pergunta por pedido. Se a entrega chegou até o prazo, some 1. Caso contrário, some 0. Rode as contagens e use “Calcular as taxas” para comparar os três denominadores.|Read CASE as a question for each order. Add 1 if it arrived by the deadline, otherwise 0. Run the counts and choose “Calculate rates” to compare the three denominators.',
 counts+';',[[71.4,80,57.1]],'A primeira taxa é 5/7. A segunda usa as cinco entregas. A terceira inclui os dois pedidos em aberto.|The first rate is 5/7. The second uses five deliveries. The third includes both open orders.',
 'O bloco WITH dá o nome totals às contagens para usá-las na consulta seguinte. Multiplicar por 100.0 deixa explícita a intenção de obter uma porcentagem decimal. ROUND arredonda só no final.|WITH names the counts totals for use in the following query. Multiplying by 100.0 makes the intent to compute a decimal percentage explicit. ROUND runs at the end.',
 {baseline:[[7,5,4]],answer:rates,switchLabel:L('Calcular as taxas|Calculate rates'),visual:'rates'}),
 step('Sem base|No base','Quando o painel deve mostrar um traço?|When should a dashboard show a dash?',
 'Criamos duas lojas de teste com VALUES. A tem um pedido em aberto. B só tem um cancelado. Execute e observe a diferença entre uma taxa de zero e uma taxa que não dá para calcular.|VALUES creates two test stores. A has one open order. B has only one cancellation. Run the query and compare a zero rate with a rate that cannot be computed.',
 noBase,[['A',1,0],['B',0,null]],'O grupo B precisa existir no resultado. Filtrar os cancelados com WHERE faria B desaparecer.|Group B must still appear. Filtering canceled orders with WHERE would remove B.',
 '<code>NULLIF(x, 0)</code> devolve NULL se x for zero. Assim a loja B aparece sem taxa. Para praticar, altere B para (0, 1) nas duas últimas colunas e observe a mudança.|<code>NULLIF(x, 0)</code> returns NULL when x is zero. B stays in view with no rate. Try changing B’s last two values to (0, 1) and compare.',
 {moreSQL:`SELECT store_id, COUNT(*) AS eligible,
       COUNT(delivered_on) AS delivered,
       COUNT(*) FILTER (WHERE delivered_on <= due_on) AS on_time
FROM orders WHERE canceled = 0
GROUP BY store_id ORDER BY store_id;`,moreLabel:L('Conferir as contagens por loja|Check the counts by store'),moreExpected:[['007',4,3,2],['7',3,2,2]]})
 ],
 [
 step('Pares|Pairs','Como dois pedidos viraram três linhas?|How did two orders become three rows?',
 'O pedido 1001 tem um livro e um estojo. Já o 1002 tem só uma mochila. Selecione um pedido antes de executar para ver com quais itens ele combina. Agora rode a consulta. Que produto aparece ao lado de cada um dos dois valores de R$ 120?|Order 1001 includes a book and a pencil case. Order 1002 has just a backpack. Select an order to preview the matches, then run the query. Which item appears beside each of the two $120 amounts?',
 checkJoin,[[1001,'A',120],[1001,'B',120],[1002,'C',80]],'O pedido 1001 encontra A e B. O 1002 encontra C.|1001 matches A and B. 1002 matches C.',
 'Os apelidos <code>o</code> e <code>i</code> indicam a tabela de cada coluna. JOIN combina as linhas em que a condição ON é verdadeira. A quantidade de correspondências é a <b>cardinalidade</b> da relação. Aqui um pedido pode ter vários itens.|Aliases <code>o</code> and <code>i</code> identify the source of each column. JOIN matches rows where ON is true. <b>Cardinality</b> describes how many rows can match. One order can have many items.',{visual:'join'}),
 step('Soma|Sum','De onde vieram os R$ 120 a mais?|Where did the extra $120 come from?',
 'Some a coluna que veio de orders. Depois, troque <code>o.amount</code> por <code>i.amount</code>. Por que a soma mudou se o JOIN é o mesmo?|Sum the column from orders. Now replace <code>o.amount</code> with <code>i.amount</code>. Why did the sum change with the same join?',
 `SELECT SUM(o.amount) AS total
${joined};`,[[200]],'Compare as parcelas. Os itens somam 70 + 50 + 80. Nos totais dos pedidos, aparecem 120 + 120 + 80. A quais produtos correspondem os dois valores de 120?|Compare the amounts. The items add up to 70 + 50 + 80. The order totals show 120 + 120 + 80. Which products sit beside the two 120s?',
 'A coluna de pedidos guarda o total da compra. O primeiro total se repetiu ao lado de cada produto. Se faltasse um item, a soma dos itens também perderia dinheiro. Precisamos conferir as duas fontes.|The first order total was repeated alongside its products. A missing item would also make the sum of line amounts unreliable. We need to reconcile both sources.',
 {baseline:[[320]],answer:`SELECT SUM(i.amount) AS total
${joined};`}),
 step('Grão|Grain','Como comparar totais sem repetir pedidos?|How do we compare totals once per order?',
 'Leia primeiro o trecho entre parênteses. Ele cria um resultado com uma linha por pedido. Depois veja o que o JOIN recebe. Amplie de dois pedidos para todos os não cancelados.|Start inside the parentheses. They produce one row per order. See what the JOIN receives, then expand from two orders to all noncanceled orders.',
 `${grouped}
SELECT o.order_id, o.amount, l.line_total
FROM orders o JOIN lines l ON l.order_id = o.order_id
WHERE o.order_id IN (1001,1002)
ORDER BY o.order_id;`,[[1001,120,120],[1002,80,80],[1004,150,150],[1005,90,90],[1006,40,40],[1007,60,60],[1008,110,110]],
 'Troque a condição depois de WHERE por o.canceled = 0.|Change the WHERE condition to o.canceled = 0.',
 'A soma dos itens já está na granularidade do pedido. Um JOIN simples retorna apenas pares encontrados. Se o pedido existir só de um lado, ele poderá sumir da conferência.|The items now have the same grain as orders. An inner join returns matching pairs only. An order present on only one side could disappear from this check.',
 {baseline:[[1001,120,120],[1002,80,80]],answer:`${grouped}
SELECT o.order_id, o.amount, l.line_total
FROM orders o JOIN lines l ON l.order_id = o.order_id
WHERE o.canceled = 0 ORDER BY o.order_id;`}),
 step('Ausente|Missing','Um item sumiu. Qual venda ficou sem par?|An item vanished. Which order lost its match?',
 'Retiramos da cópia o único item de uma venda. A consulta atual não encontra nenhuma divergência. Mude JOIN para LEFT JOIN e veja qual pedido reaparece.|We removed the only item of one sale from this copy. The current query finds no issues. Change JOIN to LEFT JOIN to see which order reappears.',
 diagnostic.replace('LEFT JOIN','JOIN'),[[1006,40,null]],'Com orders à esquerda, mantenha todas as vendas mesmo quando não houver um grupo de itens correspondente.|Keep every row on the orders side even if no item group matches.',
 'LEFT JOIN preserva as linhas da esquerda. Sem par, as colunas da direita ficam NULL. O filtro aceita tanto a falta do grupo quanto uma diferença de valor. O arquivo original continua intacto.|LEFT JOIN preserves rows from the left side. Unmatched right-side fields are NULL. The filter finds missing groups and amount mismatches. The source file is unchanged.',
 {extra:missing,answer:diagnostic,baseline:[]})
 ],
 [
 step('Etapas|Steps','Qual lançamento reduziu o caixa?|Which entry reduced the balance?',
 'Um cliente quer saber quando recebeu o dinheiro de volta. No caixa, pagamentos entram com sinal positivo e estornos com sinal negativo. Use <code>WITH</code> para dar nome ao conjunto de estornos. Que pedido, data e valor você informaria ao cliente?|A customer asks when the refund came through. Payments are positive in the cash ledger and refunds are negative. Use <code>WITH</code> to name the set of refunds. Which order ID, date and amount would you give the customer?',
 `WITH refunds AS (
  SELECT * FROM payments WHERE amount < 0
)
SELECT order_id, posted_on, amount
FROM refunds ORDER BY posted_on, event_id;`,[[1001,'2026-02-06',-20]],'Procure o evento E09 na tabela payments.|Look for E09 in payments.',
 'Esse resultado nomeado é uma <b>CTE</b>. Ele existe dentro da instrução que começa em WITH. A venda foi feita em janeiro. O estorno entrou no caixa em fevereiro.|This named result is a <b>CTE</b>. It exists within the statement starting with WITH. The sale happened in January. The refund affected February cash.'),
 step('Saldo|Balance','Quanto havia no caixa depois de cada evento?|What was the balance after each event?',
 'Começamos com saldo zero. Rode a consulta e siga os três eventos de 1º de fevereiro. Confira o saldo antes e depois do estorno.|Start with a zero balance. Follow the three events on February 1. Check the balance before and after the refund.',
 totals,balances,'Após E02, E04 e E05, os saldos são 200, 350 e 440. O estorno reduz 650 para 630.|Balances after E02, E04 and E05 are 200, 350 and 440. The refund takes 650 down to 630.',
 'Uma função de <b>janela</b> mantém cada lançamento visível. OVER define a ordem. O trecho ROWS soma desde a primeira linha da sequência até a linha atual. A ordenação final organiza a apresentação.|A <b>window function</b> keeps every entry visible. OVER defines the order. ROWS sums from the first row through the current one. The final sort determines display order.',{visual:'cash'}),
 step('Desempate|Ties','E se o arquivo vier ao contrário?|What if the file arrives backwards?',
 'Carregamos os pagamentos em ordem inversa. Agora a janela só usa o dia. Acrescente <code>event_id</code> depois de <code>posted_on</code> dentro de OVER para garantir a mesma sequência.|We loaded payments in reverse order. The window uses only the date. Add <code>event_id</code> after <code>posted_on</code> inside OVER to guarantee the same sequence.',
 totals.replace('ORDER BY posted_on, event_id','ORDER BY posted_on'),balances,
 'Se dois lançamentos têm a mesma data, qual deles vem primeiro? Mesmo que duas execuções coincidam, procure uma segunda coluna que defina a ordem dentro daquele dia.|When two entries share a date, which one comes first? Even if two runs agree, look for a second column that fixes the order within that day.',
 'Para esta atividade, a regra é ordenar eventos do mesmo dia pelo código. Um código único produz uma ordem estável, mas só representa a ordem real se a origem der essa garantia.|Our exercise orders same-day events by ID. A unique ID gives stable ordering. It reflects actual chronology only when the source guarantees it.',
 {extra:'CREATE TEMP TABLE reversed AS SELECT * FROM payments ORDER BY event_id DESC; DELETE FROM payments; INSERT INTO payments SELECT * FROM reversed;',answer:totals,tie:true}),
 step('Variação|Change','O que mudou de uma linha para a próxima?|What changed from one row to the next?',
 'Use o saldo anterior para medir a variação de cada movimento. Localize a única variação negativa. Experimente trocar o valor inicial 0 de LAG por NULL.|Subtract the previous balance to measure each change. Find the only negative change. Try replacing the default 0 in LAG with NULL.',
 lag,delta,'O terceiro argumento de LAG fornece um valor para quando não existe linha anterior.|LAG’s third argument supplies a default when there is no preceding row.',
 '<code>LAG(balance, 1, 0)</code> volta uma posição e usa zero antes do primeiro evento. A CTE calcula o saldo em uma etapa. A consulta externa compara os saldos na seguinte.|<code>LAG(balance, 1, 0)</code> looks back one row and uses zero before the first event. The CTE computes balances. The outer query compares them.')
 ],


 [
 step('Desfazer|Undo','O caixa mudou, mas o lançamento falhou|The balance changed but the entry failed',
 'A conta de teste começa com R$ 630. Alguém inicia um depósito de R$ 40, mas desiste antes de confirmar. Anote o saldo que espera ver depois do <code>ROLLBACK</code> e acompanhe a simulação. Em qual momento o valor muda?|The test account starts at $630. A customer starts a $40 deposit, then cancels before confirming. Predict the balance after <code>ROLLBACK</code> and follow it through the simulation. When does it change?',
 deposit+'\nROLLBACK;\n'+inspect,[[630,0]],'Anote o saldo e conte os lançamentos antes e depois do <code>ROLLBACK</code>. Se só o saldo voltasse ao valor inicial, que vestígio do depósito sobraria?|Record the balance and count the ledger entries before and after <code>ROLLBACK</code>. If only the balance returned to its original value, what trace of the deposit would remain?',
 'Uma <b>transação</b> agrupa mudanças que precisam acontecer juntas. BEGIN abre o grupo. ROLLBACK desfaz tudo desde o início da transação. Aqui testamos a desistência de propósito.|A <b>transaction</b> groups changes that must happen together. BEGIN starts the group. ROLLBACK undoes the whole group. Here we explicitly chose to cancel.',
 {extra:bank}),
 step('Confirmar|Commit','O que precisa mudar junto?|What must change together?',
 'Troque ROLLBACK por COMMIT. Confirme que tanto o saldo como a quantidade de lançamentos mudaram. A conta e o histórico são tabelas de teste independentes dos pedidos.|Replace ROLLBACK with COMMIT. Check that both the balance and entry count change. The account and ledger are practice tables separate from orders.',
 deposit+'\nROLLBACK;\n'+inspect,[[670,1]],'Use COMMIT antes de consultar o saldo.|Use COMMIT before reading the balance.',
 'Confirmar as duas escritas juntas garante atomicidade. Se o programa esquecer de emitir uma das instruções, o banco não adivinha a regra de negócio. Por isso testamos também o resultado.|Committing the two writes together gives atomicity. The database cannot infer a business rule if a statement is omitted. Check the result too.',
 {extra:bank,baseline:[[630,0]],answer:deposit+'\nCOMMIT;\n'+inspect}),
 step('Sessões|Sessions','O gerente já consegue ver o depósito?|Can the manager see the deposit yet?',
 'A é o caixa. B é a tela do gerente. Execute as quatro ações na ordem indicada. Aqui as duas conexões continuam abertas entre uma ação e outra. Observe B antes e depois da confirmação.|A is the cashier. B is the manager’s screen. Run the four actions in order. Both connections stay open between actions. Observe B before and after the commit.',
 deposit+'\n'+inspect,[[670,1]],'Reinicie as sessões para começar outra vez. Na leitura de B antes do COMMIT, procure 630 e nenhum lançamento.|Reset both sessions to start over. In B before the commit, look for 630 and no entries.',
 'O DuckDB usa isolamento por snapshot. A lê o que acabou de escrever. B faz uma nova consulta em cada leitura e enxerga a última versão confirmada. Uma leitura bloqueada ficaria esperando. Aqui B recebe a versão anterior.|DuckDB uses snapshot isolation. A can read its own writes. B starts a fresh query for each read and sees the latest committed version. A blocked reader would wait. Here B reads the previous version.',
 {extra:bank,sessions:true}),
 step('Falha|Failure','Como evitar meio depósito?|How do you prevent a half-posted deposit?',
 'O lançamento 1 já existe. Tente repetir o mesmo depósito. O banco rejeita a chave duplicada. Refaça o exemplo com o código 2 para um depósito novo de R$ 40.|Entry 1 already exists. Try the same deposit again. The database rejects the duplicate key. Use ID 2 for a new $40 deposit.',
 deposit+'\nCOMMIT;\n'+inspect,[[670,2]],
 'Troque apenas o primeiro valor em VALUES (1, 40). O saldo inicial já inclui o lançamento antigo.|Change only the first value in VALUES (1, 40). The starting balance already includes the old entry.',
 'O erro impede o COMMIT. Nesta etapa, o laboratório descarta a conexão ao reiniciar o exemplo. Em uma aplicação, trate a exceção, execute ROLLBACK e verifique se a operação original já foi confirmada antes de tentar de novo.|The error prevents COMMIT. This lab discards the connection when resetting the example. In an application, catch the error, roll back and verify whether the original operation committed before retrying.',
 {extra:bank+'\nINSERT INTO ledger VALUES (1, 10);',failure:'constraint',answer:deposit.replace('(1, 40)','(2, 40)')+'\nCOMMIT;\n'+inspect})
 ],
 [
 step('Volume|Volume','Um código entre cem mil|One ID out of a hundred thousand',
 'Quem está no atendimento procura um único código, 72459. A tabela <code>tickets</code> tem 100 mil registros numerados de 0 a 99999. Execute a busca. Depois use a opção de contagem para conferir quantas linhas passam pelo filtro mais amplo.|Support needs one ticket, 72459, out of 100,000 in <code>tickets</code>. The IDs run from 0 to 99999. Run that lookup, then use the count option to see how many rows match the wider filter.',
 single,[['ref-72459']],'A busca por igualdade retorna uma referência. O filtro id < 99000 inclui o zero.|Equality returns one reference. The filter id < 99000 includes zero.',
 'Chamamos um filtro de <b>seletivo</b> quando ele conserva uma parte pequena da tabela. Procurar um ID e ler 99% dos dados pedem estratégias diferentes.|A <b>selective</b> filter keeps a small share of the table. Looking up one key and reading 99% of rows can favor different strategies.',
 {extra:scale,moreSQL:broad,moreLabel:L('Contar o filtro amplo|Count the broad filter'),moreExpected:[[99000]],visual:'scale'}),
 step('Plano|Plan','Onde o banco procurou a linha?|Where did the database look?',
 'Leia o plano de baixo para cima. Procure SCAN e o nome da tabela. Compare a estimativa de EXPLAIN com a execução real em EXPLAIN ANALYZE.|Read the plan from the bottom up. Find SCAN and the table name. Compare the EXPLAIN estimate with an actual EXPLAIN ANALYZE run.',
 'EXPLAIN '+single,'plan','Quantas linhas saíram do operador de leitura? Procure a condição do filtro no plano. Uma única linha no resultado basta para saber quantas o banco examinou?|How many rows came out of the scan? Locate the filter in the plan. If the result has just one row, can you tell how many the database examined?',
 'O otimizador usa estatísticas para escolher um plano. ANALYZE tickets atualiza estatísticas. Já EXPLAIN ANALYZE executa a instrução e coleta medidas. Use-o com cuidado em operações de escrita.|The optimizer uses statistics to pick a plan. ANALYZE tickets refreshes statistics. EXPLAIN ANALYZE actually executes the statement and collects measurements. Use care with writes.',
 {extra:scale,moreSQL:'EXPLAIN ANALYZE '+single,moreLabel:L('Medir a consulta|Measure query'),moreExpected:'plan'}),
 step('Índice|Index','Criar o índice mudou o plano?|Did an index change the plan?',
 'Compare a mesma busca antes e depois do índice. O valor procurado é o mesmo. No plano medido, procure a linha Type e registre o tipo de leitura escolhido.|Compare the same lookup before and after creating an index. The target is unchanged. In the measured plan, find Type and record the chosen scan.',
 'EXPLAIN ANALYZE '+single,'plan','Compare Sequential Scan e Index Scan. O banco decide se usa o índice.|Compare Sequential Scan and Index Scan. The engine chooses whether to use the index.',
 'O índice é uma estrutura extra para localizar registros. Ele custa espaço e trabalho nas escritas. Um plano pode preferir varrer a tabela. A presença de CREATE INDEX não prova que a consulta o usou.|An index is an extra structure for finding records. It costs space and write work. The plan may still prefer a scan. CREATE INDEX alone does not show that a query used it.',
 {extra:scale,moreSQL:index+'\nEXPLAIN ANALYZE '+single,moreLabel:L('Criar índice e medir|Index and measure'),moreExpected:'plan',memo:'index'}),
 step('Decisão|Decision','Você manteria o índice?|Would you keep the index?',
 'Compare os planos para uma busca pontual e para o filtro que devolve 99 mil IDs. O índice está presente nos dois casos. Quem usa mais o relatório e com que frequência?|Compare plans for one lookup and for a filter matching 99,000 IDs. Both have the index. Who uses this report most often and how frequently?',
 'EXPLAIN ANALYZE '+single,'plan','Procure as linhas que saem da leitura da tabela, antes do COUNT.|Look at rows emitted by the table scan before COUNT.',
 'Uma linha no resultado de COUNT pode resumir milhares. Separe linhas devolvidas, linhas efetivamente lidas e tempo. Uma única medição neste navegador não prevê o desempenho em produção.|One COUNT result may summarize thousands of rows. Separate rows returned from rows actually read and elapsed time. One browser measurement cannot predict production performance.',
 {extra:scale+'\n'+index,moreSQL:'EXPLAIN ANALYZE '+broad,moreLabel:L('Medir o filtro amplo|Measure the broad filter'),moreExpected:'plan',memo:'plan'})
 ],
 [
 step('Documento|Document','Como uma loja consultaria só o pedido 1001?|How could a store look up just order 1001?',
 'Durante uma ligação, o atendente consulta uma compra por vez. Monte um documento JSON para o pedido 1001 com o código, a loja e o valor. Agora consulte o pedido 1002. Qual campo você usou para conferir se os dois vieram da mesma loja?|A support agent looks up one purchase at a time. Build a JSON document with the order ID, store and amount for order 1001. Now look up 1002. Which field tells you whether both orders came from the same store?',
 doc,'json','Procure <code>007</code> no JSON. As aspas indicam que o código é texto. Como ele apareceria se tivesse sido convertido em número antes de montar o documento?|Find <code>007</code> in the JSON. The quotes tell you it is text. What would the code look like if the program had converted it to a number first?',
 'Em um banco de documentos, o pedido poderia ser a chave de acesso. Aqui o SQL apenas monta o JSON. Para obter vendas mensais, consultas individuais por chave podem exigir muitas leituras. O padrão de acesso orienta o desenho.|A document store might use order ID as the lookup key. Here SQL only builds the JSON. Monthly sales could require many individual reads in a key-based system. Access patterns guide design.',
 {moreSQL:doc.replace('1001','1002'),moreLabel:L('Consultar 1002|Look up 1002'),moreExpected:'json2'}),
 step('CSV|CSV','Quanto foi vendido em cada mês?|How much sold each month?',
 'Leia orders.csv diretamente. Fixe o tipo da loja para preservar 007. Agrupe pelo mês da compra e exclua cancelados. Compare janeiro e fevereiro.|Read orders.csv directly. Specify a text store code to keep 007. Group by purchase month and exclude cancellations. Compare January and February.',
 months(csv),[['2026-01',200],['2026-02',450]],'Use a data do pedido, não a de entrega.|Use order date instead of delivery date.',
 'Um CSV registra campos como texto. O leitor precisa interpretar delimitadores e tipos. <code>strftime</code> transforma a data em ano e mês. O ano impede misturar janeiros de anos diferentes.|CSV stores fields as text. The reader must interpret separators and types. <code>strftime</code> extracts year and month. The year keeps different Januaries apart.',{visual:'files'}),
 step('Parquet|Parquet','Os dois arquivos contam a mesma história?|Do both files tell the same story?',
 'O arquivo Parquet guarda os mesmos oito pedidos por coluna, com tipos definidos. Rode a mesma consulta nos dois formatos. Compare o resultado antes de olhar o tamanho dos arquivos.|Parquet stores the same eight orders by column with explicit types. Run the same query on both formats. Compare the results before comparing file sizes.',
 'LOAD parquet;\n'+months(parquet),[['2026-01',200],['2026-02',450]],'A loja espera 200 em janeiro e 450 em fevereiro nos dois formatos.|Both formats should return 200 in January and 450 in February.',
 'O Parquet pode ler só as colunas necessárias. Com oito linhas, os metadados podem ocupar mais espaço que os dados. Os tamanhos mostrados são os arquivos completos. Eles não medem bytes varridos pela consulta.|Parquet can read only the required columns. With eight rows, metadata may outweigh data. The displayed sizes are for whole files. They do not measure bytes scanned by a query.',
 {visual:'files',moreSQL:months(csv),moreLabel:L('Comparar com CSV|Compare CSV'),moreExpected:[['2026-01',200],['2026-02',450]]}),
 step('Objetos|Objects','Como encontrar fevereiro sem abrir janeiro?|How can you find February without opening January?',
 'Crie uma sugestão de endereço por mês. Imagine que cada endereço é o começo do nome de vários objetos. Como você pediria só os de fevereiro?|Generate a suggested address for each month. Imagine each address starts the name of several objects. How would you request only February?',
 `SELECT strftime(ordered_on,'orders/year=%Y/month=%m/') AS prefix,
       COUNT(*) AS records
FROM orders GROUP BY prefix ORDER BY prefix;`,[['orders/year=2026/month=01/',3],['orders/year=2026/month=02/',5]],
 'Aqui queremos todos os registros da origem, inclusive o cancelado.|Here we keep all source rows including the cancellation.',
 'Um prefixo como <code>orders/year=2026/month=02/</code> ajuda a selecionar objetos antes da leitura. A consulta só desenha os nomes. Não há serviço de nuvem conectado. Uma pasta por pedido criaria muitos arquivos pequenos.|A prefix like <code>orders/year=2026/month=02/</code> helps select objects before reading. This query only designs names. No cloud service is connected. One folder per order could create many tiny files.',
 {memo:'prefix'})
 ],
 [
 step('Vendas|Sales','Quanto cada loja vendeu?|How much did each store sell?',
 'A gerência quer comparar as lojas. Escreva uma consulta sobre <code>orders</code> que mostre, nesta ordem, o código da loja, a quantidade de vendas e o valor vendido. Exclua os pedidos cancelados e ordene por loja. Na conferência, veja se os zeros à esquerda continuam no código.|Management wants to compare stores. Query <code>orders</code> for the store code, sales count and sales amount, in that order. Leave out canceled orders and sort by store. Check the result for store codes with leading zeros.',
 'SELECT *\nFROM orders;',storeTotals,'Use COUNT(*), SUM(amount) e GROUP BY store_id. A fonte contém uma linha por pedido.|Use COUNT(*), SUM(amount) and GROUP BY store_id. There is one source row per order.',
 'A conferência deve fechar em sete vendas e R$ 650. Guarde a consulta. Na terceira etapa ela será testada sem um item e com duas compras de mesmo valor.|Reconcile to seven sales and $650. Keep your query. Step three tests it against a missing item and two equal-price sales.',{answer:report,shared:true}),
 step('Auditoria|Audit','O painel de uma loja perdeu R$ 40|A store dashboard is $40 short',
 'Na cópia há uma venda sem itens. Retorne só divergências, com código do pedido, valor da venda e soma dos itens. Confira também o que acontece ao voltar para a base intacta.|One sale in this copy has no items. Return discrepancies only, showing order ID, sale amount and line total. Check the intact data too.',
 'SELECT order_id, amount FROM orders ORDER BY order_id;',[[1006,40,null]],
 'Agrupe items antes de ligar com orders. Preserve a venda mesmo sem par. Trate o NULL explicitamente.|Group items before joining orders. Keep unmatched orders and test NULL explicitly.',
 'O 1006 é uma explicação possível neste teste. Uma diferença de R$ 40, sozinha, não prova a causa em outro sistema. Pergunte pela loja, pelo período e pelas regras de cancelamento.|1006 explains this exercise. A $40 discrepancy alone does not establish the cause in another system. Ask about store, period and cancellation policy.',{answer:diagnostic,scenario:'audit'}),
 step('Pressão|Stress test','O relatório sobrevive a duas vendas iguais?|Can the report handle two equal-price sales?',
 'Trouxemos sua consulta da primeira etapa. Execute nos três cenários. A falta de um item não deve reduzir vendas. Duas compras novas de R$ 60 devem acrescentar R$ 120 ao total.|Your report from step one is back. Run it in all three scenarios. A missing line must not lower sales. Two new $60 sales should add $120.',
 'SELECT *\nFROM orders;',storeTotals,'Imagine dois pedidos de mesmo valor. Se você usar <code>DISTINCT</code> apenas no preço, quantos deles vão entrar na soma?|Imagine two orders for the same amount. If you apply <code>DISTINCT</code> to the amount alone, how many will count toward the total?',
 'Uma fonte com uma linha por pedido simplifica a soma. Compare com agregar itens e reconciliar por pedido. A segunda leitura ajuda a localizar falhas. Explique em que situação usaria cada caminho.|One row per order simplifies the total. Compare this with aggregating lines and reconciling each order. The second approach helps locate issues. Explain when you would use each.',
 {answer:report,shared:true,scenario:'report',memo:'strategies'}),
 step('Entrega|Handoff','Como explicar R$ 650 em vendas e R$ 630 em caixa?|Why $650 in sales and $630 in cash?',
 'Volte à base original. Em uma linha, mostre vendas válidas, lançamentos líquidos e a soma dos lançamentos negativos, nessa ordem. Explique a diferença à gerência e diga se liberaria o relatório com o item ausente.|Use the original data. Return one row with eligible sales, net payments and the sum of negative postings, in that order. Explain the difference and decide whether to release the report with a missing item.',
 `SELECT SUM(amount) AS sales
FROM orders WHERE canceled = 0;`,[[650,630,-20]],
 'Some cada tabela separadamente. Use uma subconsulta entre parênteses por medida para evitar multiplicar vendas.|Sum each table separately. One parenthesized subquery per measure avoids multiplying sales.',
 'A diferença no caixa vem do estorno E09 de R$ 20 no pedido 1001. O item ausente era um incidente simulado em outra cópia. São duas investigações diferentes. Sua justificativa fica para revisão humana.|The cash difference comes from refund E09 for $20 on order 1001. The missing item was a simulated incident in another copy. These are separate investigations. A human reviewer should evaluate your rationale.',
 {answer:recon,memo:'handoff',deliver:true})
 ]
 ]
}
return {make,setup,topic,scenarios,sessionActions}
})()

