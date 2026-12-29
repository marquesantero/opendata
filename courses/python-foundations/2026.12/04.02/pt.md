## Em qual fila o bilhete vai aparecer?

A atendente quer saber como ficaria a fila se aceitasse mais uma reserva. Na fila oficial estão A e B. Para fazer o teste, ela escreve `teste = fila` e planeja acrescentar C com `teste.append("C")`.

Imagine que você está no outro balcão, de olho na fila oficial. Quando a atendente incluir C no teste, você também vai ver o bilhete?

:::predict

Inclua C no painel e observe os números das listas. Depois, com o bilhete ainda na tela, troque a atribuição por `fila.copy()`. O painel repete a experiência desde o início. Em qual das duas tentativas a fila oficial fica só com A e B?

:::reference-map

Com `teste = fila`, os dois nomes levam à lista de mesmo número. Cada nome guarda uma **referência** a essa lista. Ao chamar `append` pelo nome `teste`, a atendente altera a própria lista que você consulta pelo nome `fila`. Essa mudança se chama **mutação**.

## Veja para onde os nomes apontam

Execute o código como está e avance até a atribuição. Procure os números com o sinal `#`. O painel dá um número a cada objeto mutável que acompanha. Números iguais na mesma execução indicam o mesmo objeto.

Volte ao editor e experimente `fila.copy()`. Compare os números antes de incluir C. Use `==` para saber se as listas têm o mesmo conteúdo e `is` para saber se os dois nomes levam à mesma lista.

:::alias

## Mesmo conteúdo, mesma lista?

Retire por um momento a linha com `append`. Antes da inclusão de C, duas listas com os mesmos bilhetes podem ter números diferentes no painel? Depois da experiência, recoloque a linha e confira se C aparece só no teste.

:::review
