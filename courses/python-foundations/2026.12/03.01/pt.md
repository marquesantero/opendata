## Três caminhos no cais

Na bilheteria, `quantidade is None or quantidade == ""` detectaria qualquer uma das duas formas de ausência. Com `or`, basta uma condição verdadeira. Com `and`, as duas precisam ser verdadeiras.

No cais, a equipe quer saber **por que** um grupo não embarcou. Primeiro confira o bilhete. Depois veja se o grupo cabe. A palavra `elif` introduz uma nova pergunta, feita apenas se a anterior foi falsa. O `else` cobre o que sobrou.

:::priority

## Um lugar de diferença

A expressão `not bilhete` inverte o valor lógico de `bilhete`. O teste `grupo < livres` pergunta se sobrará espaço. Já `grupo <= livres` admite também a igualdade.

:::gate

## Uma condição ou duas decisões?

Experimente trocar `elif` por um segundo `if`. Execute o caso sem bilhete e observe a saída. Depois desfaça a mudança.

:::prints
