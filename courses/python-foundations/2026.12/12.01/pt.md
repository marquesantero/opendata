## Um arquivo para o próximo turno

A biblioteca vai fechar o turno com um relatório de empréstimos ativos e uma lista de recusas. O trabalho começa na entrada. Os códigos 007 e 7 identificam exemplares diferentes.

O arquivo UTF-8 tem cabeçalho `code,action`. Cada registro possui exatamente dois campos, sem linhas físicas em branco. Um código vazio ou uma ação desconhecida ainda ocupa uma posição. Guarde a ordem original.

:::predict

## Leia sem decidir

A função recebe um arquivo de texto já aberto. Use `csv.DictReader(arquivo)` e entregue uma tupla por vez com yield. Retire espaços das pontas dos dois campos com strip. Preserve maiúsculas, zeros e repetições.

Quem abriu o arquivo vai fechá-lo. Durante o processamento, mantenha o percurso do gerador dentro desse with. O painel usa um arquivo em memória para facilitar a comparação.

:::movements

## Qual é a primeira posição?

A ação da primeira linha de dados é inválida. O relatório deve indicar 1 ou 2? Por que o leitor sozinho não pode decidir se uma devolução é permitida?

:::review
