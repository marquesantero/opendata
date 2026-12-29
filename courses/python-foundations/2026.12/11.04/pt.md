## E se o arquivo nem chegou?

A biblioteca espera um arquivo por turno com um código de exemplar em cada linha. Sem arquivo a equipe deve investigar a transmissão. Um arquivo presente sem códigos indica um turno sem movimentos.

Como testar a falta de um arquivo sem apagar o relatório de ninguém? Com `with TemporaryDirectory() as pasta:`, o teste ganha uma pasta só para essa execução. Abra os testes do painel e compare o que cada um coloca lá antes da leitura.

:::predict

## Crie uma pasta por teste

A função recebe um caminho. Se o arquivo não existir, devolva None. Se existir, devolva uma lista de códigos em ordem, sem espaços nas pontas ou linhas em branco. Trate apenas FileNotFoundError.

Com `caminho.read_text(encoding="utf-8").splitlines()` você obtém as linhas de um arquivo pequeno. Para arquivos grandes, relembre a leitura incremental de F08.

:::isolated

## Quem faz a limpeza?

Experimente usar a mesma pasta para os casos de arquivo presente e ausente. Se o primeiro teste criar o arquivo, o que o segundo vai encontrar?

:::review
