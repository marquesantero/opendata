## Agora cada grupo traz duas informações

Leia `[3, True]` como “três pessoas com bilhete”. O primeiro valor é o tamanho e o segundo indica o bilhete. Uma fila pode ser escrita como `[[3, True], [1, False]]`.

Em `for tamanho, bilhete in fila:`, o Python dá um nome a cada valor do par a cada volta. Esse recurso se chama **desempacotamento**. Cada entrada desta fila tem exatamente dois valores.

:::unpack

## Duas formas de sair

A instrução `continue` pula o restante da volta atual e passa ao próximo grupo. A instrução `break` encerra o laço inteiro. O programa segue na primeira linha depois do laço.

Neste ensaio há uma única verificação de tamanho máximo por grupo. O limite é fixo e não diminui. O saldo de lugares volta no projeto.

:::gate

## Onde fica o avanço do while?

Em um `for`, o próprio laço busca o próximo item. Em um `while` com índice, pense no que acontece se houver um `continue` antes de atualizar o índice.

:::loop
