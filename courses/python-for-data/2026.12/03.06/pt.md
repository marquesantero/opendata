## O arquivo de ontem chegou hoje

O fechamento de março usa a data da entrega. O arquivo chegou em **1º de abril de 2026**. O sistema grava as datas em ordem de ano, mês e dia, no formato ISO `2026-03-31`.

:::days

:::check

## O mês mudou

De 31 de março a 1º de abril passou um dia. Subtrair 31 de 1 não daria essa resposta. Vamos deixar o Python cuidar da mudança de mês.

Com `from datetime import date`, você pode usar `date.fromisoformat` para converter o texto em data. Ao subtrair a data inicial (`start`) da final (`end`), você obtém um intervalo. Consulte `.days` para saber quantos dias se passaram.

:::elapsed

## Inclua o último dia

O sinal `<=` significa “menor ou igual”. Podemos escrever `start <= day <= end` para incluir as duas datas de um intervalo. Compare o código com essa regra.

:::march

## Um teste para guardar

Escolha uma linha que falharia se alguém retirasse a igualdade do fim da condição.

:::predict
