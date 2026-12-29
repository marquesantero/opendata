## Até quando tentar?

Você pediu uma página de viagens e recebeu `TIMEOUT`. Pode ser que o servidor só precise de mais tempo. Agora imagine que ele respondeu, mas a página veio sem o campo `ids`. Em qual dos dois casos você tentaria de novo?

A lista simula respostas consecutivas para o mesmo cursor, a posição de leitura na API. O orçamento inclui a primeira chamada. Um objeto sem ids indica quebra do contrato. Repeti-lo pode esconder o problema.

:::predict

## Conte as tentativas de coleta

Imprima o estado final e o número de chamadas. Só tente de novo após um `TIMEOUT`. Se a resposta trouxer `ids`, pare com `OK`, mesmo que a lista esteja vazia. Se o campo faltar, pare com `FIELD`. Se as tentativas ou as respostas acabarem antes disso, use `PARTIAL`.

**Uma pausa na coleta**

O simulador entrega respostas gravadas. Se quiser representar a espera de uma API real, registre uma espera de um segundo após o primeiro timeout e dois após o segundo. Não espere depois da última tentativa. Teste sem usar sleep.

:::response

:::bike-api

## O que avisar ao plantão?

Compare esgotar o orçamento com receber um documento sem ids. O que você incluiria no aviso ao plantão?

:::review
