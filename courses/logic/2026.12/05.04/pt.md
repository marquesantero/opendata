## A mochila e o violão

Uma aluna quer guardar a mochila e o violão em dois armários vizinhos. As portas 1, 3 e 4 estão livres. A porta 2 está ocupada. Temos três vagas, mas só uma dupla lado a lado. Chamamos de **contíguo** um trecho sem interrupções.

Se você somar todas as vagas, a porta 1 entra na conta. Mas ela ajuda a guardar a mochila ao lado do violão? Passe pelas quatro portas anotando, em cada uma, quantas vagas **seguidas** você acabou de encontrar.

:::decision

## A primeira porta do trecho

Avance até a porta 2 e veja o que aconteceu com a contagem. Corrija o caminho **Não** do primeiro **Se**. Compare a resposta com a dupla que você escolheu.

A condição **contagem ≥ pedido** pergunta se a contagem é maior ou igual ao número de armários pedidos. Se a resposta for sim, já temos espaço suficiente.

Quando a contagem atinge o pedido, a posição aponta para a última porta do trecho. Para voltar à primeira, usamos **posição − contagem + 1**. Na porta 4, com duas vagas seguidas, a conta é 4 − 2 + 1 = 3. Teste também pedidos de um e de três armários.

:::lockers

## A conta inclui as duas pontas

Uma família precisa de três armários juntos. A primeira sequência que atende ao pedido termina na porta 7. Desenhe as três portas e identifique seus números.

:::count
