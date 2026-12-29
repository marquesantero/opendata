## Quais estações ficaram vazias em junho?

A equipe de manutenção quer uma lista de códigos. O arquivo traz dois meses de leituras e uma coluna de observações que ocupa quase metade da tela. Antes de abrir o arquivo inteiro, quais colunas você pediria?

Pense em duas decisões. Para escolher as **linhas**, você precisa saber o mês e quantas bicicletas havia na estação. Esse é o filtro. Para escolher as **colunas** da resposta, basta guardar o código da estação. Essa escolha se chama projeção.

:::predict

Use o mês 06 e o saldo zero. Deixe só a estação visível. Depois troque zero por NULL. Incluímos C, uma estação sem sinal, para você conferir a diferença.

:::june

## Siga as três linhas do primeiro caso

Cada linha de `rows` traz mês, estação, saldo e observação. Execute o código inicial. B e A aparecem em junho. Z também tem saldo zero. Por que ela fica fora do roteiro daquele mês?

Use o mês recebido em `month`. Mantenha apenas saldos iguais a zero, descarte códigos repetidos e imprima a lista de códigos em ordem alfabética. Teste também o caso em que a estação ficou sem sinal.

:::bike-plan

## Confira o plano de leitura no Polars

No kit local, abra `storage.py`. A função `query` aplica a mesma regra a outro arquivo. Em junho, a estação 007 tem três bicicletas, A está sem leitura e B tem zero. Anote quais códigos espera ver antes de executar `python storage.py`.

Com `pl.read_parquet(file)`, a tabela já está carregada quando `query` começa. Com `pl.scan_parquet(file)`, o Polars monta um plano e pode considerar os filtros antes de carregar os dados. Esse modo de preparar a consulta e adiar a execução se chama **lazy**.

Com `plan.explain(optimized=True)`, procure o trecho em que o Polars lê o Parquet. Das cinco colunas disponíveis, quais três ele precisa ler? Compare com a saída de `plan.collect()`. Alguma coluna ajudou a escolher as linhas e depois sumiu do resultado? E se a equipe pedir também as observações?

:::review
