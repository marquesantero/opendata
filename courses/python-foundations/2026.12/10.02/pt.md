## Dois campos que ninguém deveria trocar

Uma anotação como `("007", "OUT")` depende da ordem dos campos. Quem vai ler o código daqui a seis meses precisa lembrar o significado de cada posição.

Imagine uma ficha com campos para o código do exemplar e a ação realizada. A **classe** descreve o formato dessa ficha. Cada movimentação que você registra é uma **instância** dela. Ao escrever `@dataclass` logo acima da classe, você pede que o Python prepare a criação dessas fichas e a comparação dos seus campos.

:::predict

## Dê nome aos campos

Importe dataclass do módulo dataclasses. Abaixo de `@dataclass(frozen=True)`, escreva `class Movimento:`. Com quatro espaços de recuo, declare `codigo: str` e `acao: str`, um por linha.

Essas anotações dizem que esperamos strings. Elas não convertem nem validam os valores sozinhas. O painel cria dois registros e tenta reescrever o código de um deles.

:::record

## O que frozen protege?

O que aconteceria se acrescentássemos uma lista de observações e alguém usasse append? Experimente tirar frozen=True e observe o último valor impresso.

:::review
