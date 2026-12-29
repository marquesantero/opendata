## Corrigir uma coluna sem alterar a origem

A oficina constatou um desvio por estação. Em cada linha há um horário. Em cada coluna, uma estação. A correção de cada coluna vale para todos os horários.

Imagine três horários para duas estações. A matriz tem formato `(3, 2)` e o vetor de correções, `(2,)`. Como ambos terminam em 2, o NumPy consegue aplicar as duas correções a cada horário. Esse ajuste de dimensões é o **broadcasting**.

Antes de corrigir uma coluna diretamente, lembre que uma fatia simples pode compartilhar memória com a matriz original.

:::predict

## Siga a correção de cada estação

Imprima uma nova matriz somando adjust a cada linha. Preserve matrix. Rode também o caso retangular para detectar uma troca de eixo.

**Um detalhe sobre a vírgula**

Em `matrix[:, 0]`, o primeiro seletor pega todas as linhas. O segundo escolhe a primeira coluna. Faça uma previsão para `matrix[0, :]` e confira quais estações entram na resposta.

:::bike-axis

## Uma fatia pode mudar a matriz original?

Em tables.py, mude um elemento da fatia de NumPy e depois da cópia. Imprima a matriz original após cada mudança. Faça a mesma experiência com uma lista de listas.

:::review
