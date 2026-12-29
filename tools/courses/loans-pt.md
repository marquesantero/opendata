# Fechamento da biblioteca · Projeto P12

Use Python 3.10 ou superior. O projeto usa apenas a biblioteca padrão. Não precisa instalar pacotes. Crie uma pasta nova, extraia o ZIP e abra o terminal na pasta que contém este guia. Antes de executar código recebido de outra pessoa, leia os arquivos.

Comece pelo arquivo `events.csv`. A primeira linha de dados é a posição 1. Siga o exemplar B. Quando aparece a primeira devolução, há algum empréstimo de B em aberto? Marque sua decisão e continue até a última linha.

## Comece em uma pasta vazia

Os arquivos de partida incluem os dados, os testes e este guia. Escreva os quatro módulos abaixo. Se baixou seu projeto pelo editor, os quatro já estão na pasta. Confira se rules.py contém sua função e tudo de que ela depende.

1. Em reader.py escreva ler(arquivo). Receba um arquivo aberto. Use csv.DictReader e produza com yield pares de texto (code, action), sem espaços nas pontas. Preserve zeros, duplicatas e campos vazios. O CSV de teste usa UTF-8 e sempre possui as duas colunas.
2. Em policy.py defina LIMITE = 1. A função permite(n) devolve True se n for menor que LIMITE.
3. Em rules.py defina processar(movimentos, permite). Percorra os pares uma vez. Cada chamada começa sem empréstimos. Devolva uma tupla com o dicionário de ativos e a lista das posições recusadas, a partir de 1. Não leia arquivos nesse módulo.
4. Em main.py abra events.csv ao lado do script, com encoding="utf-8" e newline="". Ainda dentro do with, passe o gerador e a função de permissão para processar. Em seguida grave report.json na mesma pasta em UTF-8 com as chaves active e rejected. Proteja a chamada principal com o teste de __name__.

OUT inclui um exemplar disponível com zero renovações. IN devolve um exemplar ativo. EXT renova um ativo se a política permitir. Recuse ações desconhecidas, códigos vazios e operações impossíveis sem alterar o saldo. Uma nova retirada após devolução começa em zero.

## Execute e confira

Linux e macOS

```sh
python3 -m unittest -v
python3 main.py
```

Windows com o inicializador Python

```powershell
py -3 -m unittest -v
py -3 main.py
```

Se faltar um módulo, confira o nome do arquivo e a pasta aberta. O arquivo de testes pode ser lido antes de implementar. Rode os quatro testes, abra report.json e compare o conteúdo, ignorando a ordem das chaves.

```json
{"active": {"A": 1, "B": 0}, "rejected": [2, 4, 6]}
```

## Passe para outra pessoa

Inclua um teste seu com dois exemplares ativos. Em outra pasta vazia, peça a alguém que execute o projeto. Mude apenas LIMITE para 2 em policy.py e rode os dois comandos de novo. A deve terminar com 2 e as recusas passam a ser [2, 6]. Cada execução substitui report.json. Guarde as duas saídas antes de voltar a LIMITE = 1.

Registre a versão de Python, os comandos, a primeira dúvida e a correção feita no guia. Inclua os módulos, testes, dados e resultados. Não inclua ambientes virtuais, caminhos pessoais nem dados reais. Consulte LICENSE para as condições de uso.
