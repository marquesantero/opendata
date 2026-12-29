## Dois campos que ninguém deveria trocar

Uma anotação como `("007", "OUT")` depende da ordem dos campos. Quem vai ler o código daqui a seis meses precisa lembrar o significado de cada posição.

Uma **classe** descreve um tipo de objeto. Uma **instância** é um objeto desse tipo. Com `@dataclass`, Python gera a inicialização e a comparação por campos. O símbolo @ aplica essa transformação à classe escrita logo abaixo.

:::predict

## Dê nome aos campos

Importe dataclass do módulo dataclasses. Abaixo de `@dataclass(frozen=True)`, escreva `class Movimento:`. Com quatro espaços de recuo, declare `codigo: str` e `acao: str`, um por linha.

Essas anotações dizem que esperamos strings. Elas não convertem nem validam os valores sozinhas. O painel cria dois registros e tenta reescrever o código de um deles.

:::record

## O que frozen protege?

O que aconteceria se acrescentássemos uma lista de observações e alguém usasse append? Experimente tirar frozen=True e observe o último valor impresso.

:::review
