## Seu teste percebe uma regra quebrada?

Desta vez a regra já está escrita. Seu trabalho é escrever o teste. O contrato permite uma única renovação por empréstimo.

A instrução `assert condição` levanta AssertionError se a condição for falsa. Em um teste isso é útil. No programa da biblioteca, continue validando as operações com if e exceções. Python pode desativar assert em modo otimizado.

:::predict

## Faça o teste falhar pelo motivo certo

A função recebida informa se é possível renovar. Teste a primeira solicitação e o limite. Use `assert regra(0)` quando a resposta deve ser verdadeira e `assert not regra(1)` para exigir a recusa.

O painel executa seu teste contra três implementações. True indica que o seu teste levantou AssertionError. Só as duas implementações defeituosas devem produzir esse sinal.

:::boundary

## Qual caso faltou?

Remova uma das verificações por vez. Qual defeito escapa quando você verifica somente o limite? Reponha as duas antes de seguir.

:::review
