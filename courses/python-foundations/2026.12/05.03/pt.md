## Um turno herdou a fila do outro

O turno da manhã registrou A. O da tarde chamou a mesma função com B, sem informar fila, e encontrou A lá dentro. Rode o exemplo e procure os números das listas nas duas chamadas.

Em `def registrar(codigo, fila=[]):`, o valor padrão é criado quando a definição é executada. As chamadas que omitem a fila reutilizam aquela lista.

:::predict

## Uma lista emprestada ou nova?

Use `None` como padrão. Dentro da função, `if fila is None:` identifica a ausência. Uma lista vazia passada por alguém continua sendo uma lista que essa pessoa espera ver atualizada.

O painel faz três chamadas. As duas primeiras omitem a fila. A terceira passa uma lista. Os dois últimos valores comparam identidades.

Para comparar as filas, o painel usa `is`. Leia `c is fila` como “recebi de volta a lista que entreguei?”.

:::register

## Dois turnos com o mesmo código

No segundo cenário, os dois primeiros códigos são iguais. Por que o último resultado ainda precisa ser False?

:::review
