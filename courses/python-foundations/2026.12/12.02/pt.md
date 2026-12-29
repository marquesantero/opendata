## Zero renovações ainda é um empréstimo

No início do dia, um exemplar na estante aparece como `None`. Assim que alguém o retira, o registro passa a mostrar `0`. O que o zero está contando? São as renovações daquele empréstimo. Enquanto o livro estiver com a pessoa, esse campo guarda um inteiro.

OUT só vale para um exemplar disponível e inicia o contador em zero. IN só vale para um empréstimo ativo e libera o exemplar. EXT exige um empréstimo ativo e a autorização da política.

:::predict

## Decida uma operação

Devolva `(novo_estado, aceitou)`. Se o pedido for inválido, devolva o estado anterior e False. Ações desconhecidas também são recusadas. Consulte a política apenas em EXT com empréstimo ativo.

Use `estado is None` para saber se o livro está disponível. A expressão `if estado` trataria zero e None como falsos.

:::transition

## Quando o estado não muda

Compare uma tentativa de devolução sem empréstimo com uma devolução válida. Ambas terminam com None. Como o programa sabe qual delas deve ir para as rejeições?

:::review
