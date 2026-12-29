## A média que muda com o lote

A primeira remessa trouxe `[2, 2, 2]` e a segunda, `[10]`. Um colega calculou a média de cada remessa e depois tirou a média das duas. Chegou a 6. Se você colocasse as quatro leituras na mesma lista, chegaria ao mesmo resultado? Qual leitura teve mais peso na conta dele?

Cada leitura válida merece o mesmo peso. Guarde soma e quantidade entre lotes. Você pode liberar as linhas antigas assim que atualizar esses dois números.

:::predict

## Calcule a média sem juntar todos os lotes

Imprima a média global, ignorando None. Sem leituras válidas, imprima None. Faça uma passagem sem montar outra lista.

**Uma prova pequena**

Anote os pares (soma, quantidade) de cada lote. Para [2, 2, 2] e [10], some (6, 3) com (10, 1). Divida só no fim. Repita movendo uma leitura para o outro lote.

:::bike-mean

## Mude a divisão dos lotes

Reparta as mesmas linhas em lotes diferentes no kit. Em que situação a média simples das médias funciona por construção?

:::averages

:::review
