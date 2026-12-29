## Por que a segunda leitura veio vazia?

Você abre uma amostra para ver se o primeiro valor parece correto. Em seguida calcula a soma e descobre que aquele valor ficou de fora.

Pense na diferença entre a lista de pagamentos e o ponto em que você parou de conferir. A lista é **iterável**, ou seja, permite começar um percurso. Ao escrever `it = iter(valores)`, você cria um **iterador** que guarda a posição nesse percurso.

:::predict

## Retire um e confira o restante

Cada `next(it)` pede mais um valor. Quando os valores acabam, Python sinaliza StopIteration. Com `next(it, None)`, você escolhe o que receber no fim. Aqui todos os valores são inteiros.

Use `list(it)` para guardar o que ainda resta. Chame de novo e compare. A lista original continua disponível.

:::cursor

## Volte ao início

Para somar desde o começo, você usaria iter no iterador ou na lista? E se a origem fosse um arquivo aberto?

:::review
