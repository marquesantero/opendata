## O que precisa ser refeito?

Na terça-feira chegou uma correção para uma leitura de segunda. Imagine que a equipe processe de novo apenas o arquivo de terça. Quem consultar o relatório de segunda amanhã vai ver o valor corrigido? Cada relatório reúne as leituras do dia em que foram feitas.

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
