## Qual é o valor médio de uma compra em cada loja?

O ticket médio deve responder quanto uma pessoa gasta, em média, por compra. Veja como a view `store_metrics` reúne vendas e compras válidas no SQL de carga. Calcule a média de cada loja e confira quais compras entraram no denominador.

:::store

Uma camada semântica organiza definições para vários relatórios. Aqui começamos com uma view comum e uma regra para o ticket. Guarde os componentes sem arredondar. Uma loja sem vendas não tem ticket médio.

## As duas lojas têm o mesmo peso?

A primeira consulta dá o mesmo peso a cada loja. A gerência quer o valor médio por pedido da rede. Refaça o cálculo usando as duas somas. Experimente mudar o volume no simulador antes de executar.

:::average

R$ 90,83 responde pela média dos tickets das lojas. Para dar um voto a cada compra, divida R$ 650 por sete. O simulador repete todo o conjunto da segunda loja e mantém o SQL na base original.

## Qual foi a pontualidade da rede?

Entre pedidos entregues, a loja 007 cumpriu dois de três prazos. A loja 7 cumpriu os dois. Compare a média simples das taxas com a taxa da rede. Qual delas você publicaria como percentual de entregas pontuais?

:::ontime

A taxa de 80% responde pela rede. A média simples de 83,33% trata cada loja como uma observação. Se a pergunta incluir pedidos em aberto, muda também o denominador.

## Se eu somar todos os saldos, quanto dinheiro invento?

O caixa começou em zero. Calcule o saldo ao fim de cada dia com movimento. Compare a soma desses saldos com o último saldo. Por que nem MAX resolve?

:::balances

O fluxo de caixa pode ser somado ao longo do tempo. O saldo já inclui dias anteriores. Neste exemplo arg_max escolhe o valor da última data. Com mais de uma conta, alinhe os cortes antes de combinar saldos.
