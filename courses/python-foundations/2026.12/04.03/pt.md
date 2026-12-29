## Uma cópia dentro da outra

Cada grupo agora é uma lista com código e quantidade. Em `[["A", 2], ["B", 3]]`, a posição 0 guarda a lista de A. O acesso `grupos[0][1]` chega à quantidade 2.

Uma **cópia rasa** duplica o recipiente externo. As listas de dentro ainda são compartilhadas. Na simulação, a primeira família pede mais um lugar.

:::predict

## Copie o que vai mudar

O exemplo dá nomes às duas referências internas para que você possa compará-las no painel. Antes de somar, substitua a primeira lista da simulação por uma cópia dela.

Neste conjunto de dados sempre há pelo menos um grupo. Os valores dentro de cada grupo são uma string e um inteiro, ambos imutáveis.

A escrita `b[1] += 1` soma 1 à quantidade e grava o novo valor nessa posição. Aqui ela tem o mesmo efeito de `b[1] = b[1] + 1`.

:::nested

## E se todos os grupos mudarem?

Se todas as famílias pudessem mudar, o que você copiaria? Experimente um laço que começa com uma lista vazia e acrescenta cada grupo com `append`.

:::review
