## Os dados vieram de uma planilha

A planilha mostra o código do ponto de coleta e as caixas recebidas. Ao copiar os campos, o sistema entrega textos. Em Python, textos também são chamados de **strings**.

:::codes

:::predict

## Duas formas de usar o sinal +

Execute o exemplo como está. Quando você vê os dois números lado a lado, está vendo o que `+` faz com textos. Para somar as caixas, transforme cada quantidade em um número inteiro. Se `a` contém `"8"`, por exemplo, `int(a)` devolve `8`.

E o código do ponto de coleta? Antes de convertê-lo também, pense no que aconteceria com os zeros de `"007"`.

:::convert

:::solve-convert

## Um espaço que ninguém viu

Às vezes o texto vem com espaços nas pontas. `" 007 ".strip()` devolve "007". O ponto indica que estamos pedindo uma operação ao texto. Os parênteses fazem essa operação acontecer.

:::label

:::solve-label

## E se o campo estiver vazio?

Um texto sem caracteres se escreve `""`. Se você tentar `int("")`, o Python avisa com `ValueError` que o conteúdo não representa um inteiro.

:::blank
