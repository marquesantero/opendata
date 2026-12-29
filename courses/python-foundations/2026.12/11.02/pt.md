## Seu teste percebe uma regra quebrada?

Desta vez a regra já está escrita. Seu trabalho é escrever o teste. O contrato permite uma única renovação por empréstimo.

Um `AssertionError` ajuda a localizar uma regra que falhou no teste. É o que `assert condição` produz quando a condição é falsa. Mas o Python pode desativar esses testes em modo otimizado. Para impedir uma renovação indevida no programa da biblioteca, mantenha a verificação com `if` e exceções.

:::predict

## Faça o teste falhar pelo motivo certo

A função recebida informa se é possível renovar. Teste a primeira solicitação e o limite. Use `assert regra(0)` quando a resposta deve ser verdadeira e `assert not regra(1)` para exigir a recusa.

O painel executa seu teste contra três implementações. True indica que o seu teste levantou AssertionError. Só as duas implementações defeituosas devem produzir esse sinal.

:::boundary

## Qual caso faltou?

Remova uma das verificações por vez. Qual defeito escapa quando você verifica somente o limite? Reponha as duas antes de seguir.

:::review
