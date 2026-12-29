## Quem está na próxima saída?

No último embarque você percorreu a fila inteira. Agora a equipe só quer os dois próximos bilhetes. Na lista `["A", "B", "C"]`, o índice 0 aponta para A. O índice -1 conta a partir do fim e aponta para C.

Uma **fatia** escolhe um trecho. Em `fila[1:3]`, comece na posição 1 e pare antes da 3. A lista original continua intacta.

:::predict

## O limite muda com a chamada

Execute o exemplo e procure o primeiro bilhete que ficou de fora. O painel informa onde começar e quantos bilhetes a equipe pediu. Já o segundo número da fatia indica a **posição de parada**. Como chegar a essa posição quando a chamada começa no meio da fila?

Uma fatia pode ultrapassar o fim sem causar erro. Já pedir um item inexistente, como `[][0]`, provoca `IndexError`.

:::window

## Um bilhete ou uma lista?

Se a equipe pedir o último bilhete de uma fila que pode estar vazia, compare `fila[-1]` com `fila[-1:]`. Qual resultado cada opção entrega?

:::review
