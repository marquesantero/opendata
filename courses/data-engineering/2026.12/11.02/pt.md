## Cabe um mês de eventos nesse espaço?

Cada evento ocupa 1.000 bytes e chegam 100 por segundo. Calcule um dia comum e acrescente um pico em que a taxa sobe para 300 durante dez minutos. Compare uma cópia com três.

:::step-1

Para chegar ao mês, repetimos o mesmo dia 30 vezes e contamos cada cópia por inteiro. O que mudaria no disco? Compare a economia da compressão com o espaço de índices, arquivos temporários e versões antigas que a equipe precisa guardar.

## A fila ainda cresce depois da promoção?

O pico começa às 10h. A cada segundo chegam 300 eventos por dez minutos. Depois voltam a chegar 100. Mude a capacidade e percorra o gráfico para descobrir quando a fila volta a zero.

:::step-2

Se o serviço processa apenas o que chega após o pico, a fila antiga nunca diminui. Aumentar a capacidade depois da promoção também exige tempo de inicialização.

## Quem entrou por último espera dez minutos?

A fila atende por ordem de chegada, ou FIFO. Acompanhe um evento no fim do pico. Compare o tempo até ele ser atendido com o tempo até a fila inteira ficar vazia.

:::step-3

É uma aproximação com fluxo contínuo e eventos do mesmo tamanho. Prioridades, partições lentas e tamanhos diferentes exigem medições por fila.

## A fila pode ficar negativa?

O código calcula a fila de um intervalo com taxa constante. Ao processar mais do que chega, ele pode inventar uma fila negativa. Corrija o limite inferior e teste dois intervalos seguidos.

:::step-4

Depois do pico, capacidade ociosa não vira crédito para eventos futuros. Por isso a fila para em zero.
