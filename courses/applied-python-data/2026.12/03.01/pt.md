## Até quando tentar?

A estação envia a página solicitada ou um aviso. A resposta TIMEOUT indica que o pedido não terminou a tempo. Uma página recebida sem o campo ids exige outra decisão.

A lista simula respostas consecutivas para o mesmo cursor, a posição de leitura na API. O orçamento inclui a primeira chamada. Um objeto sem ids indica quebra do contrato. Repeti-lo pode esconder o problema.

:::predict

## Conte as tentativas de coleta

Imprima estado e chamadas feitas. Só TIMEOUT permite repetir. Pare em OK ao obter ids, mesmo vazio, ou em FIELD se faltar o campo. Use PARTIAL se faltarem tentativas ou respostas.

**Uma pausa na coleta**

O simulador entrega respostas gravadas. Se quiser representar a espera de uma API real, registre uma espera de um segundo após o primeiro timeout e dois após o segundo. Não espere depois da última tentativa. Teste sem usar sleep.

:::response

:::bike-api

## O que avisar ao plantão?

Compare esgotar o orçamento com receber um documento sem ids. O que você incluiria no aviso ao plantão?

:::review
