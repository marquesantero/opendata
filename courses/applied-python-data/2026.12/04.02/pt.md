## Uma viagem com duas tarifas

Uma viagem pode gerar taxa de abertura e cobrança por tempo. O financeiro quer contar viagens e somar centavos por estação. No primeiro caso há duas viagens em A. Quantas linhas haverá depois do JOIN?

Se uma viagem aparecer duas vezes na conta, procure as duas tarifas antes de alterar a consulta. Agrupar as cobranças por viagem permite relacionar cada viagem a um único total.

Há outro risco na carga. E se o programa parar entre a gravação das viagens e a das tarifas? No SQLite, uma **transação** reúne as duas gravações. `commit` confirma as mudanças pendentes e `rollback` as desfaz. As tabelas já existiam antes do início da carga.

:::predict

A estação A registrou as viagens 1 e 2. A viagem 3 saiu de B sem cobrança. Compare LEFT JOIN e INNER JOIN. Depois agrupe as cobranças. Em qual combinação cada viagem aparece exatamente uma vez?

:::fares

## Conte cada viagem uma vez

Se stop for verdadeiro, desfaça a carga antes de inserir tarifas. Caso contrário confirme as duas gravações. Imprima fetchall() com estação, viagens e centavos, em ordem de estação. Corrija a consulta inicial.

**Faça o caminho de volta**

Antes do JOIN, rode `SELECT id, COUNT(*) FROM fees GROUP BY id`. Localize a viagem com duas linhas. Troque COUNT(*) por SUM(c) e use essa consulta como lado direito do JOIN.

:::bike-join

## O que sobrou depois do rollback?

Retire a agregação interna. Qual medida muda primeiro? Execute também a interrupção e confirme o que ficou visível.

:::two-joins

:::review

:::revisit
