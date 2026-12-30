## Três mensagens e só dois saldos

Acompanhe o saldo depois de cada uma das duas primeiras mensagens. Antes de processar a terceira, decida se espera um aumento e por quê. Processe a mensagem e abra o histórico. Que informação explica a decisão do programa?

:::queue

O offset identifica uma posição na fila. Aqui usamos o número da linha em uma única sequência. Uma posição diferente pode entregar o mesmo evento. O UPSERT substitui o saldo de uma chave. Somar todos os valores recebidos duplicaria créditos.

## Por que E01 voltou depois de excluído?

Comece após A e processe até a linha 6. Compare guardar o marcador e apagar a chave. A linha das 10h18 é uma nova venda ou uma versão antiga?

:::tombstone

Chamamos o marcador de tombstone. Ele guarda a versão da exclusão para impedir a volta de uma mensagem antiga. Só descarte esse marcador quando houver garantia de que nenhuma versão antiga pode voltar, inclusive em um replay.

## O fornecedor insiste que o valor é 95

Receba a linha 7. Ela disputa a mesma versão que os R$ 90 já aceitos. Conclua B, registre a decisão e depois teste uma correção autorizada com versão 3. A correção é um cenário à parte.

:::conflict

O acordo da Farol conserva a primeira mudança válida e isola a divergência. Outra política poderia bloquear a chave inteira. Guarde as duas evidências e solicite uma versão superior ao responsável pela origem. A versão 3 leva o total a R$ 145.

:::conflict-note

## Repetir dá o mesmo resultado?

Execute quatro cenários independentes. Em [5, 8, 8], o processo para depois da linha 5 e relê o arquivo inteiro duas vezes, preservando o estado. Compare os saldos e o número de rejeições únicas.

:::replay

Idempotência significa que reaplicar a mesma entrada mantém o efeito de negócio. O histórico registra 21 tentativas de linha e a quarentena referencia uma única linha conflitante. Abra ingest.py para ver o código usado.
