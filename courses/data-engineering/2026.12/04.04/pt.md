## A loja mudou. O passado muda junto?

Em 1º de fevereiro, a loja 007 passou da região Norte para a Sul. Use a consulta com o cadastro atual e procure a venda de janeiro. Se alguém perguntar qual região era responsável por ela na data da compra, essa consulta serve? Para qual pergunta ela serviria?

:::current

Na SCD tipo 1, a dimensão mantém o valor atualizado. Isso ajuda a corrigir um erro de grafia ou analisar a carteira de hoje. Usar só a versão atual aqui simula esse resultado. Para avaliar a equipe da época, precisamos do histórico.

## Quem atendia a loja na data da compra?

A dimensão agora guarda versões. Siga o pedido 1001 e depois o 1004. O que acontece exatamente em 1º de fevereiro?

:::history

Na SCD tipo 2, o código de negócio continua 007. Cada versão recebe sua própria chave. O intervalo [início, fim) permite que uma versão termine no mesmo dia em que outra começa.

## Quantas regiões o pedido encontrou?

Execute com o cadastro correto. Depois provoque as duas falhas e rode o mesmo teste. Observe o dia 1º. Se a consulta voltar vazia, confira o HAVING antes de concluir que faltam vendas.

:::intervals

O teste só devolve pedidos que não têm exatamente uma versão. Duas versões podem duplicar o valor e nenhuma versão pode apagar a venda em um INNER JOIN. Aqui o LEFT JOIN deixa a falha visível.

## A checagem de pedidos é suficiente?

Simule uma lacuna em 31 de janeiro, dia sem compra válida da loja 007. O teste por pedido encontra algo? Use o calendário para verificar a cobertura de cada dia de 30 de janeiro a 2 de fevereiro.

:::gaps

Um teste por fato protege o relatório observado. Um teste por dia protege todo o período que a dimensão deveria cobrir. Defina quando a loja começou a operar antes de classificar ausências como erros.
