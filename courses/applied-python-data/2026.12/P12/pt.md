## Projeto final · O relatório das nove

Às 9h, a equipe precisa decidir para onde mandar a van. Uma estação enviou várias mensagens sobre o mesmo horário. Outra passou a manhã inteira em silêncio. A equipe pode confiar nos dois saldos da mesma forma?

Você tem a lista de estações e quatro horários previstos para cada uma. Cada evento traz código da estação, índice do horário de 0 a 3, revisão e saldo. Comece decidindo o que deveria aparecer no relatório mesmo se nenhuma mensagem chegasse.

:::predict

## Acompanhe uma correção antes de programar

Avance até o terceiro evento no painel. Anote quantos horários de A têm leitura e quantos mostram zero. Avance mais um evento e refaça as duas contas. Antes de abrir o quinto, decida o que fazer se uma versão antiga chegar de novo.

**A regra do turno**

Para cada estação e horário, mantenha o saldo da maior revisão. Revisões iguais têm o mesmo saldo. Ignore no editor os códigos fora do cadastro. No kit, registre essas rejeições para investigação.

Imprima uma lista de tuplas em ordem de código. Cada tupla contém código, horários com leitura, horários com zero bicicletas e decisão. Use `PASS` quando houver pelo menos três leituras e `HOLD` nos demais casos. A decisão indica se há dados suficientes para publicar o relatório da estação.

:::bike-report

## Passe o turno para outra pessoa

Imagine que a equipe aumente o mínimo para quatro leituras. Qual estação muda de decisão no primeiro caso? Explique por que isso pode acontecer sem que nenhuma bicicleta tenha saído do lugar.

O editor confere um dia de operação. Para concluir o projeto, siga o roteiro D12 do kit local e prepare uma entrega que o próximo turno consiga usar. Inclua o código, o contrato, os arquivos Parquet, a consulta SQL e os intervalos sem leitura.

Se a execução parar no meio, de onde a equipe deve retomar? Entregue as instruções de recuperação junto com os testes que comprovam o resultado.

Escolha uma nova correção e anote o resultado esperado. Em uma pasta limpa, reconstrua o relatório seguindo apenas suas instruções. Registre o que mudou e o que ficou intacto. Quando puder, peça a outra pessoa que repita o teste.

:::review
