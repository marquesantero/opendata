## As duas equipes chegaram ao mesmo resultado?

A equipe refez em Polars um relatório que rodava em pandas. As linhas mudaram de ordem e uma proporção ganhou casas decimais. O que você compararia para decidir se a equipe pode usar o novo relatório amanhã?

Cada linha traz o código de uma estação e uma proporção. O código só aparece uma vez por relatório. Os dois relatórios precisam incluir as mesmas estações. Se faltar a leitura em um deles, ela também deve faltar no outro. Quando houver dois números finitos, aceite uma diferença absoluta menor ou igual a `tol`.

:::predict

## Compare as estações pelo código

Imprima True ou False. Compare as duas listas independentemente da ordem. Verifique as chaves antes dos valores.

**Cuidado com duplicatas**

Um dicionário mantém um único valor por chave. Antes de usá-lo com dados novos, compare o tamanho da lista com `len(dict(left))`. O que acontece se os dois últimos registros têm a mesma chave?

:::bike-equal

## Vale a pena trocar de biblioteca?

Entregue a comparação do kit. Inclua tipos, nulos e ordenação. Qual equipe se beneficiaria da execução lazy? Quando manter o código que já existe?

:::review
