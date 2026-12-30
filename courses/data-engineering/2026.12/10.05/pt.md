## Quando começam os 150 segundos?

A operação conta desde o pedido até a entrega. O time técnico mediu apenas o processamento. Acrescente a inicialização e, depois, uma fila. A linha vertical marca o prazo. Terminar no limite conta como sucesso.

:::step-1

Quem pediu o relatório já está esperando enquanto o ambiente inicia. Para saber se os 150 segundos bastam, inclua essa espera. Para calcular a fatura, confira quando o contrato começa a contar. A próxima etapa permite comparar os dois relógios.

## Inicialização gratuita resolve o atraso?

Use a mesma fila para A e B. Mude quem paga pela inicialização. Compare o gasto das três execuções com a quantidade de entregas pontuais. A fila é gratuita neste contrato fictício.

:::step-2

Capacidade extra pode reduzir o processamento e ainda assim perder o prazo. Antes de escalar, localize a espera que mais pesa para o consumidor.

## Deixar os workers ligados até o próximo lote?

Três lotes de B chegam em sequência, com duas pausas iguais. Compare desligar ao fim de cada lote com manter os quatro workers até o último terminar. A primeira partida leva 25 segundos nas duas opções.

:::step-3

Esse é o custo de manter capacidade pronta. O modelo supõe pausas após a conclusão, desligamento imediato e nenhuma disputa por recursos. Em produção, teste o padrão real de chegada.

## Recalcule as duas janelas de entrega

Cruze cada execução com duas partidas, de zero e 25 segundos. A consulta já cobra a partida, mas esquece esse tempo nos prazos. Corrija os dois contadores para 150 e 210 segundos, sem fila.

:::step-4

Aos 210 segundos, A com partida de 25 segundos perde duas entregas. Não transfira a recomendação do cenário sem partida para o cenário frio.
