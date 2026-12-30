## Que dia o job das 7h deve ler?

Os arquivos só trazem horas. Para o laboratório, a loja confirmou que são de 3 de fevereiro de 2026, no fuso UTC−03. O job roda na manhã seguinte. Selecione a primeira metade da entrega e descubra em qual intervalo entra a mensagem das 10h15.

:::step-1

Às 10h15 começa o segundo intervalo. A mensagem da posição 4 entra nele uma única vez porque o primeiro intervalo termina antes de incluir esse horário. Isso resolve quais mensagens ler. Para calcular o saldo de B, você ainda precisa saber como A terminou.

## O que muda se o job rodar amanhã?

A equipe quer reproduzir a entrega do dia 3. Adie a execução em um dia. Compare os parâmetros fixos com a regra de buscar ontem. A origem só tem o arquivo do dia 3.

:::step-2

O identificador muda a cada nova execução. O intervalo lógico pode permanecer o mesmo. Em produção, registre também a versão da origem e a do código para conseguir reproduzir o resultado.

## Duas execuções querem a mesma partição

R1 e R2 leram a edição 8 antes de começar. Publique R1 e depois R2. Repita com a checagem de versão ligada. Experimente colocar R2 em outro ambiente.

:::step-3

Sem proteção, a última escrita substitui a anterior mesmo tendo usado uma base antiga. Com controle otimista, R2 deve reler e recalcular. Ambientes separados têm destinos independentes.

## Por que apareceu uma linha de B?

A equipe esperava só as três linhas de A. Execute a consulta e ajuste a comparação do fim do intervalo. O arquivo cobre uma única data local.

:::step-4

Em uma tabela com vários dias, filtre pelo timestamp completo com o fuso acordado. Ordenar ou filtrar apenas pela hora misturaria datas.
