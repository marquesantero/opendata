## O caixa mudou, mas o lançamento falhou

A conta de teste começa com R$ 630. Alguém inicia um depósito de R$ 40, mas desiste antes de confirmar. Anote o saldo que espera ver depois do `ROLLBACK` e acompanhe a simulação. Em qual momento o valor muda?

:::rollback

Uma **transação** agrupa mudanças que precisam acontecer juntas. BEGIN abre o grupo. ROLLBACK desfaz tudo desde o início da transação. Aqui testamos a desistência de propósito.

## O que precisa mudar junto?

Troque ROLLBACK por COMMIT. Confirme que tanto o saldo como a quantidade de lançamentos mudaram. A conta e o histórico são tabelas de teste independentes dos pedidos.

:::commit

Confirmar as duas escritas juntas garante atomicidade. Se o programa esquecer de emitir uma das instruções, o banco não adivinha a regra de negócio. Por isso testamos também o resultado.

## O gerente já consegue ver o depósito?

A é o caixa. B é a tela do gerente. Execute as quatro ações na ordem indicada. Aqui as duas conexões continuam abertas entre uma ação e outra. Observe B antes e depois da confirmação.

:::sessions

O DuckDB usa isolamento por snapshot. A lê o que acabou de escrever. B faz uma nova consulta em cada leitura e enxerga a última versão confirmada. Uma leitura bloqueada ficaria esperando. Aqui B recebe a versão anterior.

## Como evitar meio depósito?

O lançamento 1 já existe. Tente repetir o mesmo depósito. O banco rejeita a chave duplicada. Refaça o exemplo com o código 2 para um depósito novo de R$ 40.

:::constraint

O erro impede o COMMIT. Nesta etapa, o laboratório descarta a conexão ao reiniciar o exemplo. Em uma aplicação, trate a exceção, execute ROLLBACK e verifique se a operação original já foi confirmada antes de tentar de novo.
