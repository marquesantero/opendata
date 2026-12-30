## O banco muda enquanto você lê?

Às 10h03, a extração guardou em `previous` a cópia de três pedidos. Enquanto você lê, a origem altera o 1004 e remove o 1002. Coloque a cópia e os dados atuais lado a lado. Como você identificaria o pedido que sumiu?

:::snapshot

Um snapshot é um retrato consistente de um conjunto definido. Aqui o SQL de carga cria essa cópia antes das alterações. Em produção, confirme se todas as páginas enxergam a mesma versão e quais filtros delimitam a origem.

## Dois pedidos no mesmo segundo

Em uma cópia estável, a página anterior terminou em 1001 às 10h00. O filtro por hora pulou 1002. Faça a retomada pelo par de colunas usado na ordenação.

:::ties

O par fornece uma ordem total nesta foto. Ele não resolve uma atualização retroativa em uma tabela viva. Uma janela de sobreposição com deduplicação pode reduzir perdas. Avalie CDC quando precisar de todas as mudanças.

## O pedido sumiu sem atualizar o relógio

A carga incremental encontrou a atualização de 1004. Descubra qual ID da cópia anterior desapareceu da origem. Retorne apenas o ID que saiu.

:::deleted

O registro apagado já não tem updated_at para consultar. Uma comparação desse tipo só autoriza exclusão se as duas fotos estiverem completas e cobrirem o mesmo universo. Um filtro de permissão pode fazer uma linha parecer excluída.

:::delete-note

## Como ligar a foto ao histórico de mudanças?

A foto inclui tudo até a posição 40. O log de CDC registra cada mudança seguinte. A consulta remove exclusões cedo demais. Faça a seleção da versão mais recente antes de retirar as chaves excluídas.

:::cdc

CDC significa captura de mudanças. A posição 41 remove 1002. Se você eliminar o DELETE antes do ranking, a linha antiga vence. Na implantação, coordene o ponto do snapshot com o log e monitore a retenção até terminar a cópia.
