## Onde começa e termina a lacuna?

A estação envia leituras às 08h, 08h15, 08h30 e 08h45. O turno termina às 09h. A manutenção precisa de intervalos, não de uma lista de alertas por minuto.

Cada None representa um horário sem leitura. Agrupe horários ausentes consecutivos. O início faz parte do intervalo. O fim é o primeiro índice fora dele, mesmo que seja o tamanho da lista.

:::predict

## No navegador

Imprima a lista de pares (início, fim) em ordem. Uma leitura zero encerra uma lacuna. Teste também um turno inteiro sem comunicação.

**Desenhe o turno**

Marque as quatro posições de 0 a 3. A posição 4 é a borda final, às 09h. Marque um ponto para uma leitura com estoque zero e um espaço para uma leitura ausente. Una apenas os espaços consecutivos.

:::bike-gaps

## Agora é com você

Converta os índices em horários no kit. Escreva uma frase de atendimento explicando o que aconteceu durante o primeiro intervalo.

:::review
