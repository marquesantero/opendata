## Quanto cada loja vendeu?

A gerência quer comparar as lojas. Escreva uma consulta sobre `orders` que mostre, nesta ordem, o código da loja, a quantidade de vendas e o valor vendido. Exclua os pedidos cancelados e ordene por loja. Na conferência, veja se os zeros à esquerda continuam no código.

:::sales

A conferência deve fechar em sete vendas e R$ 650. Guarde a consulta. Na terceira etapa ela será testada sem um item e com duas compras de mesmo valor.

## O painel de uma loja perdeu R$ 40

Na cópia há uma venda sem itens. Retorne só divergências, com código do pedido, valor da venda e soma dos itens. Confira também o que acontece ao voltar para a base intacta.

:::audit

O 1006 é uma explicação possível neste teste. Uma diferença de R$ 40, sozinha, não prova a causa em outro sistema. Pergunte pela loja, pelo período e pelas regras de cancelamento.

## O relatório sobrevive a duas vendas iguais?

Trouxemos sua consulta da primeira etapa. Execute nos três cenários. A falta de um item não deve reduzir vendas. Duas compras novas de R$ 60 devem acrescentar R$ 120 ao total.

:::stress

Uma fonte com uma linha por pedido simplifica a soma. Compare com agregar itens e reconciliar por pedido. A segunda leitura ajuda a localizar falhas. Explique em que situação usaria cada caminho.

:::strategies-note

## Como explicar R$ 650 em vendas e R$ 630 em caixa?

Volte à base original. Em uma linha, mostre vendas válidas, lançamentos líquidos e a soma dos lançamentos negativos, nessa ordem. Explique a diferença à gerência e diga se liberaria o relatório com o item ausente.

:::cash

A diferença no caixa vem do estorno E09 de R$ 20 no pedido 1001. O item ausente era um incidente simulado em outra cópia. São duas investigações diferentes. Sua justificativa fica para revisão humana.

:::handoff-note
