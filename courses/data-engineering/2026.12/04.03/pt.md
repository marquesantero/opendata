## Onde foi parar o dia 5?

Entre 4 e 7 de fevereiro, houve movimento em apenas dois dias. Quem recebe o relatório precisa distinguir um dia sem vendas de uma data esquecida. Mude o JOIN para que cada dia de `d_day` nesse intervalo apareça uma vez.

:::calendar

A dimensão calendário dá um lugar a cada dia, inclusive aos dias sem eventos. Neste primeiro teste assumimos que todos os arquivos chegaram. Na próxima etapa vamos tirar essa garantia.

## Quando é seguro escrever zero?

Imagine dois dias sem lançamentos. No dia 5 o arquivo chegou vazio. No dia 7 ele nem chegou. Execute a consulta e escolha qual dos dias você incluiria numa média de dias completos.

:::coverage

Dia 5 participa com zero. No dia 7 falta evidência. Exiba a cobertura junto com a média e investigue a carga. A tabela audit simula uma confirmação independente da existência de eventos.

## Qual data vai para o relatório?

Nesta simulação o estorno E09 ocorreu dia 6, mas chegou ao banco dia 9. Compare as duas datas e calcule o atraso em dias.

:::arrival

A data do lançamento decide em que dia registrar o movimento. A data de chegada decide se a equipe já podia conhecê-lo. Uma carga considerada completa ainda pode receber uma correção tardia.

## O que sabíamos no dia 8?

Feche o caixa de fevereiro duas vezes. Escolha o corte, execute e veja em qual dia aparece a linha nova. Todos os demais eventos chegaram na própria data.

:::cutoff

O dia 8 termina com R$ 530 conhecidos em fevereiro. No dia 9 o total revisto é R$ 510. Guarde o corte em cada publicação. Aqui o corte inclui o dia inteiro, no calendário local.
