## Sete pedidos ou cinco entregas?

A equipe quer saber quantos pedidos ainda estão a caminho. Deixe o cancelado de fora e execute a consulta. A primeira coluna conta linhas e a segunda, datas de entrega preenchidas. Como usar esses dois números para acrescentar a resposta na terceira coluna?

:::count

Uma **agregação** resume várias linhas. COUNT(*) inclui todas as linhas que passaram pelo filtro. COUNT(coluna) deixa de fora os valores NULL. AS dá um nome à coluna do resultado.

## Qual loja tem pelo menos quatro vendas?

Primeiro, veja o total das duas lojas. Depois inclua `HAVING COUNT(*) >= 4` entre GROUP BY e ORDER BY. Observe quem saiu.

:::group

O GROUP BY reúne os pedidos por loja. Somamos R$ 420 e R$ 230, total de R$ 650. Aplicar HAVING esconde o grupo menor no relatório. O faturamento da loja continua o mesmo.

## Por que 80% e 57,1% podem estar certos?

Leia o CASE como uma pergunta por pedido. Se a entrega chegou até o prazo, some 1. Caso contrário, some 0. Rode as contagens e use “Calcular as taxas” para comparar os três denominadores.

:::ratio

O bloco WITH dá o nome totals às contagens para usá-las na consulta seguinte. Multiplicar por 100.0 deixa explícita a intenção de obter uma porcentagem decimal. ROUND arredonda só no final.

## Quando o painel deve mostrar um traço?

Criamos duas lojas de teste com VALUES. A tem um pedido em aberto. B só tem um cancelado. Execute e observe a diferença entre uma taxa de zero e uma taxa que não dá para calcular.

:::empty

`NULLIF(x, 0)` devolve NULL se x for zero. Assim a loja B aparece sem taxa. Para praticar, altere B para (0, 1) nas duas últimas colunas e observe a mudança.
