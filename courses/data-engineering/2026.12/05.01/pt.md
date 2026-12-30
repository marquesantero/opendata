## Chegaram oito linhas. São oito compras?

Dois lotes de atualizações de saldo acabaram de chegar à Farol. A fonte é outra, independente do extrato da área 04. Compare as linhas 1 e 3. O que se repetiu e o que mudou? Use essa diferença para decidir o que cada linha representa.

:::raw

Cada linha do JSONL contém um objeto JSON. O mesmo evento pode chegar mais de uma vez. A linha identifica a entrega física. O par id e version identifica a mudança que precisamos avaliar. Os horários são do mesmo dia e fuso.

## Quais mensagens demoraram mais de dez minutos?

A equipe monitora o atraso da origem. Retorne linha, ID e atraso em minutos para as entregas que levaram mais de dez minutos. O arquivo foi lido na ordem física.

:::clocks

O reenvio de E01 levou 17 minutos e E03 chegou 23 minutos depois de ocorrer. Ordenar tudo por event_time apagaria a sequência em que o sistema recebeu as mudanças. Guarde os dois horários e uma posição de leitura.

## Excluir também exige um valor?

O parceiro usa UPSERT para definir o novo saldo e DELETE para excluir uma chave. Acrescentamos uma nona linha sem valor. O validador rejeitou também a linha 5. Corrija a regra para distinguir as operações.

:::contract

Aqui os valores são reais inteiros de 0 a um bilhão. Em contratos com centavos, defina a escala e use centavos inteiros ou decimal. O validador completo de ingest.py também verifica chave, versão e horários.

## Qual linha você devolveria ao fornecedor?

Simule um corte no fim de uma linha e uma mensagem sem ID. Execute o parser e localize cada rejeição pelo nome do arquivo e pela linha. Confira se o original continua igual.

:::trace

A área de entrada, às vezes chamada landing, guarda o recebido. Para investigar, registre também versão do objeto, lote e horário da coleta. Restrinja acesso ao bruto se houver dados pessoais. Uma mensagem ilegível ainda precisa de endereço.

:::trace-note
