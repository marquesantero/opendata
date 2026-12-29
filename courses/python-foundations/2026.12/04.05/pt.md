## Um catálogo sem duplicatas

O parceiro reenviou parte do catálogo. Desta vez, ver o mesmo código duas vezes significa que recebemos o mesmo bilhete de novo. A equipe quer duas listas, uma para publicar e outra para investigar.

Em `["B", "A", "B", "B"]`, B chegou antes de A. Cada novo B vai para a segunda lista. Ordenar os códigos em ordem alfabética colocaria A na frente de B.

:::predict

## Monte as duas listas

Use `in` para consultar um conjunto. Para cada código que chega, decida primeiro se ele já chegou antes. Depois atualize o conjunto e a lista apropriada.

Você pode usar uma **compreensão** como `[x for x in codigos if x != ""]` para filtrar vazios. Aqui os códigos já vêm preenchidos. Um laço explícito ajuda a acompanhar as duas listas.

:::catalog

## A contagem pode enganar?

Conte as entradas das duas listas. Por que a soma precisa ser igual ao tamanho da entrada? Dê um exemplo em que a conta fecha e a ordem está errada.

:::review
