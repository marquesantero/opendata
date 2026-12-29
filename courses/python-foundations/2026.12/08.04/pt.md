## O último lote ficou no balcão

A impressora aceita três bilhetes por vez. Uma venda menor no fim do dia também precisa de recibo. Espere o lote encher durante a leitura e entregue a sobra ao chegar ao fim.

Antes de programar, distribua `[1, 2, 3, 4, 5]` em bandejas de até dois itens. Em que momento você entregaria a bandeja que ficou com um item só?

:::predict

## Separe a próxima bandeja

Acrescente cada item ao lote atual. Quando `len(lote) == tamanho`, entregue a lista com yield. Ao retomar, use uma lista nova. Depois do laço, só entregue o lote se ele tiver itens.

O tamanho fornecido é sempre positivo. Com um consumidor que libera cada lote, o produtor guarda no máximo um lote de cada vez. O teste retém todos para inspecioná-los.

:::batches

## Por que a primeira bandeja ficou vazia?

Substitua a criação da lista nova por `lote.clear()` depois de yield. Execute o caso com dois lotes completos. Lembra da aula sobre duas referências à mesma lista?

:::review
