## Da planilha para o arquivo

Um **CSV** guarda uma tabela em texto. Neste arquivo, a vírgula separa os campos. A primeira linha, o cabeçalho, traz os nomes das colunas. Em `A,N,8`, A é o lote, N é o ponto e 8 é a quantidade.

:::file

:::check

## Leia uma linha por vez

Nesta aula, você pode corrigir uma linha do arquivo no próprio editor. Isso funciona porque `io.StringIO` permite que o leitor de CSV leia o texto como se fosse um arquivo aberto. O comando `import` traz essas ferramentas que já vêm com o Python.

Três aspas de cada lado delimitam um texto de várias linhas. `csv.DictReader` lê o cabeçalho e entrega um dicionário por registro. O laço lê esses registros em sequência.

:::read

## Um número que chegou como texto

O leitor de CSV entrega "8" como texto. Tente somar esse texto ao número 0. O aviso `TypeError` indica que essa operação mistura tipos incompatíveis. O que você usou na aula 01.03 para converter uma quantidade?

:::csv-total

:::solve-csv-total

## Uma vírgula dentro de um campo

Um fornecedor escreveu `"A,1",N,8`. As aspas agrupam o código A,1 em um só campo. Experimente trocar a primeira linha de dados no editor de leitura.

:::predict
