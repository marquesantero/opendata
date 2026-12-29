## E se abrirem outro ponto?

Filtrar a tabela uma vez por ponto funciona para dois locais. Com muitos pontos, prefira uma única passagem que atualiza o saldo de cada local. Chamamos isso de **agrupamento**. A variável `totals` vai guardar os totais.

:::batches

:::predict

## O primeiro registro de cada grupo

Comece com um dicionário vazio, `totals = {}`. A expressão `totals.get("N", 0)` procura N. Se ainda não houver uma entrada, ela devolve o valor padrão 0. A atribuição `totals["N"] = 8` cria ou atualiza a entrada.

:::start

## O último lote apagou o primeiro

Execute o programa e procure N. O que aconteceu com as oito caixas do primeiro lote quando chegaram mais quatro? A cada linha, o programa está substituindo o saldo. Antes de gravar o novo valor, recupere o anterior com `totals.get(hub, 0)` e some as caixas que acabaram de chegar.

:::group

:::solve-group

## Uma segunda forma de conferir

Some as caixas diretamente nos três recibos. Compare o resultado com a soma dos dois grupos. Essa conferência entre totais é uma **reconciliação**.

:::check
