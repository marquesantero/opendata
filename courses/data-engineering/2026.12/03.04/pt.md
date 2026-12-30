## Como dois pedidos viraram três linhas?

O pedido 1001 tem um livro e um estojo. Já o 1002 tem só uma mochila. Selecione um pedido antes de executar para ver com quais itens ele combina. Agora rode a consulta. Que produto aparece ao lado de cada um dos dois valores de R$ 120?

:::items

Os apelidos `o` e `i` indicam a tabela de cada coluna. JOIN combina as linhas em que a condição ON é verdadeira. A quantidade de correspondências é a **cardinalidade** da relação. Aqui um pedido pode ter vários itens.

## De onde vieram os R$ 120 a mais?

Some a coluna que veio de orders. Depois, troque `o.amount` por `i.amount`. Por que a soma mudou se o JOIN é o mesmo?

:::doubled

A coluna de pedidos guarda o total da compra. O primeiro total se repetiu ao lado de cada produto. Se faltasse um item, a soma dos itens também perderia dinheiro. Precisamos conferir as duas fontes.

## Como comparar totais sem repetir pedidos?

Leia primeiro o trecho entre parênteses. Ele cria um resultado com uma linha por pedido. Depois veja o que o JOIN recebe. Amplie de dois pedidos para todos os não cancelados.

:::grain

A soma dos itens já está na granularidade do pedido. Um JOIN simples retorna apenas pares encontrados. Se o pedido existir só de um lado, ele poderá sumir da conferência.

## Um item sumiu. Qual venda ficou sem par?

Retiramos da cópia o único item de uma venda. A consulta atual não encontra nenhuma divergência. Mude JOIN para LEFT JOIN e veja qual pedido reaparece.

:::unmatched

LEFT JOIN preserva as linhas da esquerda. Sem par, as colunas da direita ficam NULL. O filtro aceita tanto a falta do grupo quanto uma diferença de valor. O arquivo original continua intacto.
