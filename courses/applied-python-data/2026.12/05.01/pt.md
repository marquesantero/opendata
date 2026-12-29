## Dá para calcular a ocupação?

A estação do mercado tem quatro vagas e duas bicicletas. A ocupação é `2 / 4`, ou 50%. Na estação do parque, o cadastro indica zero vagas e o sensor informa uma bicicleta. Que valor você colocaria no gráfico?

Compare esse cadastro com o de uma estação que tem vagas, mas cujo sensor ficou sem sinal. Em um caso falta uma capacidade válida. No outro falta a contagem de bicicletas.

:::predict

## Descubra onde a divisão falha

Execute o código inicial. `zip(bikes, capacity)` reúne a contagem e a capacidade de cada estação. Observe o par que fez a primeira execução parar. Depois selecione o caso com capacidade zero. O Python aponta o mesmo erro?

Quem lê o resultado vai associar a primeira posição à primeira estação, a segunda à segunda e assim por diante. Se você pular uma estação sem leitura, de quem será o próximo valor?

Para cada par com leitura e capacidade positiva, guarde a fração. Nos demais casos, reserve o lugar com `None`. Imprima a lista na ordem original.

:::bike-mask

## Faça a mesma conta com NumPy

No kit local, abra `tables.py`. A função `occupancy` recebe quatro leituras, `[2, None, 0, 1]`, e quatro capacidades, `[4, 5, 4, 0]`. Escreva `True` ou `False` em cada posição para indicar se a divisão pode acontecer. Você acabou de montar uma **máscara**.

Com o ambiente do kit preparado, execute `python tables.py`. Na primeira linha, `shape` mostra as dimensões dos vetores e `dtype` indica como os números estão representados. Compare sua máscara com a saída de `print(mask)`, que você pode inserir logo antes do `return` em `occupancy`.

Em `np.divide(readings, spaces, out=out, where=mask)`, a máscara escolhe onde escrever em `out`. Troque a última capacidade de zero para quatro. Preveja qual posição muda e confira o novo valor.

:::review
