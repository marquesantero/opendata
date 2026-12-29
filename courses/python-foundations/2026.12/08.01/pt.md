## Preciso guardar todos os valores?

O caixa registrou vendas positivas, cancelamentos negativos e consultas de saldo com valor zero. A equipe quer conferir só as vendas, na ordem em que aconteceram.

Você já faria isso com for, if e append. Uma **compreensão de lista** junta essas operações em uma expressão.

:::predict

## Faça uma lista de pagamentos

Leia `[n * 2 for n in fila if n > 1]` começando pelo for. Para cada n na fila, confira a condição. Se passar, coloque o dobro de n na lista nova. Para [1, 3, 2], o resultado é [6, 4].

Agora mantenha o próprio valor de cada venda. Compare o tamanho da lista nova com o da original.

:::positive

## E se bastar o total?

Amanhã o caixa só quer a soma. Você manteria a lista filtrada? Que memória ainda seria necessária?

:::review
