## Quem recebe a resposta?

Dois balcões precisam calcular o mesmo saldo. Em `def saldo(livres, pedido):`, os nomes entre parênteses são **parâmetros**. A linha indentada com `return` encerra a função e entrega um valor a quem chamou.

Quem lê `saldo(8, 3)` precisa lembrar qual número indica os lugares livres. A posição do 8 é que o associa a `livres`. Agora leia `saldo(pedido=3, livres=8)`. Mesmo trocando a ordem, os nomes deixam claro o que cada número representa.

:::predict

## Um cálculo, duas chamadas

Abra **Como o painel testa sua função**. O painel já imprime o que a função devolve. Escreva apenas a definição. A linha abaixo de `def` começa com quatro espaços.

Antes de rodar, imagine a segunda chamada com um pedido de zero lugares. O resultado deve ser a quantidade inicial de lugares livres.

:::balance

## Dois inteiros em posições trocadas

Compare `saldo(8, 3)` e `saldo(3, 8)`. Se ambos os argumentos são inteiros, como prevenir uma troca acidental?

:::review
