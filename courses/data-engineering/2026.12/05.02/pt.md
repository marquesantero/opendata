## Como saber se a entrega veio inteira?

Como descobrir se ficou faltando parte da entrega antes de ler os pedidos? O parceiro envia um **manifesto** com o nome do arquivo, o lote, o número de registros e o tamanho em bytes. Complete a medida que falta e confira os lotes A e B.

:::manifest

O manifesto esperado deve vir de uma fonte confiável. Calcular o esperado a partir do arquivo já cortado faria a validação passar. Aqui as referências foram calculadas antes das falhas.

## Mesmo nome, mesmo tamanho. É o mesmo lote?

O parceiro reenviou A.jsonl. Experimente a cópia idêntica, a troca de valor e o corte do arquivo. Antes de comparar o conteúdo, veja se só o tamanho e a contagem ajudam a decidir.

:::compare

Para estes arquivos pequenos, compare os bytes. Em produção, combine uma versão imutável do objeto com um checksum fornecido pelo produtor. Se o conteúdo mudar com o mesmo identificador de lote, preserve as duas cópias e peça confirmação.

## Nenhum pedido ou nenhuma entrega?

Um arquivo de zero bytes chegou com manifesto de zero linhas. Em outro dia não chegou arquivo. Execute os dois casos. Depois experimente trocar a primeira condição por if not incoming e veja o teste falhar.

:::missing

O código empty permite fechar o período sem movimento porque houve confirmação. Com missing, o período continua em aberto. Um arquivo vazio quando eram esperadas três linhas também bloqueia a publicação.

## Você liberaria só a primeira metade?

O relatório exige A e B. Receba A, tente publicar e depois envie uma cópia parcial de B. Recupere o arquivo completo e tente publicar duas vezes. Quantas edições ficaram visíveis?

:::release

A simulação troca um único ponteiro para a edição pronta. Em produção, grave os arquivos em uma versão nova e publique a referência de forma atômica. Registre a identificação da edição para reconhecer a repetição após uma falha de confirmação.

:::publish-note
