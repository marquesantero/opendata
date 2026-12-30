## Como provar que as duas partições cobrem o lote?

A operação precisa de um volume provisório em cinco minutos e de uma contagem revisada para o fechamento. Execute duas tarefas. Uma recebe as posições ímpares, a outra as pares. Compare as somas por janela com o lote completo.

:::step-1

No perfil de tempo, você mediu inclusive a criação das duas threads locais. Já na contagem das janelas, acompanhe o arquivo na ordem em que as mensagens aparecem. As duas partições contribuem para cada janela e usam um único watermark global.

## O painel consegue voltar depois da queda?

Escolha cinco minutos. Salve após o DELETE, recarregue a página se quiser e retome a partir da linha 6. Encerre o arquivo. Repita com quinze minutos. Os dois resultados vão para a auditoria.

:::step-2

A coluna Inicial guarda a contagem antes das correções. O fechamento no fim do arquivo é explicitamente forçado. A duração de estado é a soma dos minutos que cada janela ficou aberta desde a primeira mensagem recebida.

## Qual mensagem ficou de fora?

Compare os dois painéis com uma leitura independente do JSONL. Mostre tolerância, minuto inicial, contagem inicial, correções e diferença após revisão. Ordene por tolerância e minuto. A diferença deve ser zero em todas as linhas.

:::step-3

O JOIN com a leitura completa testa os totais. A conferência do projeto também verifica as posições de 1 a 8, porque uma duplicação pode compensar uma ausência. A referência permite estudar antes de concluir o incidente.

## Qual número vai para a operação?

Às 10h05, quais mensagens já tinham chegado? Proponha uma frequência para o painel, uma regra de fechamento e um caminho para as correções. Justifique a escolha com os resultados das duas políticas e registre o que testar antes de implantar.

:::step-4

Uma saída possível é atualizar o provisório a cada cinco minutos, publicar a primeira edição com uma tolerância curta e registrar ajustes por posição. Identifique a edição, a hora da revisão e o responsável pelo aceite. A decisão final pede revisão humana.
