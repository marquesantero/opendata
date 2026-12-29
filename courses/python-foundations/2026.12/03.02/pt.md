## A lista de tamanhos

Por enquanto, todos têm bilhete e queremos só contar a fila. Uma **lista** reúne valores em ordem. Em `[2, 5, 3]`, o primeiro grupo tem duas pessoas, o segundo tem cinco e o último tem três.

Ao ler `for grupo in fila:`, imagine a equipe chamando um grupo por vez. Na primeira volta, `grupo` vale 2. Na seguinte, vale 5. A cada chamada, o Python repete as linhas recuadas. A primeira linha depois do laço, sem esse recuo, só vem quando a contagem acaba.

:::visits

## Duas contagens na mesma passagem

O programa começa os dois contadores em zero. Compare o valor de cada um depois da primeira volta. Tente descobrir por que o relatório sempre mostra dois números iguais.

:::count

## Quando a fila está vazia

A função `len` conta quantos elementos há em uma lista. Compare `len([])` com `len([8])`. Observe que ela não soma os tamanhos.

:::empty
