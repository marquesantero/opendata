## Por que a fila original mudou?

A atendente testa um encaixe antes de confirmar a reserva. Ela escreve `teste = fila` e depois `teste.append("C")`. No balcão ao lado, C já aparece na fila oficial.

A atribuição ligou outro nome à mesma lista. Esse vínculo é uma **referência**. O método `append` altera a lista no lugar. Essa mudança se chama **mutação**.

:::predict

Inclua C no teste. Com o bilhete ainda na tela, troque a atribuição por fila.copy(). Repare no número de cada lista. O painel refaz a operação desde o início a cada mudança.

:::reference-map

## Veja para onde os nomes apontam

Execute antes de editar. Avance até a atribuição e procure os números com #. O painel dá um número a cada objeto mutável observado. Números iguais indicam o mesmo objeto nesta execução.

Volte ao editor. Experimente `fila.copy()` e compare os números antes de adicionar o bilhete. `==` compara o conteúdo de duas listas. `is` pergunta se as duas referências chegam ao mesmo objeto.

:::alias

## Mesmo conteúdo, mesma lista?

Antes de adicionar C, duas listas com os mesmos códigos podem ter números diferentes no painel? Teste removendo temporariamente a linha de append.

:::review
