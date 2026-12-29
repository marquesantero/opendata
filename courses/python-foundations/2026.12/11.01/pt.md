## Como testar a última vaga?

Uma pessoa renovou duas vezes e conseguiu uma terceira renovação. A equipe jurava ter testado a regra. O exemplo usado no teste era a primeira renovação.

Escolha três pontos para uma política de duas renovações. Com uma já usada, ainda cabe outra. Com duas ou três usadas, recuse. Você acabou de definir três **casos de teste**.

:::predict

## Use uma tabela de exemplos

Cada linha contém renovações usadas, limite e resposta esperada. Rodar a mesma verificação para entradas diferentes é **parametrizar** o teste.

Percorra `for i, (n, limite, esperado) in enumerate(casos, 1):`. Chame a função recebida e devolva as posições divergentes. O painel inclui uma versão com erro e outra correta. Um relatório vazio é uma resposta válida.

:::matrix

## De onde veio a resposta esperada?

Imagine que a expectativa também fosse calculada chamando a regra que está sendo testada. Um resultado errado seria percebido?

:::review
