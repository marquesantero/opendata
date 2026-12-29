## Preciso guardar todos os valores?

O caixa registrou vendas positivas, cancelamentos negativos e consultas de saldo com valor zero. A equipe quer conferir só as vendas, na ordem em que aconteceram.

Você já faria isso com for, if e append. Uma **compreensão de lista** junta essas operações em uma expressão.

:::predict

## Faça uma lista de pagamentos

Em `[n * 2 for n in fila if n > 1]`, comece a leitura no meio, pelo `for`. Com `[1, 3, 2]`, o 1 fica de fora por causa do `if`. O 3 passa e só aí entra em cena o `n * 2` do começo. Faça o mesmo com o 2 e confira se chegou a `[6, 4]`.

Agora mantenha o próprio valor de cada venda. Compare o tamanho da lista nova com o da original.

:::positive

## E se bastar o total?

Amanhã o caixa só quer a soma. Você manteria a lista filtrada? Que memória ainda seria necessária?

:::review
