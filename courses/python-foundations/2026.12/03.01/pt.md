## Três caminhos no cais

Na bilheteria, `quantidade is None or quantidade == ""` detectaria qualquer uma das duas formas de ausência. Com `or`, basta uma condição verdadeira. Com `and`, as duas precisam ser verdadeiras.

No cais, a equipe quer saber **por que** um grupo não embarcou. Primeiro confira o bilhete. Depois veja se o grupo cabe. A palavra `elif` introduz uma nova pergunta, feita apenas se a anterior foi falsa. O `else` cobre o que sobrou.

:::priority

## Um lugar de diferença

Imagine três pessoas diante dos três últimos lugares. `grupo < livres` deixaria alguém de fora? Compare com `grupo <= livres`, que também aceita a igualdade. Na verificação do bilhete, `not bilhete` inverte a resposta para que você possa tratar a falta de bilhete primeiro.

:::gate

## Uma condição ou duas decisões?

Experimente trocar `elif` por um segundo `if`. Execute o caso sem bilhete e observe a saída. Depois desfaça a mudança.

:::prints
