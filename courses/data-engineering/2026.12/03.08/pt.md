## Como uma loja consultaria só o pedido 1001?

Durante uma ligação, o atendente consulta uma compra por vez. Monte um documento JSON para o pedido 1001 com o código, a loja e o valor. Agora consulte o pedido 1002. Qual campo você usou para conferir se os dois vieram da mesma loja?

:::json

Em um banco de documentos, o pedido poderia ser a chave de acesso. Aqui o SQL apenas monta o JSON. Para obter vendas mensais, consultas individuais por chave podem exigir muitas leituras. O padrão de acesso orienta o desenho.

## Quanto foi vendido em cada mês?

Leia orders.csv diretamente. Fixe o tipo da loja para preservar 007. Agrupe pelo mês da compra e exclua cancelados. Compare janeiro e fevereiro.

:::month

Um CSV registra campos como texto. O leitor precisa interpretar delimitadores e tipos. `strftime` transforma a data em ano e mês. O ano impede misturar janeiros de anos diferentes.

## Os dois arquivos contam a mesma história?

O arquivo Parquet guarda os mesmos oito pedidos por coluna, com tipos definidos. Rode a mesma consulta nos dois formatos. Compare o resultado antes de olhar o tamanho dos arquivos.

:::files

O Parquet pode ler só as colunas necessárias. Com oito linhas, os metadados podem ocupar mais espaço que os dados. Os tamanhos mostrados são os arquivos completos. Eles não medem bytes varridos pela consulta.

## Como encontrar fevereiro sem abrir janeiro?

Crie uma sugestão de endereço por mês. Imagine que cada endereço é o começo do nome de vários objetos. Como você pediria só os de fevereiro?

:::partitions

Um prefixo como `orders/year=2026/month=02/` ajuda a selecionar objetos antes da leitura. A consulta só desenha os nomes. Não há serviço de nuvem conectado. Uma pasta por pedido criaria muitos arquivos pequenos.

:::prefix-note
