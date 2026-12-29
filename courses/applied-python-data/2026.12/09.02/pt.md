## Quanto cabe na memória?

Um computador tem 1000 bytes livres no modelo reduzido. O leitor reserva 400 antes da primeira linha. Cada registro ocupa mais 200. Vale tentar um lote de cinco?

Comece pelos bytes que já estão ocupados antes de ler o primeiro registro. Quanto sobra para as linhas? Divida o espaço restante pelo tamanho de uma linha e conte apenas linhas inteiras. Num processo real, você também precisaria descontar a memória usada por buffers e cópias.

:::predict

## Quantas linhas cabem no lote?

Imprima o maior número de linhas permitido. Se nem a parte fixa couber, imprima zero e não inicie o leitor.

**Comece pequeno**

No terminal, rode `python scale.py --rows 101`. A primeira linha indica o ambiente. Compare peak nas duas saídas. Só depois aumente o número de registros. Se houver MemoryError, confira o orçamento em bytes.

:::bike-budget

## Meça o pico de memória

Execute scale.py com dois tamanhos. Anote bytes, pico, tempo, versão e máquina. Diminua o orçamento até acionar a proteção. O que ficou fora da medição?

:::review
