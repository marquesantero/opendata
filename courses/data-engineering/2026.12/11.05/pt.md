## O painel mostra R$ 200. Posso confiar?

Às 10h03, a réplica que atende o painel perde contato com a origem. Na origem, um pagamento passa de R$ 80 para R$ 90 às 10h15. Avance o relógio e escolha como apresentar a última cópia ao time de operação.

:::step-1

Os R$ 200 ainda servem para consultar o último corte, desde que o painel mostre o horário. Para aprovar uma operação que depende do saldo atual, espere a réplica voltar a acompanhar a origem. Os dois pagamentos e a correção desta simulação são independentes do replay a seguir.

## A cobrança foi aceita, mas a resposta sumiu

O caixa pediu uma cobrança de R$ 80. A confirmação se perdeu. Tente novamente com a mesma chave ou crie outra. Compare com uma tentativa feita enquanto a autoridade de pagamento está inacessível.

:::step-2

Uma chave nova pode gerar outra cobrança. Reutilizar a chave com valor diferente deve causar recusa. O prazo de retenção das chaves precisa cobrir a janela de tentativas.

## O que volta quando a conexão é restabelecida?

Agora use os oito eventos de events.jsonl, na ordem do arquivo. Refaça o lote inteiro, repita a leitura e peça ao produtor uma versão corrigida. Observe o saldo, o registro de exclusão e o conflito.

:::step-3

O conflito de E02 continua no histórico mesmo após a correção. Este fluxo é independente de payments.csv. IDs iguais nos dois arquivos não autorizam uma conciliação entre eles.

## Chegou duas vezes ou mudou de valor?

Liste os pares de ID e versão que chegaram mais de uma vez. Mostre o número de chegadas e quantos conteúdos de negócio diferentes existem. Corrija a consulta que só mostra conflitos.

:::step-4

E01 v1 chegou três vezes com o mesmo conteúdo. E02 v2 chegou duas vezes com valores diferentes. Descartar toda repetição esconderia o conflito.
