## O que as aspas preservam?

No guichê, **007** identifica uma venda. A quantidade também chega como texto, por exemplo `"3"`. Uma sequência de caracteres entre aspas é uma **string**, de tipo `str`.

Se o sistema procurar a venda pelo código `"007"`, será que vai encontrar o número `7`? É isso que sobra depois de `int("007")`. Mantenha os três caracteres do código e converta apenas a quantidade que entra na conta.

:::join

## Um recibo com dois campos

Com `print("007", 750)`, a vírgula separa os valores e o Python coloca um espaço entre eles. As aspas que delimitam a string não aparecem na saída.

Execute o programa e veja o que acontece quando um texto é multiplicado por um inteiro. Depois ajuste os tipos. O painel mostra as aspas no valor guardado para você distinguir texto de número.

:::receipt

## Voltar para texto desfaz a perda?

Um colega sugere `str(int("007"))`. A função `str` converte um objeto para texto. Leia de dentro para fora. Qual valor chega à chamada de `str`?

:::undo
