## O arquivo que a próxima equipe vai ler

Para o fechamento, o programa deve gerar um documento JSON com dois campos. Em active ficam os códigos que ainda estão emprestados e o número de renovações. Em rejected ficam as posições recusadas, na ordem de chegada.

Leia `{"active": {"A": 0}, "rejected": [2]}` como um resumo do balcão. A saiu e ainda não teve renovação. Na segunda linha, alguém tentou devolver B sem ter feito uma retirada. Onde você confere que essa recusa preservou o empréstimo de A?

:::predict

## Separe a escrita da decisão

A função recebe os pares ativos, a lista de posições rejeitadas e o caminho de saída. Use `dict(pares)` para montar o saldo. Cada código ativo aparece uma vez. Os nomes active e rejected são parte do contrato nos dois idiomas.

Grave um único objeto JSON em UTF-8. O painel abre o arquivo novamente, ordena os pares por código para comparar e mostra a lista de rejeições.

:::publish

## Por que reabrir o arquivo?

Experimente substituir a escrita por print. Aonde foi o texto? Qual erro o leitor encontrou depois?

:::review
