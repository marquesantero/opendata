## São 7h. O job falhou. Podemos repetir?

Reproduza o incidente de ontem. Na primeira tentativa, provoque a falha antes de gravar. Consulte o destino. Na segunda, perca a resposta depois da escrita. Recarregue a página, confira o recibo e confirme a entrega sem repetir a gravação.

:::step-1

Imagine o que alguém da loja veria depois de três tentativas. Ainda há uma única edição para consultar. Para investigar o que aconteceu durante a execução, procure o run_id. Para conferir o que chegou aos leitores, procure a edição.

## A equipe corrigiu o lote A

Confira o impacto, recalcule A e B em separado e injete uma reprovação na auditoria. Verifique se v1 continua ativa. Depois repita a auditoria com sucesso, publique v2 e pratique a volta a v1.

:::step-2

O teste de auditoria bloqueada acontece na área de preparação. A publicação troca a edição ativa. Os leitores anteriores podem precisar de aviso mesmo depois do rollback.

## Outra pessoa consegue repetir o incidente?

Execute o DAG em Python. O for passa por cinco ações. Cada chamada a run lê o arquivo de estado deixado pela anterior. Compare os resultados com o plantão. A conferência verifica também a recusa de uma auditoria inválida.

:::step-3

O Python usa uma pasta nova por execução do editor. No kit local, o estado sobrevive entre comandos. O laboratório supõe um escritor por vez. Um destino compartilhado precisaria de controle de concorrência.

## O que você deixa para o próximo turno?

Registre a última edição confirmada, a evidência de que não houve duplicação e o saldo depois de cada lote. Diga em que situação o colega deve parar e quem avisar se uma edição errada já tiver sido lida.

:::step-4

Entregue o kit e o registro do plantão. Peça a um colega que reproduza a falha a partir de uma pasta vazia e explique quando é seguro confirmar a publicação.
