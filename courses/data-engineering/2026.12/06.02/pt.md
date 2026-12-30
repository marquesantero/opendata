## Quatro tarefas somam 20 s. Quando o relatório sai?

O arquivo foi dividido em quatro partes, as partições. Cada uma vira uma tarefa. Uma vaga, ou slot, só pode executar uma tarefa por vez. Leia as barras da esquerda para a direita. Em que segundo todos os resultados estão disponíveis?

:::step-1

Ao fim de 2 segundos, três tarefas já terminaram. Com quatro vagas, a mais longa também começou no instante zero e termina no segundo 14. É quando a próxima etapa pode começar. Os 20 segundos somam o trabalho das quatro tarefas, inclusive o que aconteceu ao mesmo tempo.

## Por que duas vagas às vezes bastam?

Use duas vagas. Compare a fila original com a tarefa longa na frente. O desenho coloca a próxima tarefa na primeira vaga livre. Veja em que momento a de 14 segundos começa.

:::step-2

A etapa cai de 16 para 14 segundos. Você não ganhou capacidade. Mudou a ordem de trabalho. Em produção, estimativas de tamanho e histórico ajudam a escolher o que iniciar primeiro.

## Vale a pena dividir a maior partição?

A tarefa de 14 segundos pode virar duas de 7. Teste a divisão e acrescente o custo de iniciar cada tarefa. Compare dois e quatro slots. Observe também quanto tempo as vagas passam ociosas.

:::step-3

Mais partições podem distribuir melhor a carga. Elas também aumentam custos de agendamento e aberturas de arquivo. Dividir só funciona quando as partes podem rodar separadamente e o resultado permite combinação.

## O último worker a terminar decide o prazo

O programa calcula até quando cada vaga ficará ocupada. A função devolve a soma desses tempos. Corrija o retorno para medir a duração da etapa e confira os três cenários.

:::step-4

Uma vaga ociosa não acelera automaticamente a tarefa presa em outra. Antes de ampliar a infraestrutura, veja quantas tarefas independentes ainda podem ser distribuídas.
