## Duas mensagens, uma carga

Uma conexão caiu logo depois da entrega A. A equipe enviou o recibo outra vez. O código identifica o lote em toda a rede. Filtre a tabela por A e compare as duas linhas.

:::retry

:::check

## Uma coleção sem repetições

Um **conjunto** guarda valores únicos. Crie um conjunto vazio com `set()`. O nome `seen` indica o que já vimos. A operação `seen.add(code)` registra o código e `code in seen` pergunta se ele já está lá. A ordem dos elementos do conjunto não é garantida.

:::unique

## Valide antes de guardar

Na primeira mensagem do lote C, a quantidade veio em branco. Na segunda, o fornecedor preencheu o campo. Se o código C já estiver em `seen` quando a correção chegar, o que vai acontecer com ela?

Queremos a **primeira linha válida** de cada lote. Use essa regra para decidir em que momento registrar o código.

:::sequence

## Evite a segunda soma

Quando um código já estiver no conjunto, pule para o próximo registro com `continue`. Este exemplo já recebeu apenas quantidades válidas.

:::once

:::solve-once

:::tip
