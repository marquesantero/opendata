## O que significa o 3?

Das 14 caixas recebidas (`received`), 3 já estão reservadas (`reserved`). Daqui a uma semana, será mais fácil entender `14 - 3` ou `received - reserved`? Vamos dar nomes às quantidades.

Quando escrevemos `received = 14`, damos um nome ao número que veio no recibo. Esse nome é uma **variável**. Se amanhã chegarem 20 caixas, basta mudar o valor à direita do `=`. A conta que usa `received` continua a mesma.

:::free

## A ordem das linhas importa

O Python lê essas instruções de cima para baixo. Para calcular `free` (caixas livres), ele já precisa conhecer `received`. A reserva de hoje é de três caixas.

:::sequence

## Seu primeiro erro de digitação

Execute uma vez antes de editar. A mensagem `NameError` significa que o Python encontrou um nome que desconhece. Compare o começo da primeira linha com o que está entre parênteses.

:::name

:::solve-name

## Mudou a reserva

Imagine as linhas `free = 11` e `free = free - 2`, nessa ordem. A segunda usa o valor anterior e guarda o resultado no mesmo nome.

:::check
