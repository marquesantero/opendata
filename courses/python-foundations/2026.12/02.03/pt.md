## Três respostas do caixa

Uma devolução pode ter valor **zero**. Um campo que alguém deixou em branco pode vir como `""`. Quando o sistema não recebeu o campo, vamos representar a ausência com `None`.

Uma comparação produz um valor do tipo **bool**. Os dois valores possíveis são `True` e `False`. Use `==` para comparar valores. Para perguntar se um valor é o próprio `None`, escreva `valor is None`.

:::equal

## Faça as perguntas separadamente

A conversão `bool(valor)` resulta em `False` para zero, texto vazio e None. Ela perde uma distinção que precisamos manter. Leia os tipos no painel antes de editar.

:::absence

## Um teste que faltou

Agora imagine que o campo contém um espaço entre aspas. Ele pode parecer vazio na tela. O programa, porém, compara os caracteres que recebeu.

:::space
