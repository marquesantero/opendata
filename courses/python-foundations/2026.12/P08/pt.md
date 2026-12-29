## Projeto · Pare na última venda pedida

O plantão acabou de começar e a auditoria quer conferir as duas primeiras vendas. Depois que a segunda aparecer, por que esperar a próxima linha do arquivo? Ela pode demorar horas para chegar. Entregue a amostra assim que estiver pronta.

Cada linha é um inteiro. Positivos representam vendas. Pule zeros e negativos. Preserve a ordem e os valores repetidos. Se o arquivo acabar cedo, entregue o que tiver encontrado.

:::predict

## Escreva o leitor a partir do zero

Escreva `def amostra(origem, limite):`. A origem entrega **inteiros**, um por vez. Devolva uma lista com as primeiras vendas até o limite. Com limite zero, nem comece a leitura.

O painel cria um arquivo temporário e passa as linhas convertidas por um gerador. Se você pedir um registro depois de completar a amostra, o gerador sinaliza ReadAhead. Até um pedido extra no fim do arquivo conta.

Planeje onde encerrar o laço. Verificar o limite no começo da volta seguinte pode ser tarde demais. O painel imprime sua lista e o número de registros lidos.

:::sample

## Prove que o leitor parou

Na solução que passou, experimente trocar `in origem` por `in list(origem)`. Em qual registro o painel interrompe a leitura? Desfaça a alteração e baixe o programa.

Entregue o código e uma nota com três exemplos. Inclua limite zero, arquivo curto e uma venda seguida de milhares de registros. Explique o que fica em memória e o que pode ser descartado.

Quer comparar com um arquivo maior? O kit do terminal da etapa anterior traz memory.py. Depois de criar o ambiente em F09, rode o experimento com mil e cem mil linhas e compare o número de leituras.

:::review
