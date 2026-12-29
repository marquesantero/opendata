## Pause depois de cada venda

Uma fila pode continuar recebendo vendas enquanto o caixa confere a primeira. Como entregar um valor sem esperar o fechamento do turno?

Em uma função **geradora**, `yield valor` entrega uma venda e deixa a função em pausa. Quando o caixa pedir outra, a execução continua do ponto em que parou. Qual é a primeira venda que já dá para entregar?

:::predict

## Peça só o primeiro valor

Use um laço para percorrer a origem. A cada valor positivo, execute yield. Abra os testes. O painel pede primeiro uma venda e só depois reúne as restantes para conferir sua resposta.

No painel passo a passo, avance até yield e observe o valor entregue. A próxima chamada retoma a execução logo depois dessa instrução.

:::sales

## Troque yield por return

Faça a troca no editor, execute e leia a mensagem. Por que a função deixou de funcionar com next? Restaure sua solução antes de seguir.

:::review
