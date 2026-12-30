## Qual tempo você levaria para a reunião?

Seu colega escolheu os 120 segundos de B. Esse foi o melhor tempo. Compare os três resultados de cada lado e escolha uma medida para descrever a execução típica desta amostra.

:::step-1

Com três medições, você já viu o tempo variar. Para prometer um p99, um tempo dentro do qual 99% das execuções deveriam terminar, três medições são poucas. Que condições repetiria no próximo benchmark para comparar as alternativas de forma justa?

## As contagens e os totais bateram. E os pedidos?

Abra sample.csv. É um exemplo independente com valores em centavos. Os dois lados têm três linhas e somam 2.800. A consulta inicial perde repetições. Mostre todas as sobras nos dois sentidos, inclusive linhas duplicadas.

:::step-2

Sobram duas cópias de (2, 800) em A. Em B sobram (1, 1200) e (2, 400). Refaça o teste com a saída completa antes de trocar o job. runs.csv só tem contagens.

## B foi mais rápido ou pegou os dados em cache?

O cache guarda dados para reutilizar. Nesta simulação, o segundo teste do par ganha 30 segundos se usar o cache anterior. Monte três pares e inverta a ordem. Compare com execuções isoladas.

:::step-3

Alternar a ordem ajuda a revelar viés. Para medir o ganho do compute, mantenha carga, versão, concorrência e estado do cache comparáveis. Registre a ordem executada.

## Você aprovaria a troca hoje?

A gerência quer anunciar que B sempre termina em 130 segundos. Julgue cada afirmação com base apenas nas seis medições originais. Escreva o teste que falta para levar o resultado à produção.

:::step-4

O relatório deve separar observação, hipótese e próximo teste. Uma diferença de tempo só interessa se o resultado estiver correto.
