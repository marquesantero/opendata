## Zero renovações ainda é um empréstimo

Para acompanhar um exemplar, use None se estiver disponível e um inteiro se estiver emprestado. Esse inteiro conta as renovações. O dia começa sem empréstimos.

OUT só vale para um exemplar disponível e inicia o contador em zero. IN só vale para um empréstimo ativo e libera o exemplar. EXT exige um empréstimo ativo e a autorização da política.

:::predict

## Decida uma operação

Devolva `(novo_estado, aceitou)`. Se o pedido for inválido, devolva o estado anterior e False. Ações desconhecidas também são recusadas. Consulte a política apenas em EXT com empréstimo ativo.

Use `estado is None` para saber se o livro está disponível. A expressão `if estado` trataria zero e None como falsos.

:::transition

## Quando o estado não muda

Compare uma tentativa de devolução sem empréstimo com uma devolução válida. Ambas terminam com None. Como o programa sabe qual delas deve ir para as rejeições?

:::review
