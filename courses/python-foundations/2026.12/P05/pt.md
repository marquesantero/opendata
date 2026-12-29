## Reservas para três travessias

O barco tem cinco lugares. Os grupos chegam na ordem `[3, 2, 1]`. A travessia comum aceita quem couber. Na última saída do dia é preciso guardar pelo menos um lugar para a equipe. A saída especial só recebe grupos do tamanho indicado, se couberem.

Pense nas três travessias como planos para a mesma fila. A cada simulação, devolva os cinco lugares ao barco e comece pelo grupo de três. Mesmo depois de recusar um grupo, confira se o próximo pode embarcar. Registre os grupos aceitos e os lugares livres em cada plano.

:::predict

## Uma função, três políticas

Escreva `def reservar(fila, livres, regra):` no editor vazio. A cada grupo, consulte `regra(tamanho, livres)` com o saldo atual. A política devolve um booleano. Se ela aprovar, registre o tamanho e desconte os lugares.

Devolva a tupla `(aceitos, livres)`. Use uma lista nova a cada chamada e preserve a fila. Abra os testes para ver as políticas fornecidas. A quarta chamada repete a primeira. A última linha mostra a fila original.

Inclua uma docstring, anote os tipos que conhece e acrescente um exemplo em comentário com `#`. Baixe seu programa para revisão.

Por exemplo, se a fila for `[6, 2]` e houver quatro lugares, a regra comum recusa o primeiro grupo e aceita o segundo. O retorno é `([2], 2)`.

:::reserve

## Um barco menor, uma regra nova

Agora só entram grupos de até duas pessoas, se houver vagas. Para cinco lugares e `[3, 2, 1]`, anote quem entraria. Você consegue fazer isso sem tocar no laço de reservas?

Este editor começa com uma cópia da sua primeira solução. Se estiver vazio, copie a função da etapa 2. Acrescente `def dupla(n, vagas):` fora de `reservar`, alinhada à esquerda. Os tamanhos são inteiros positivos.

:::limited

Baixe o arquivo. Mostre a outra pessoa como trocar a regra. Peça que ela teste duas chamadas seguidas e explique por que o resultado da primeira continua intacto.

:::review
