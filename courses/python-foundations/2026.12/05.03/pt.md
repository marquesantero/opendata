## Um turno herdou a fila do outro

O turno da manhã registrou A. O da tarde chamou a mesma função com B, sem informar fila, e encontrou A lá dentro. Rode o exemplo e procure os números das listas nas duas chamadas.

Quando você lê `def registrar(codigo, fila=[]):`, é tentador imaginar uma fila vazia a cada chamada. Mas o Python cria essa lista quando executa a definição da função. Se os dois turnos omitirem a fila, os dois vão usar a mesma lista.

:::predict

## Uma lista emprestada ou nova?

Use `None` como padrão. Dentro da função, `if fila is None:` identifica a ausência. Uma lista vazia passada por alguém continua sendo uma lista que essa pessoa espera ver atualizada.

O painel faz três chamadas. As duas primeiras omitem a fila. A terceira passa uma lista. Os dois últimos valores comparam identidades.

Para comparar as filas, o painel usa `is`. Leia `c is fila` como “recebi de volta a lista que entreguei?”.

:::register

## Dois turnos com o mesmo código

No segundo cenário, os dois primeiros códigos são iguais. Por que o último resultado ainda precisa ser False?

:::review
