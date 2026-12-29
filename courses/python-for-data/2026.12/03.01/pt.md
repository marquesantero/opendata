## Quem recebeu as caixas?

Uma lista de quantidades não diz para onde foi cada entrega. A equipe acrescentou o código do lote (`lot`) e o ponto de coleta (`hub`). N indica o norte e S indica o sul. Digite N no filtro para isolar as entregas do norte.

:::batches

:::check

## Um registro com nomes

Um **dicionário** associa chaves a valores. Em `{"hub": "N", "boxes": 8}`, a chave "hub" leva a "N". Os sinais `{` e `}` marcam o começo e o fim do dicionário. Nos exemplos, `row` significa linha. Os dois-pontos separam o nome do campo do valor.

Para consultar um campo, coloque o nome entre aspas dentro dos colchetes. Experimente `row["lot"]` primeiro.

:::lookup

## Uma lista de dicionários

Os colchetes externos guardam três registros. A cada volta do laço, `row` recebe um dicionário inteiro. Use `==` para comparar o ponto com o código desejado.

:::north

## Leia de fora para dentro

Em `rows[1]["boxes"]`, primeiro selecione o registro de índice 1. Em seguida leia a quantidade dele.

:::predict
