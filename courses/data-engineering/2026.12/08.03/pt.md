## Qual teste encontra cada falha?

Altere apenas a cópia. Troque E02 por E99 e observe o que acontece com o total. Depois use E01 duas vezes. Compare quantidade de linhas, soma, chaves únicas e diferenças por ID.

:::step-1

Antes de comparar valores, tente formar pares. Se uma chave aparece só de um lado, faltou cobertura. Se a mesma chave aparece duas vezes onde você esperava uma, falhou a unicidade. Em qual desses casos daria para comparar o par sem investigar primeiro?

## Quem recebeu a diferença de R$ 10?

Use o extrato bank e a cópia candidate. Devolva apenas os IDs divergentes e a diferença entre cópia e banco, nessa ordem. Ordene por event_id.

:::step-2

A diferença líquida é zero. A soma das diferenças absolutas é R$ 20. Isso mede o valor total das divergências, sem estimar uma perda financeira.

## Que erro você consegue esconder do total?

Edite a cópia, carregue um CSV sintético ou escolha uma falha pronta. Mantenha o cabeçalho e compare com payments.csv. Tente alterar só o pedido ou a data, conservando IDs e valores.

:::step-3

A bancada executa a suíte Python no navegador. Primeiro corrige-se a estrutura e a unicidade. Depois vêm cobertura e comparação de campos. Um erro estrutural pode esconder diferenças que só surgirão na próxima rodada.

## O que o INNER JOIN deixou de fora?

Em changed, E99 substituiu E02. Execute a consulta. Recupere as duas diferenças com os rótulos missing e unexpected, em ordem de ID.

:::step-4

A ausência de linhas no primeiro resultado engana. O INNER JOIN remove justamente os registros que explicam a falta de cobertura.
