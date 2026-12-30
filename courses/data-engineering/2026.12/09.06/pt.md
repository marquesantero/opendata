## O que precisamos guardar para investigar?

Monte um evento de auditoria para uma leitura autorizada. Guarde o suficiente para localizar a decisão e saber se a leitura terminou. Evite levar o conteúdo da compra para a trilha.

:::step-1

Quem pode consultar o registro de auditoria daqui a um mês? Defina quem tem acesso, por quanto tempo o log ficará guardado e como proteger o histórico contra mudanças. Os identificadores técnicos deste exercício são fictícios.

## A leitura aconteceu mesmo?

A permissão temporária terminou às 11h UTC. Examine as tentativas da analista. Qual evento comprova que a fila foi lida depois do vencimento? Escolha um horário e confira o motivo.

:::step-2

Às 11h a tentativa foi recusada. Às 11h04 outro caminho, um grupo antigo, ainda permitiu a leitura. O log comprova a execução e não informa o que a pessoa fez depois com os dados.

## Remover o acesso temporário resolveu?

Reproduza a decisão das 11h04. Retire a autorização temporária já vencida e teste. Agora remova o vínculo antigo, invalide a sessão simulada e tente de novo. Registre quem precisa avaliar o impacto.

:::step-3

A recusa às 11h12 confirma o bloqueio naquele caminho. Preserve a leitura anterior, delimite o período afetado e encaminhe a avaliação ao responsável pelos dados e à segurança.

## Como separar tentativas de leituras concluídas?

Consulte audit.csv e devolva horário, identidade e motivo das leituras concluídas pela analista em schedule_007 a partir das 11h UTC. Ordene pelo horário.

:::step-4

A consulta retorna uma leitura, via legacy_group. Para combinar sistemas diferentes, normalize o horário e associe a decisão à execução com um identificador de requisição.
