## Quando a biblioteca deve recusar a renovação?

A biblioteca permite duas renovações, mas ontem alguém conseguiu a terceira. A equipe abre o teste e encontra uma marca verde. O único pedido que o teste fazia era o primeiro. Em que momento você esperaria ver a resposta mudar?

Com uma renovação já usada, a pessoa ainda pode pedir outra. E quando já usou duas? E três? Combine cada entrada com a resposta que a biblioteca espera. Cada par forma um **caso de teste**.

:::predict

## Use uma tabela de exemplos

Cada linha contém renovações usadas, limite e resposta esperada. Rodar a mesma verificação para entradas diferentes é **parametrizar** o teste.

Percorra `for i, (n, limite, esperado) in enumerate(casos, 1):`. Chame a função recebida e devolva as posições divergentes. O painel inclui uma versão com erro e outra correta. Um relatório vazio é uma resposta válida.

:::matrix

## De onde veio a resposta esperada?

Imagine que a expectativa também fosse calculada chamando a regra que está sendo testada. Um resultado errado seria percebido?

:::review
