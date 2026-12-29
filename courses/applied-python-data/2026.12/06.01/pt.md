## A mesma hora aparece duas vezes

Em Nova York, no fim do horário de verão, o relógio marca 01h30 duas vezes. Com offsets diferentes, a segunda leitura pode ter chegado uma hora depois.

Ordene pelo instante absoluto antes de calcular diferenças. Cada par traz horário com offset e saldo inteiro. Uma janela de duas observações usa a linha atual e a anterior. O primeiro valor não tem vizinho anterior.

:::predict

## Qual leitura veio primeiro?

Ordene os pares pelo horário com fuso. Imprima as variações consecutivas do saldo, sem a primeira posição. No kit, confira com pandas, pd.to_datetime com utc=True e diff.

**Tempo ou quantidade?**

Em tables.py, compare `rolling(2)` e `rolling("2h")`. A primeira operação olha duas linhas. A segunda usa o relógio do índice. Tente inverter a ordem antes de calcular diff e explique o sinal de cada variação.

:::bike-window

## Duas linhas ou duas horas?

No kit, selecione o código como string e o saldo como Int64 anulável. Compare uma média móvel de duas observações com uma janela de duas horas após remover uma leitura.

:::review
