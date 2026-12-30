## O que uma linha representa?

Siga uma compra que tenha mais de um item ou lançamento. Selecione cada fato no desenho e veja o que identifica uma linha em cada tabela. Ao rodar a consulta, em que casos o número de linhas deve coincidir com o de chaves distintas?

:::grain

O **grão** diz o que uma linha representa. A tabela fato registra algo que aconteceu. Uma dimensão descreve o contexto, como loja ou dia. As dimensões podem servir a vários fatos com datas de papéis diferentes.

## Como R$ 120 viraram R$ 480?

O pedido 1001 tem dois itens e dois lançamentos. Confira os pares e depois some os valores. Quantas vezes o total da compra apareceu?

:::pairs

Cada combinação repete R$ 120. O caixa líquido também dobra para R$ 200. A chave do pedido sozinha não identifica uma linha em nenhum dos dois lados do cruzamento.

## Como colocar os três valores lado a lado?

Leia as duas consultas dentro de WITH. Cada uma resume um fato por pedido. Desça até o SELECT final e compare a venda, os itens e o caixa do 1001.

:::facts

O livro de R$ 70 e o estojo de R$ 50 explicam a venda. O estorno explica os R$ 20 a menos em caixa. Para abrir por produto, volte aos itens. O pagamento não informa qual deles teve o estorno.

## A loja nova ainda não chegou ao cadastro

Incluímos uma venda de R$ 35 da loja 009. Um INNER JOIN a elimina. Troque JOIN por LEFT JOIN e mantenha a venda com a chave provisória ?. Como você a identificaria para corrigir depois?

:::unknown

A chave ? aponta para o membro desconhecido. Guarde 009 e 1011 para reprocessar depois do cadastro e monitore o total pendente. Se o contrato exigir loja reconhecida, separe a linha e informe o valor retido.
