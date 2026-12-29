## Qual é o dia dessa viagem?

O relógio da estação está três horas atrás do UTC. Uma retirada às 02h59 UTC de 2 de maio ainda pertence ao dia 1º na estação. Uma hora a mais pode mudar o relatório inteiro.

Se a mesma retirada aparece em dois dias diferentes, qual horário vale para o fechamento? Aqui a equipe encerra o dia à meia-noite da estação. Cada registro traz o próprio deslocamento em relação ao UTC. `fromisoformat` lê esse deslocamento e `astimezone` mostra o mesmo instante no relógio da estação. Nesta aula, a diferença é fixa, em horas inteiras.

:::predict

## De que lado da meia-noite?

Conte os instantes cuja data local é igual a day. O código inicial compara a data antes da conversão. Rode o primeiro caso e descubra qual viagem foi parar no dia errado.

**Teste de mesa**

Escreva dois horários em uma folha. Subtraia três horas de cada um. Compare a data do resultado com day. Agora faça o caminho inverso e confirme que recuperou o mesmo instante.

:::bike-cut

## E se o fuso mudar no verão?

Uma cidade muda de horário no verão. Qual informação deve substituir o deslocamento constante? Registre também a unidade do estoque e como tratar uma leitura sem fuso.

:::review
