## O arquivo que a próxima equipe vai ler

Para o fechamento, o programa deve gerar um documento JSON com dois campos. Em active ficam os códigos que ainda estão emprestados e o número de renovações. Em rejected ficam as posições recusadas, na ordem de chegada.

Depois de uma retirada de A e de uma devolução impossível de B, esperamos `{"active": {"A": 0}, "rejected": [2]}`. Uma rejeição não apaga o que já deu certo.

:::predict

## Separe a escrita da decisão

A função recebe os pares ativos, a lista de posições rejeitadas e o caminho de saída. Use `dict(pares)` para montar o saldo. Cada código ativo aparece uma vez. Os nomes active e rejected são parte do contrato nos dois idiomas.

Grave um único objeto JSON em UTF-8. O painel abre o arquivo novamente, ordena os pares por código para comparar e mostra a lista de rejeições.

:::publish

## Por que reabrir o arquivo?

Experimente substituir a escrita por print. Aonde foi o texto? Qual erro o leitor encontrou depois?

:::review
