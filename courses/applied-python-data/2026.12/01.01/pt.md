## A estação ficou vazia?

Às 08h15, Lia chega à estação 007 e encontra o bicicletário vazio. Às 08h30, um colega pergunta se ainda vale a pena ir até lá. Você abre o painel e vê um ponto de interrogação. O que responderia?

A estação envia uma **leitura** a cada 15 minutos. Cada uma mostra quantas bicicletas havia naquele instante. Compare as duas linhas do meio.

Na tabela, `NULL` indica que faltou uma leitura. Na lista que você vai usar em Python, esse mesmo valor aparece como `None`.

:::shift

:::predict

## Compare 08h15 e 08h30

No painel, selecione os dois horários. Em qual deles você poderia avisar ao seu colega que a estação estava vazia?

**Acompanhe os dois contadores**

O editor já recebe a lista `stock` de cada caso. Clique em **Executar**. No primeiro caso, a saída `3 1` indica três leituras recebidas e uma delas com zero bicicletas. Avance pelo código e veja o que acontece com `seen` e `empty` quando o laço chega a `None`.

**Experimente um atalho**

Troque apenas `if count == 0:` por `if not count:`. Antes de executar de novo, preveja o que vai acontecer no caso **Sem sinal**. O Python considera tanto zero quanto `None` falsos nessa condição. Que aviso equivocado isso poderia gerar? Restaure a comparação e confira os três casos.

:::bike-stock

## O que você diria à equipe?

Anote uma linha do relatório diário com estação, data, horários previstos, leituras recebidas e leituras com zero bicicletas. O botão de download permite guardar o código e os dados do caso selecionado. Para as atividades fora do navegador, baixe o kit na página do curso e siga o README.

Um colega quer publicar “A estação ficou meia hora sem bicicletas”. Em quais horários você consegue confirmar que ela estava vazia? Escreva um aviso para Lia que deixe claro o que ainda falta saber sobre o intervalo.

:::counts

:::review
