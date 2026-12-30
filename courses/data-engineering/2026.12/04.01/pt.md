## Quanto vendemos em fevereiro?

Na reunião da Farol, Vendas apresentou R$ 450 para fevereiro e o Financeiro, R$ 510. Antes de corrigir um dos relatórios, execute as consultas separadamente. Que data cada equipe usou para incluir uma compra no mês?

:::metrics

Vendas acompanha os pedidos válidos pela data da compra. O Financeiro acompanha o dinheiro que entrou e saiu pela data do lançamento. O mês tem o mesmo nome nos dois relatórios, mas a data que coloca uma linha nele muda.

## A compra foi em janeiro. E o pagamento?

Siga o pedido 1002. Localize a data da compra, o código do lançamento, a data em que o dinheiro entrou e o valor. Em qual relatório de janeiro ele aparece?

:::dates

Os R$ 80 entram em vendas de janeiro e em caixa de fevereiro. Se a pergunta for sobre demanda, use a data da compra. Para saber quanto entrou no banco, use a do lançamento.

## Um pedido pode movimentar o caixa duas vezes?

O pedido 1001 foi pago e depois teve um estorno parcial. A consulta só mostra entradas. Remova o filtro de valor para enxergar os dois movimentos. Quanto ficou no caixa dessa compra?

:::refund

O caixa líquido dessa compra é R$ 100. Para esta loja, o estorno afeta o caixa no dia do lançamento. O valor bruto da venda continua em janeiro. Outra definição, como vendas líquidas de devoluções, exigiria outra regra.

## Como outra pessoa repetiria sua conta?

Registre as regras de vendas e caixa. Para cada medida, escolha a unidade de contagem e a data. Complete as notas com filtro, sinal, corte e quem aprova. Confira os totais até 9 de fevereiro, inclusive.

:::keys

:::totals

Chamamos esse acordo de **contrato da métrica**. As datas são dias locais da loja. Abra o SQL de carga para ver as regras das tabelas com prefixo f_. Neste cenário, todos os pedidos já eram conhecidos até o dia 8 e o E09 só ficou disponível no dia 9.

:::model-contract-note
