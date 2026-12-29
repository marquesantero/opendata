## Por que contar de novo?

A equipe quer saber quantas visitas trouxeram caixas. O filtro abaixo procura texto em todas as colunas. Para investigar os zeros sem confundir índice e quantidade, ordene por `boxes`.

:::visits

:::check

## Veja a repetição acontecer

Leia `for n in boxes:` como “para cada valor da lista boxes, chame o valor da vez de n”. A linha recuada se repete. O nome `n` muda de valor a cada volta.

:::trace

## Um contador começa em zero

O caminhão que traz oito caixas conta como uma visita. Por isso, comece com `count = 0` antes do laço e acrescente **uma** unidade quando houver carga. O `if` que verifica a carga fica dentro do laço. A linha que aumenta `count` fica dentro do `if`, com oito espaços de recuo.

:::count

:::solve-count

## Confira com papel e lápis

Agora use a lista `[0, 2, 0, 9]`. Anote o valor de count após cada volta, inclusive quando ele não muda.

:::predict
