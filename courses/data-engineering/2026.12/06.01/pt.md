## A carga demorou. Por onde começar?

Você recebeu oito pedidos da Farol e uma reclamação sobre o tempo do relatório. Vamos ampliar a amostra. O programa cria 200 cópias, dá um código único a cada pedido e mede três etapas. Execute duas vezes. Qual delas consumiu mais tempo?

:::step-1

Ao comparar os tempos, lembre o que entrou em cada medida. A leitura inclui interpretar o CSV. O cálculo descarta cancelamentos e soma as vendas. Na escrita, só o total vai para um arquivo em memória. Que tempo extra você precisaria medir se esse arquivo ficasse em um disco remoto?

## Preciso guardar todas as linhas?

Compare duas maneiras de somar 4 mil pedidos. A primeira monta a lista inteira. A segunda cria um pedido por vez. Confira se as somas batem antes de comparar tempo e memória.

:::step-2

O gerador evita reter as 4 mil linhas. A lista permite voltar a uma posição sem refazer o trabalho. getsizeof mede o próprio objeto e exclui os dicionários referenciados pela lista. Use esses bytes como uma pista sobre retenção, sem confundir com pico de memória.

## Dois workers terminam antes de um?

Escolha quantas vezes repetir os oito pedidos e rode o teste com um e dois workers. Cada worker executa o cálculo em uma thread separada do navegador. Compare o total em reais e o tempo até a última resposta.

:::step-3

A medição total inclui criar workers, enviar a base e receber as somas. O cálculo interno repete os pedidos em memória. O navegador decide quando cada thread roda. Um ganho neste dispositivo não prevê o desempenho de um cluster.

## A CPU está ocupada ou esperando?

Uma tarefa de 100 segundos passou 35 calculando, 45 esperando a origem e 20 gravando. Simule uma CPU duas vezes mais rápida e depois uma leitura duas vezes mais rápida. Qual mudança reduz mais o tempo total?

:::step-4

A conta supõe etapas seguidas, sem sobreposição. Na operação, separe tempo de CPU, espera por rede, leitura do armazenamento e escrita. Para investigar a origem lenta, compare bytes transferidos e latência por chamada com uma execução saudável.
