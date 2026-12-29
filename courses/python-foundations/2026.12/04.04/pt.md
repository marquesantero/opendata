## Quatro formas de guardar os bilhetes

Uma **lista** guarda a ordem das chamadas. Uma **tupla**, como `("A", 2)`, mantém o par em posições fixas. Para ler o par, use `codigo, quantidade = par`. Você pode trocar os valores dos nomes depois, mas não substituir um item da tupla.

O balcão faz duas consultas diferentes. Às vezes a equipe só quer saber se A já passou por ali. Em outras, precisa recuperar quantos lugares A pediu. Compare o que você conseguiria descobrir com `{"A", "B"}` e com `{"A": 2, "B": 3}`.

:::predict

## Dois pedidos com o mesmo código

No primeiro exemplo, o **conjunto** guarda os códigos sem repetição. Crie um conjunto vazio com `set()` e inclua códigos com `add`. No segundo, o **dicionário** associa cada código a uma quantidade. Ao procurar a chave `"A"`, você recupera o valor `2`.

Aqui cada linha representa lugares **adicionais**. Em `totais.get(codigo, 0)`, o zero só é usado se a chave ainda não existir. Guarde a soma com `totais[codigo] = ...`.

Transforme cada linha em uma tupla com `tuple(linha)` e desempacote o par. Observe o que acontece se você apenas atribuir a quantidade mais recente.

:::stock

## Quando basta um conjunto?

Você só precisa saber se um código apareceu. O que se perde ao usar `set` em vez da lista?

:::review
