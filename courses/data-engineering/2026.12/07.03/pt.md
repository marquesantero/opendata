## Quanto tempo podemos esperar?

A origem só responde na terceira chamada. Dê ao job duas tentativas no total e depois três. Compare a espera. Agora derrube a origem por toda a manhã. Em que momento o plantão recebe o alerta?

:::step-1

A espera entre tentativas sobe de 2 para 4 segundos. Esse aumento é o backoff. Se muitos clientes voltarem juntos, uma pequena variação aleatória na espera, o jitter, ajuda a espalhar as chamadas. Para saber se ainda dá tempo, some também a duração das próprias chamadas.

## O timeout veio antes ou depois da escrita?

O monitor mostra o mesmo erro nas duas situações. Consulte o recibo, escolha uma ação e veja quantas publicações chegaram ao consumidor. Repita a experiência sem consultar o recibo.

:::step-2

O destino precisa reconhecer a mesma entrega em novas tentativas. Use uma chave estável, como ambiente, intervalo e edição. Compare também o conteúdo. Um recibo divergente exige investigação.

## Vale tentar de novo com as mesmas colunas?

A origem trocou version por revision. Selecione cinco tentativas. Quantas chamadas o job deve fazer? Volte ao cenário de timeout para comparar.

:::step-3

Um erro de contrato bloqueia a entrega até a equipe corrigir o arquivo ou aprovar um novo mapeamento. Uma indisponibilidade temporária pode justificar novas tentativas com limite.

## Quando interromper o retry?

Uma função recebe o erro, o número da tentativa e o estado do recibo. Ela já para diante de um contrato inválido. Corrija o limite para permitir no máximo três chamadas no total.

:::step-4

A confirmação é segura quando o recibo confere. Uma nova escrita só é candidata se o destino confirmar ausência. Se o próprio destino estiver indisponível, pare e investigue.
