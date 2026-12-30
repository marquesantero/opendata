## Três produtos, quantos pedidos?

O livro e o estojo passaram juntos pelo caixa. Ao comparar as três formas de guardar os dados, procure onde o código dessa compra se repete. Quando chegar mais um pedido, como a lista vai mudar? Acrescente o código 1003 para conferir.

:::collections

A lista mantém a ordem e as repetições. O **conjunto** criado por set guarda uma ocorrência de cada código. `len` conta elementos. No **dicionário**, cada chave aponta para um valor. Aqui 1001 aponta para a loja 007.

## Quanto trabalho dá procurar um pedido?

Para encontrar 1003, olhamos três posições. Para achar 1001, basta uma. Rode e depois procure também o código 9999, que não existe.

:::scan

O `for` de fora escolhe o código procurado. O de dentro percorre os pedidos. `+= 1` soma uma comparação. `break` interrompe apenas o laço de dentro quando o código aparece.

## Vale a pena montar um índice?

Imagine procurar cada pedido uma vez. Compare 10, 100 e 1.000 pedidos, alterando `n`. Observe separadamente a construção do índice e as consultas.

:::index

`range(n)` produz os números de 0 até n − 1. O dicionário ocupa memória e leva tempo para montar. Uma consulta por chave custa, em média, tempo constante. Contamos operações de alto nível. O tempo em segundos depende da máquina.

## Duas lojas com o mesmo pedido?

Em um dicionário, atribuir outro valor à mesma chave apaga o anterior. Faça `index_by_id` recusar o segundo registro com `raise ValueError(key)`. O teste já envia um conflito.

:::conflict

`raise` avisa quem chamou a função que a entrada viola a regra. Na próxima aula vamos registrar o problema e continuar com a linha seguinte.
