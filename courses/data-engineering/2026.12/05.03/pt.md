## O que vem depois da página 1?

A API da loja entrega no máximo três pedidos por página. Para pedir a próxima, devolva o token que a loja enviou. Só ela sabe interpretar essa posição. Siga start, p7k e x2q. Ao final, o número de linhas coincide com o de pedidos distintos?

:::pages

O cursor marca de onde continuar. As páginas desta simulação são estáveis. Em uma API real, confirme validade do token e consistência da listagem enquanto a origem recebe novas linhas.

## A página foi gravada. A confirmação sumiu.

Grave a primeira página. Na segunda, provoque uma falha antes da escrita e outra depois da escrita. Reenvie a mesma página e conclua a coleta. Acompanhe o cursor e a quantidade de IDs.

:::cursor

Um checkpoint guarda o progresso confirmado. Se a escrita e o checkpoint não puderem ser gravados juntos, o destino deve tolerar reenvios. Aqui usamos a chave do pedido sobre uma cópia estável.

## O servidor pediu três segundos. E agora?

Injete HTTP 429, avance o relógio virtual e tente de novo. Repita até esgotar três tentativas. No código, faça o tempo de espera respeitar Retry-After e o backoff exponencial. A última falha precisa encerrar a coleta.

:::rate

O primeiro intervalo é de 3 s e o segundo de 4 s. O exemplo recebe Retry-After em segundos. Um cliente real também trata datas HTTP, usa jitter para dispersar novas tentativas e mantém um prazo total. Um erro de permissão exige outra ação.

## O cadastro público chegou completo?

Consulte a API do Banco Mundial. Busque a primeira página, interrompa a coleta e retome. Ao terminar, compare os registros com o total informado pelo serviço. Use SQL para contar códigos distintos e identificar agregados.

:::directory

A lista inclui economias e grupos. Contar tudo como países seria um erro. A verificação de ID e total detecta algumas mudanças entre páginas, mas a API não garante aqui uma fotografia imutável. Se a origem mudar durante a leitura, reinicie a coleta.
