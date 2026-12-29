## Duas mensagens, uma carga

Uma conexão caiu logo depois da entrega A. A equipe enviou o recibo outra vez. O código identifica o lote em toda a rede. Filtre a tabela por A e compare as duas linhas.

:::retry

:::check

## Uma coleção sem repetições

Um **conjunto** guarda valores únicos. Crie um conjunto vazio com `set()`. O nome `seen` indica o que já vimos. A operação `seen.add(code)` registra o código e `code in seen` pergunta se ele já está lá. A ordem dos elementos do conjunto não é garantida.

:::unique

## Valide antes de guardar

O lote C veio sem quantidade. O fornecedor corrigiu o campo e enviou C novamente. Se guardarmos o código antes da validação, vamos descartar a correção. Nossa regra aceita **a primeira linha válida** de cada lote.

:::sequence

## Evite a segunda soma

Quando um código já estiver no conjunto, pule para o próximo registro com `continue`. Este exemplo já recebeu apenas quantidades válidas.

:::once

:::solve-once

:::tip
