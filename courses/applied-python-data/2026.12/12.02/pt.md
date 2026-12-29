## O que precisa ser refeito?

A correção chegou na terça, mas a leitura é de segunda. Reprocessar só o arquivo de terça deixa o erro no relatório de segunda.

Cada linha traz dia local, estação, horário, revisão. Uma partição corresponde a um dia. Uma revisão nova ou uma chave inédita afeta o dia do evento. Repetições e revisões antigas não mudam o relatório.

:::predict

## Descubra quais dias mudaram

Imprima os dias afetados, únicos e em ordem. history tem uma revisão por chave. Compare patch com o estado atualizado a cada linha.

**Uma pista para decidir**

Imagine a atualização de maio chegando em junho. Guarde em uma folha os dias de chegada. Em outra, os dias de leitura que mudaram. Qual lista deve orientar a regravação?

:::bike-impact

## E se o relatório usar sete dias de histórico?

Qual seria o impacto se o relatório incluísse uma média móvel de sete dias? Registre a dependência que muda.

:::review
