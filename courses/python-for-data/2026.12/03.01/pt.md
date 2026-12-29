## Quem recebeu as caixas?

Uma lista de quantidades não diz para onde foi cada entrega. A equipe acrescentou o código do lote (`lot`) e o ponto de coleta (`hub`). N indica o norte e S indica o sul. Digite N no filtro para isolar as entregas do norte.

:::batches

:::check

## Um registro com nomes

No recibo `{"hub": "N", "boxes": 8}`, onde você procuraria a quantidade de caixas? O campo `"boxes"` dá nome ao valor `8`. Chamamos esse par de **chave e valor**. Os dois-pontos separam um do outro.

O conjunto desses pares entre chaves forma um **dicionário**. No código, cada recibo ocupa uma linha, que chamamos de `row`.

Para consultar um campo, coloque o nome entre aspas dentro dos colchetes. Experimente `row["lot"]` primeiro.

:::lookup

## Uma lista de dicionários

Os colchetes externos guardam três registros. A cada volta do laço, `row` recebe um dicionário inteiro. Use `==` para comparar o ponto com o código desejado.

:::north

## Leia de fora para dentro

Em `rows[1]["boxes"]`, primeiro selecione o registro de índice 1. Em seguida leia a quantidade dele.

:::predict
