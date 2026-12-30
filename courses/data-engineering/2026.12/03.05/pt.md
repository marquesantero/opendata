## Qual lançamento reduziu o caixa?

Um cliente quer saber quando recebeu o dinheiro de volta. No caixa, pagamentos entram com sinal positivo e estornos com sinal negativo. Use `WITH` para dar nome ao conjunto de estornos. Que pedido, data e valor você informaria ao cliente?

:::refund

Esse resultado nomeado é uma **CTE**. Ele existe dentro da instrução que começa em WITH. A venda foi feita em janeiro. O estorno entrou no caixa em fevereiro.

## Quanto havia no caixa depois de cada evento?

Começamos com saldo zero. Rode a consulta e siga os três eventos de 1º de fevereiro. Confira o saldo antes e depois do estorno.

:::balance

Uma função de **janela** mantém cada lançamento visível. OVER define a ordem. O trecho ROWS soma desde a primeira linha da sequência até a linha atual. A ordenação final organiza a apresentação.

## E se o arquivo vier ao contrário?

Carregamos os pagamentos em ordem inversa. Agora a janela só usa o dia. Acrescente `event_id` depois de `posted_on` dentro de OVER para garantir a mesma sequência.

:::ties

Para esta atividade, a regra é ordenar eventos do mesmo dia pelo código. Um código único produz uma ordem estável, mas só representa a ordem real se a origem der essa garantia.

## O que mudou de uma linha para a próxima?

Use o saldo anterior para medir a variação de cada movimento. Localize a única variação negativa. Experimente trocar o valor inicial 0 de LAG por NULL.

:::change

`LAG(balance, 1, 0)` volta uma posição e usa zero antes do primeiro evento. A CTE calcula o saldo em uma etapa. A consulta externa compara os saldos na seguinte.
