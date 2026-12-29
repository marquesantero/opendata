## A queda às 10h17

O parceiro reenviou dois lotes de pagamentos. Entre as mensagens pode haver uma cobrança que já foi cancelada. Como impedir que ela volte a aparecer no saldo?

Cada linha de `events.jsonl` traz uma mudança. **UPSERT** registra um valor e **DELETE** cancela a chave. Mesmo depois de retirar a cobrança do saldo, guarde a versão do cancelamento para reconhecer mensagens mais antigas.

Aceite versões maiores. Se a versão se repetir, compare operação, valor e hora do evento. Uma cópia idêntica é um reenvio. Isole versões iguais com conteúdo diferente para investigação.

:::incident

## Corrija o processamento em Python

O simulador já permite investigar o incidente em um computador simples. Para praticar com código, rode o programa ou baixe os dois arquivos e use Python 3.10 ou mais recente na mesma pasta.

:::replay

## Confira o destino com SQL

Compare o resultado com o relatório da simulação. Depois de conferir as posições, experimente `SELECT * FROM rejected` e procure o valor que ficou de fora.

:::audit

## Passe o plantão

Anote a última mensagem confirmada antes da queda e a primeira que a equipe deve reler. Inclua o histórico de decisões. Que consulta a próxima pessoa pode executar para conferir se uma cobrança cancelada voltou ao saldo?

:::handoff
