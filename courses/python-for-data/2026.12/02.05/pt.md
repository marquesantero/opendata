## Uma visita vazia entra na média?

O relatório do dia mostra 8, 0 e 4 caixas. Ao calcular a média por visita para a equipe que paga o transporte, você dividiria o total por dois ou por três? Lembre que a transportadora cobra até a viagem em que o caminhão voltou vazio. Em Python, a divisão se escreve com `/`.

:::check

## A primeira casa decimal

A divisão `/` pode produzir uma parte decimal. O Python usa ponto em `4.0`. A divisão inteira `//` descartaria a fração positiva. Experimente com 9 caixas em duas visitas.

:::divide

## E se ninguém saiu?

Com a lista vazia, a divisão por zero causa `ZeroDivisionError`. Para o relatório, vamos devolver `None` se não houve visita. O `return` dentro do `if` encerra a função antes da divisão.

:::empty

:::solve-empty

## Revise a legenda

O painel mostra 6 caixas para a lista `[8, 0, 4]`. O cálculo dividiu 12 por 2.

:::predict
