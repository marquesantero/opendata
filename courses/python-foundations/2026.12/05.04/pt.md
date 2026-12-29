## A regra também pode ser um argumento

A equipe consulta a mesma lista de dois jeitos. Uma vez quer grupos de tamanho par. Depois quer grupos com pelo menos quatro pessoas. O percurso é igual. A pergunta muda.

Em `filtrar(grupos, par)`, passamos a própria função. Em `par(6)`, chamamos a função e obtemos True. O teste de paridade usa o resto da divisão, `6 % 2 == 0`.

:::predict

## Deixe a decisão com quem chama

Abra os testes para ver as duas funções. O parâmetro `regra` recebe uma delas. Use `regra(n)` no ponto da decisão.

A anotação `grupos: list[int]` documenta a entrada e `-> list[int]` descreve o retorno. O Python não verifica essas anotações automaticamente. Uma string na primeira linha do corpo, a **docstring**, explica o contrato a quem consulta a função.

:::policy

## Uma regra que recusa todos

Escreva no papel um teste para uma regra que sempre recusa. O que uma função que modifica a lista original faria com a segunda consulta?

:::review
