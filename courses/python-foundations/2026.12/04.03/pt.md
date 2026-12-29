## Uma cópia dentro da outra

Cada grupo agora é uma lista com código e quantidade. Em `[["A", 2], ["B", 3]]`, a posição 0 guarda a lista de A. O acesso `grupos[0][1]` chega à quantidade 2.

A família A pede mais um lugar. Para simular a mudança, você usa `copy()` na lista de grupos, como fez na aula anterior. Agora há uma lista dentro da outra. Até onde vai essa cópia?

:::predict

## Copie o que vai mudar

No painel, compare os números das listas da família A. A **cópia rasa** cria outra lista de grupos, mas as duas ainda levam à mesma ficha de A. Antes de somar o lugar extra, troque a primeira ficha da simulação por uma cópia dela.

Neste conjunto de dados sempre há pelo menos um grupo. Os valores dentro de cada grupo são uma string e um inteiro, ambos imutáveis.

A escrita `b[1] += 1` soma 1 à quantidade e grava o novo valor nessa posição. Aqui ela tem o mesmo efeito de `b[1] = b[1] + 1`.

:::nested

## E se todos os grupos mudarem?

Se todas as famílias pudessem mudar, o que você copiaria? Experimente um laço que começa com uma lista vazia e acrescenta cada grupo com `append`.

:::review
