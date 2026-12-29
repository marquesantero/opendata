## Corrigir uma coluna sem alterar a origem

A oficina constatou um desvio por estação. Em cada linha há um horário. Em cada coluna, uma estação. A correção de cada coluna vale para todos os horários.

Broadcasting permite combinar uma matriz de forma (3, 2) com um vetor de forma (2,). A última dimensão coincide. Uma fatia simples de array pode compartilhar memória com a origem.

:::predict

## Siga a correção de cada estação

Imprima uma nova matriz somando adjust a cada linha. Preserve matrix. Rode também o caso retangular para detectar uma troca de eixo.

**Um detalhe sobre a vírgula**

Em `matrix[:, 0]`, o primeiro seletor pega todas as linhas. O segundo escolhe a primeira coluna. Faça uma previsão para `matrix[0, :]` e confira quais estações entram na resposta.

:::bike-axis

## Uma fatia pode mudar a matriz original?

Em tables.py, mude um elemento da fatia de NumPy e depois da cópia. Imprima a matriz original após cada mudança. Faça a mesma experiência com uma lista de listas.

:::review
