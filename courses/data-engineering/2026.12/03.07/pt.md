## Um código entre cem mil

Quem está no atendimento procura um único código, 72459. A tabela `tickets` tem 100 mil registros numerados de 0 a 99999. Execute a busca. Depois use a opção de contagem para conferir quantas linhas passam pelo filtro mais amplo.

:::lookup

Chamamos um filtro de **seletivo** quando ele conserva uma parte pequena da tabela. Procurar um ID e ler 99% dos dados pedem estratégias diferentes.

## Onde o banco procurou a linha?

Leia o plano de baixo para cima. Procure SCAN e o nome da tabela. Compare a estimativa de EXPLAIN com a execução real em EXPLAIN ANALYZE.

:::scan

O otimizador usa estatísticas para escolher um plano. ANALYZE tickets atualiza estatísticas. Já EXPLAIN ANALYZE executa a instrução e coleta medidas. Use-o com cuidado em operações de escrita.

## Criar o índice mudou o plano?

Compare a mesma busca antes e depois do índice. O valor procurado é o mesmo. No plano medido, procure a linha Type e registre o tipo de leitura escolhido.

:::index

O índice é uma estrutura extra para localizar registros. Ele custa espaço e trabalho nas escritas. Um plano pode preferir varrer a tabela. A presença de CREATE INDEX não prova que a consulta o usou.

:::index-note

## Você manteria o índice?

Compare os planos para uma busca pontual e para o filtro que devolve 99 mil IDs. O índice está presente nos dois casos. Quem usa mais o relatório e com que frequência?

:::range

Uma linha no resultado de COUNT pode resumir milhares. Separe linhas devolvidas, linhas efetivamente lidas e tempo. Uma única medição neste navegador não prevê o desempenho em produção.

:::plan-note
