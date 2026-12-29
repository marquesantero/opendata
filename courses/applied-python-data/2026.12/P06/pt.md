## Uma bicicleta a mais na praça

Pelas viagens registradas, você esperava encontrar um certo número de bicicletas na estação. Na contagem da equipe, o saldo é outro. Uma van pode ter passado por lá. Como medir a diferença e que registro você pediria antes de atribuí-la à van?

stations traz código único, saldo inicial e saldo final observado. changes traz código e variação assinada. As estações existem no cadastro. O resíduo é o observado menos a soma do saldo inicial com as variações.

:::predict

## Reconstitua o saldo da estação

Imprima uma lista de tuplas (código, resíduo) só para divergências, em ordem de código. Use None se faltar saldo final. Conserve estações sem movimentos.

**Procure o que não encontrou par**

No kit, `indicator=True` acrescenta a coluna _merge. Observe left_only, right_only e both. Identifique qual lado contém o cadastro antes de interpretar esses rótulos. Use `validate="one_to_one"` depois de agrupar as viagens.

:::bike-balance

## Investigue o que ficou sem explicação

Refaça com groupby e merge no kit. Duplique a chave no cadastro, teste validate e entregue a lista de pendências com uma hipótese verificável para cada uma.

:::review
