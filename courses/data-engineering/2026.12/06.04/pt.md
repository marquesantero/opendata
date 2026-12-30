## Quatro workers pararam. Um continua ocupado.

Mil compras foram agrupadas por loja em cinco partições. Uma loja concentra 800. Compare a maior partição com a mediana. Reduza a concentração sem mudar o total.

:::step-1

A partição mais carregada recebeu 16 vezes a mediana. Esse desequilíbrio, o skew, explica por que uma tarefa continua enquanto as outras já acabaram. Em produção, confira também os bytes e o tempo por tarefa. Uma única linha grande pode dar mais trabalho que centenas de pequenas.

## A demora acompanha a chave?

Confira a distribuição fixa de 800 e 4 × 50 com SQL. A tabela sales tem uma linha por compra. Retorne a loja e a contagem, da maior para a menor. Desempate pelo código.

:::step-2

A origem usa quatro workers e o resultado tem cinco grupos. Trocar o número de destinos sem mudar a chave ainda concentra as 800 linhas da mesma loja.

## Quantas linhas precisam atravessar a rede?

Cada worker pode somar suas vendas por loja antes do shuffle. Execute e compare o número de resumos enviados com o de compras na origem. Confirme a receita total.

:::step-3

De mil compras saem 20 resumos. A queda de 98% é em linhas. Para estimar tráfego, meça os bytes de cada representação. O SQL mostra o resultado lógico da redução, sem exigir uma execução distribuída.

## Qual informação a média perdeu?

Uma loja vendeu 800 itens a R$ 10. As outras quatro venderam 50 cada a R$ 30. A consulta dá o mesmo peso às cinco lojas. Corrija o preço médio por venda a partir dos componentes.

:::step-4

A média das lojas é 26. A média por venda é 14. Ao distribuir uma média, transporte soma e contagem até o último agrupamento. Contagens distintas pedem outro cuidado porque dois grupos podem compartilhar IDs.
