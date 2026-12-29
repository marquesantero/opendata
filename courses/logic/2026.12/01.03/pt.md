## Uma anotação que muda

Imagine um quadro com três campos. **Capacidade** é o total de lugares. **A bordo** é a quantidade de passageiros. **Livres** é o que ainda podemos oferecer. O conjunto desses valores em um instante é o **estado**.

Uma **variável** dá nome a um valor que podemos atualizar. Em `livres ← livres − grupo`, comece à direita da seta. Desconte o tamanho do grupo do número de lugares livres. A seta indica onde guardar o resultado. Ele substitui o valor anterior de `livres`.

:::count

## Olhe antes e depois

Avance até o grupo B embarcar. Volte uma vez e compare os três números do painel. Qual deles ficou igual?

:::crossing

:::decision

## Um jeito rápido de achar erros

Em qualquer passo deste embarque, `a bordo + livres = capacidade`. Uma relação que deve continuar verdadeira é chamada de **invariante**. Ela funciona como uma conferência rápida.

:::invariant
