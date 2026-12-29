## Pause depois de cada venda

Uma fila pode continuar recebendo vendas enquanto o caixa confere a primeira. Como entregar um valor sem esperar o fechamento do turno?

Uma função **geradora** usa yield. Pense em `yield valor` como entregar o valor e guardar o ponto em que a função parou.

:::predict

## Peça só o primeiro valor

Use um laço para percorrer a origem. A cada valor positivo, execute yield. Abra os testes. O painel pede primeiro uma venda e só depois reúne as restantes para conferir sua resposta.

No painel passo a passo, avance até yield e observe o valor entregue. A próxima chamada retoma a execução logo depois dessa instrução.

:::sales

## Troque yield por return

Faça a troca no editor, execute e leia a mensagem. Por que a função deixou de funcionar com next? Restaure sua solução antes de seguir.

:::review
