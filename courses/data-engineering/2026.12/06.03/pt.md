## O que precisa se encontrar para fazer o JOIN?

O arquivo foi repartido alternando linhas entre A e B antes de retirar cancelados. Queremos juntar as compras ao cadastro de lojas. Escolha uma loja e veja quais pedidos válidos estão longe do destino da chave.

:::step-1

Siga um pedido até o worker que cuida da loja dele. Se já estiver lá, ele não gera tráfego entre workers. Se precisar mudar de lugar, entra na contagem. Essa redistribuição dos dados por chave é o shuffle.

## Mover as compras ou copiar o cadastro?

Partimos de um cadastro central com duas lojas. No shuffle, cada registro do cadastro vai a um destino. No broadcast, o cadastro inteiro segue para cada worker e as compras ficam onde estão. Mude o tamanho do cadastro.

:::step-2

Cinco pedidos cruzam a rede no shuffle. Para duas lojas, isso dá 320 + 64 bytes. Broadcast usa 2 × 64 bytes. São estimativas sem compressão, protocolos ou tentativas extras. As lojas acrescentadas não têm pedidos neste lote.

## O arquivo cabe. E a tabela em memória?

A equipe reservou 32 KiB por worker para o cadastro. No modelo, cada linha ocupa 128 bytes após a expansão. Compare 256 e 257 lojas. Quanto espaço falta para uma cópia completa?

:::step-3

A 257ª linha excede o limite por 128 bytes. Reavalie a estratégia antes de forçar broadcast. O shuffle ainda exige memória para cada partição. Aqui supomos divisão uniforme e mostramos o espaço de ambos os planos.

## O plano novo preservou as vendas?

Calcule quantidade e receita por loja usando o cadastro no SQL. Depois duplique a linha de 007 no bloco VALUES. A soma continua fechando? Restaure a consulta e confirme os totais.

:::step-4

O plano físico decide como executar. O contrato define o resultado certo. O DuckDB aqui roda no navegador, sem o tráfego da simulação. Uma chave repetida prejudica as duas estratégias.
