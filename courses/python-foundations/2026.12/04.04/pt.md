## Quatro formas de guardar os bilhetes

Uma **lista** guarda a ordem das chamadas. Uma **tupla**, como `("A", 2)`, mantém o par em posições fixas. Para ler o par, use `codigo, quantidade = par`. Você pode trocar os valores dos nomes depois, mas não substituir um item da tupla.

Um **conjunto** guarda valores únicos. Comece com `set()` e use `add`. Para associar cada código ao número de lugares, use um **dicionário**, como `{"A": 2}`. As chaves são únicas.

:::predict

## Dois pedidos com o mesmo código

Aqui cada linha representa lugares **adicionais**. Em `totais.get(codigo, 0)`, o zero só é usado se a chave ainda não existir. Guarde a soma com `totais[codigo] = ...`.

Transforme cada linha em uma tupla com `tuple(linha)` e desempacote o par. Observe o que acontece se você apenas atribuir a quantidade mais recente.

:::stock

## Quando basta um conjunto?

Você só precisa saber se um código apareceu. O que se perde ao usar `set` em vez da lista?

:::review
