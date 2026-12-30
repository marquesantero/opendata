## O que a equipe de entregas precisa ver?

Para conferir os prazos, a equipe só precisa do código do pedido e da data prometida. O asterisco trouxe todas as colunas. Troque-o por `order_id` e `due_on`, nessa ordem, e confira se continuam aparecendo os mesmos dois pedidos.

:::columns

Escolher as colunas é uma **projeção**. A tabela original continua com todas as informações. Na consulta acima, o primeiro pedido tem prazo em 2 de fevereiro de 2026.

## Quais pedidos são da loja 007?

Um filtro escolhe as linhas. Rode a consulta e acrescente `AND canceled = 0` antes da ordenação. Qual pedido saiu?

:::store

Na álgebra relacional, filtrar linhas recebe o nome de **seleção**. Use `WHERE` para indicar o que cada linha precisa satisfazer. Com AND, as duas condições precisam ser verdadeiras.

## Por que a busca não encontrou ninguém?

Há três pedidos sem data de entrega. Rode a consulta com `= NULL`. Troque a comparação por `IS NULL` e observe a coluna de cancelamento.

:::missing

Uma comparação com NULL produz um resultado desconhecido. WHERE conserva só o que é verdadeiro. `IS NULL` testa a ausência diretamente. Já duas aspas simples juntas formam um texto de comprimento zero.

## Quem ainda está esperando?

A loja quer uma fila de pedidos em aberto no fim de 08/02/2026. Mostre só pedido e prazo, com o vencimento mais próximo primeiro. Desempate pelo número do pedido.

:::pending

Este arquivo é uma fotografia da loja na data de corte. Se ele passasse a incluir entregas posteriores, seria necessário verificar a data de cada evento e o momento do cancelamento.
