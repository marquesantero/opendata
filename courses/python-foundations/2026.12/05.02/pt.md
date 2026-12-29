## O mesmo nome em dois lugares

A taxa do terminal vale 2 por pessoa. Para um grupo de três, queremos calcular 6 e manter a taxa em 2. O **escopo** determina onde o Python procura cada nome.

Você consegue ver `taxa` fora da função. Então por que o Python diz que falta um valor? Neste exemplo, como há uma atribuição a `taxa` dentro da função, o Python trata o nome como local desde o começo dela. A tentativa de ler esse nome antes da atribuição provoca `UnboundLocalError`.

:::predict

## Acompanhe a pilha de chamadas

Ao chamar `cotar`, o Python guarda onde continuará o trabalho. Enquanto `cotar` espera por `calcular`, as duas chamadas estão na **pilha**. Execute, use **Ver exceção** e alterne os botões de escopo.

Passe a taxa como segundo argumento de `calcular`. Receba esse valor em um parâmetro local. A seta de retorno no painel mostra o resultado entregue à função anterior.

:::scope

## Para onde vai o resultado?

Depois da correção, pare dentro de `calcular`. Em qual escopo aparece `n`? Para onde vai o retorno?

:::review
