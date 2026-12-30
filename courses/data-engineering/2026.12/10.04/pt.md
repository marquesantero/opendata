## Para consultar um dia, preciso ler os outros onze?

Este recorte tem 12 dias de 40 MB. Selecione um dia ou vários e mude a organização dos mesmos 480 MB. Cada bloco representa um arquivo. Os destacados precisam ser abertos quando o cache está vazio.

:::step-1

Juntar arquivos pequenos reduz o número de vezes que o leitor precisa abrir um arquivo. Separar os dados por dia resolve outro problema. Se o filtro pede um dia e o caminho identifica a data, o leitor pode pular os demais antes de abrir os arquivos. Esse descarte é o pruning.

## Repita a mesma consulta. O que mudou?

Compare três layouts com filtro de um dia. Faça a primeira leitura e repita sem limpar o cache. Depois descarte a cópia local e tente outra vez.

:::step-2

O modelo conta acessos ao armazenamento remoto. Zero bytes remotos ainda pode exigir CPU, memória e tempo de leitura local. Um teste com cache quente não mede o ganho de reorganizar arquivos frios.

## Vale gastar R$ 0,652 para reescrever os dados?

Parta dos 120 arquivos misturados. Cada abertura remota custa R$ 0,001 e cada MB lido custa R$ 0,0001. Altere o filtro e a frequência de leitura até recuperar o investimento. Repita com cache persistente.

:::step-3

Esses preços são hipóteses da aula. Para aprovar uma mudança real, estime quantas leituras frias acontecem antes de a próxima atualização invalidar o layout ou o cache.

## E se cada leitura nova custar mais?

Calcule o número mínimo de leituras frias para recuperar o custo. Os valores estão em décimos de centavo para evitar erros de arredondamento. Corrija a função para devolver None se não houver economia e arredondar para cima nos demais casos.

:::step-4

Com um arquivo por dia, quatro leituras de um dia empatam com o custo antigo. A quinta gera economia. Com os 12 arquivos misturados, o retorno vem na sétima leitura.
