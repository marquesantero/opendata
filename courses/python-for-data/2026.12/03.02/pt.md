## E se abrirem outro ponto?

Filtrar a tabela uma vez por ponto funciona para dois locais. Com muitos pontos, prefira uma única passagem que atualiza o saldo de cada local. Chamamos isso de **agrupamento**. A variável `totals` vai guardar os totais.

:::batches

:::predict

## O primeiro registro de cada grupo

Comece com um dicionário vazio, `totals = {}`. A expressão `totals.get("N", 0)` procura N. Se ainda não houver uma entrada, ela devolve o valor padrão 0. A atribuição `totals["N"] = 8` cria ou atualiza a entrada.

:::start

## O último lote apagou o primeiro

Execute o código. Aparecem apenas quatro caixas em N. Ao encontrar outro lote, precisamos somar a quantidade nova ao saldo que já estava guardado. Use `totals.get(hub, 0)` para buscar esse saldo.

:::group

:::solve-group

## Uma segunda forma de conferir

Some as caixas diretamente nos três recibos. Compare o resultado com a soma dos dois grupos. Essa conferência entre totais é uma **reconciliação**.

:::check
