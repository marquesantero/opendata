## Como uma loja sumiu da planilha?

A Farol tem duas lojas. Uma usa o código **007** e a outra usa **7**. Troque o tipo da coluna e veja o que acontece com os dois primeiros pedidos.

:::store

Se a loja pedir o cadastro de 007, você precisa dos três dígitos para encontrá-la. É por isso que escolhemos o **tipo** texto para esse campo. Com o preço, queremos fazer contas e precisamos de um tipo numérico.

:::zeros

## Quanto custa um produto de “1250”?

O sistema do caixa grava o preço em centavos. O relatório da loja usa reais. Escolha como interpretar o número que veio do caixa.

:::price

A **unidade** dá sentido ao número. No arquivo de pedidos, `amount` já está em reais. O ponto separa os centavos.

:::fields

:::q21

## Como localizar o estojo sem confundir com o livro?

O caixa numera os itens a partir de 1 em cada pedido. Tente criar uma etiqueta diferente para cada linha.

:::key

Chamamos essa etiqueta de **chave**. Ela identifica uma linha. Em pedidos basta o número do pedido. Em itens usamos o par `order_id` e `line_id`. Quando precisamos de mais de uma coluna, temos uma **chave composta**.

:::price-key

## Quem é a camisa 10?

Em uma partida, cada time usa uma vez cada número. As duas equipes têm uma camisa 10.

:::teams

:::q23

:::q24

:::recall
