## Uma anotação para cada pergunta

Até agora bastava encontrar uma chave livre. Hoje a biblioteca quer saber o **total** disponível, então você vai precisar percorrer a fileira inteira.

Para começar, imagine que a primeira porta esteja ocupada. A **posição** já vale 1 porque é ali que você vai olhar. A **contagem** ainda vale 0 porque você não encontrou nenhuma porta livre. Qual desses números deve mudar depois da primeira verificação?

:::decision

## Quando a memória muda, mas a busca não avança

Na fileira do editor, a primeira porta está livre. Use **Ir ao fim** antes de corrigir. O programa conta a mesma porta livre sem sair dela. Como a contagem sempre muda, a memória nunca se repete por inteiro. O editor usa uma segunda proteção e interrompe depois de 120 instruções.

Abra **Acompanhar uma linha** e escolha a linha 5, que aumenta a contagem. Use **Reiniciar** e depois **Próxima passagem** duas vezes. O que mudou na memória? Anote a posição nas duas passagens.

Use **+ Instrução** no fim de **Repetir**, abaixo dos dois caminhos do **Se**. Escolha **Atribuir**. Faça a posição avançar tanto para uma porta livre quanto para uma ocupada. Se a linha ficar no trecho errado, desfaça e tente em outro ponto. Depois da correção, acompanhe a linha 5 de novo e compare as posições com as que você anotou.

:::lockers

## Confira com uma entrada diferente

Mude a fileira para cinco portas e ocupe todas. Antes de executar, anote a última posição e a contagem. Execute e confira os dois valores separadamente.

:::count
