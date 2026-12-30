## O que pode começar agora?

São 7h. A loja quer abrir o painel de saldos. Chegaram dois arquivos, A e B. Antes de liberar o painel, precisamos validar as linhas, calcular o saldo e conferir se a entrega veio completa. Avance o relógio até o minuto 2. Quais tarefas começaram juntas?

:::step-1

Siga as setas que saem da validação. Aplicar calcula o saldo em uma cópia e Auditar conta as linhas já validadas. As duas tarefas podem começar juntas porque nenhuma usa o resultado da outra. O conjunto de tarefas forma um pipeline. Esse desenho das dependências é um DAG, um grafo direcionado sem ciclos.

## O que a fila acrescentou ao prazo?

O relatório precisa sair até 7h08. Uma equipe colocou a auditoria depois do cálculo. Execute até o fim. Depois escolha o desenho paralelo e rode novamente. Qual dos dois cumpre o prazo?

:::step-2

Em série, o painel sai às 7h09. Em paralelo, às 7h07. O caminho que passa pela auditoria determina a duração mínima neste exemplo. Se a auditoria precisasse do saldo calculado, essa dependência seria obrigatória.

## Como um painel errado ficou disponível?

A entrega veio incompleta. Falta a última linha de B. O fluxo começou sem exigir o aval da auditoria. Avance até o minuto 5 e depois até o fim. Troque para o desenho paralelo e repita a falha. Teste também uma dependência circular.

:::step-3

A barreira exige o sucesso das duas tarefas. Com sete mensagens, falta E03 e o saldo seria R$ 90. O painel anterior deve continuar visível. Um ciclo é outro problema. Nenhuma tarefa consegue começar.

## Onde está a regra no código?

Abra job.py se quiser ver o programa inteiro. No editor, cada lista reúne as tarefas que precisam acabar antes da próxima. A lista de publish está incompleta. Inclua audit e execute. O teste também confere a lista, pois duas filas podem parecer iguais no papel.

:::step-4

O planejador separa tarefas independentes. O executor Python do kit percorre cada grupo em sequência para facilitar a depuração. A duração mostrada no desenho é uma simulação.
