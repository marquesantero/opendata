## “Quase em tempo real” é quanto tempo?

Uma venda acaba de acontecer. A gerente quer ver o pedido no painel antes de reorganizar a expedição. Leia o que as três pessoas disseram na reunião e escolha o compromisso que a equipe consegue medir.

:::step-1

Se a loja perguntar quanto tempo esperou, guarde o horário da venda e o instante em que ela apareceu no painel. A diferença mede o atraso de publicação. Antes de investigar o pipeline, confira se os dois relógios estão sincronizados.

## A venda chegou um segundo tarde demais

A coleta das 10h acabou de fechar. Mova a venda para perto do começo ou do fim do intervalo. A próxima coleta leva todos os pedidos acumulados. Depois dela, processar e publicar leva quatro minutos.

:::step-2

O atraso muda conforme a posição da venda entre duas coletas. O limite conservador soma um intervalo completo e os quatro minutos fixos. Aqui não há fila nem sobreposição de trabalho.

## Onde cabem os três minutos do retry?

Um erro temporário acrescenta três minutos à entrega. Ajuste a coleta para respeitar 15 minutos mesmo se uma venda perder a coleta por pouco. Observe quantas vezes por dia a origem será consultada.

:::step-3

A frequência também tem custo. No limite exato, qualquer atraso adicional estoura o prazo. Combine com a operação como sinalizar uma atualização atrasada.

## A regra passa quando bate no limite?

A função recebe tempos em segundos. Ela aprova uma agenda que não reserva tempo para repetir. Corrija o cálculo. Uma entrega exatamente aos 900 segundos é válida.

:::step-4

Esta é uma verificação de projeto para o cenário previsto. Para acompanhar o serviço, meça também o atraso de cada entrega real.
