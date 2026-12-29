## Onde começa e termina a lacuna?

A estação envia leituras às 08h, 08h15, 08h30 e 08h45. O turno termina às 09h. A manutenção precisa de intervalos, não de uma lista de alertas por minuto.

Se faltarem as leituras das 8h15 e das 8h30, a manutenção precisa investigar uma única interrupção. Agrupe os valores `None` consecutivos. O intervalo começa no índice da primeira ausência e termina **antes** do primeiro índice fora da sequência. Se o sinal não voltar até o fim do turno, use o tamanho da lista como limite final.

:::predict

## Marque o início e o fim de cada falha

Imprima a lista de pares (início, fim) em ordem. Uma leitura zero encerra uma lacuna. Teste também um turno inteiro sem comunicação.

**Desenhe o turno**

Marque as quatro posições de 0 a 3. A posição 4 é a borda final, às 09h. Marque um ponto para uma leitura com estoque zero e um espaço para uma leitura ausente. Una apenas os espaços consecutivos.

:::bike-gaps

## Converta as posições em horários

Converta os índices em horários no kit. Escreva uma frase de atendimento explicando o que aconteceu durante o primeiro intervalo.

:::review
