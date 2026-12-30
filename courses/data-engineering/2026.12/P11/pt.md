## O que fica entre a venda e o painel?

Desenhe duas rotas para a Farol. A usa arquivos e um warehouse. B mantém um log de eventos e tabelas versionadas. Ajuste o ritmo de publicação e a capacidade de entrada de Pagamentos em cada opção. Pedidos tem um caminho independente.

:::step-1

Compare as duas arquiteturas deste projeto durante os dez minutos em que Pagamentos recebe 300 eventos por segundo. Depois o ritmo volta a 100. Se o trabalho se acumular no pico, quando a fila voltará ao normal? Tanto A quanto B guardam dados para replay.

## Cabe no prazo mesmo com uma tentativa extra?

Compare o limite de atraso durante o pico com a meta de 15 minutos. Reserve quatro minutos para processar e publicar e mais três para um retry. Selecione uma opção viável para o ensaio. Volte aos desenhos para alterar qualquer hipótese.

:::step-2

A aprovação cobre o pico com conexão ativa. No próximo passo você terá que lidar com uma condição mais severa. Cada segundo de atraso precisa aparecer no relatório.

## A conexão com Pagamentos caiu no pico

Às 10h, o link cai. Escolha a duração da queda e reserve espaço para as mensagens que se acumulam na origem. Decida o que continua disponível e faça a recuperação. O replay usa oito eventos em uma linha do tempo independente. O extrato diário é outra conferência.

:::step-3

Um limite acima de 15 minutos indica que a equipe não pode garantir a meta nesse cenário. A operação precisa enxergar o último corte confiável. Uma conferência aprovada ainda requer a autorização do financeiro.

## Defenda a escolha diante da operação e do financeiro

Escolha o plano de recuperação e distribua as responsabilidades. Na nota, explique o custo, a alternativa descartada, o risco durante a falha e o que faria você mudar de ideia. Inclua uma hipótese a medir e a data da revisão.

:::step-4

Leve os dois desenhos, a curva da fila e a decisão para a revisão. Os cálculos podem ser reproduzidos. Cabe à equipe avaliar a justificativa e testar as hipóteses com uma carga representativa.
