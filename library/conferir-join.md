# Como conferir o total depois de um JOIN

O pedido 1001 vale R$ 120 e tem dois itens. O pedido 1002 vale R$ 80 e tem um item. O caixa registrou R$ 200. O relatório mostra R$ 320.

As consultas abaixo usam Spark SQL. Execute os blocos na mesma sessão. As duas views temporárias duram só até o fim da sessão.

## 1. Qual é o total na origem?

```sql
CREATE OR REPLACE TEMP VIEW vendas_exemplo AS
SELECT * FROM VALUES (1001, 120), (1002, 80) AS v(pedido, valor);

CREATE OR REPLACE TEMP VIEW itens_exemplo AS
SELECT * FROM VALUES (1001, 'A'), (1001, 'B'), (1002, 'C') AS i(pedido, item);

SELECT COUNT(*) AS pedidos, SUM(valor) AS receita FROM vendas_exemplo;
```

Você deve encontrar dois pedidos e R$ 200. Cada linha representa um pedido.

## 2. Qual pedido aparece mais de uma vez?

```sql
SELECT v.pedido, COUNT(*) AS linhas, SUM(v.valor) AS valor_no_relatorio
FROM vendas_exemplo v JOIN itens_exemplo i ON v.pedido = i.pedido
GROUP BY v.pedido ORDER BY v.pedido;
```

O pedido 1001 aparece duas vezes. Cada item recebe o valor inteiro da compra. Assim, o relatório soma 120 + 120 + 80.

## 3. Como somar apenas pedidos que têm itens?

```sql
SELECT SUM(v.valor) AS receita
FROM vendas_exemplo v
WHERE EXISTS (SELECT 1 FROM itens_exemplo i WHERE i.pedido = v.pedido);
```

O EXISTS verifica se há pelo menos um item. Cada pedido entra uma única vez e o total volta a R$ 200.

Se dois pedidos custarem R$ 120 cada, o total deve ser R$ 240. SUM(DISTINCT valor) daria R$ 120, pois descarta valores iguais mesmo quando os pedidos são diferentes.
