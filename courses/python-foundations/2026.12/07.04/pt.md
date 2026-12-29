## Uma vírgula no sobrenome

O balcão exportou as colunas id, name e n. A última informa o tamanho do grupo. O código 007 é um identificador. Transformá-lo em 7 pode impedir que a reserva seja encontrada.

O arquivo CSV usa uma vírgula como separador. Dentro de um campo entre aspas, uma vírgula ou até uma quebra de linha faz parte do conteúdo.

:::predict

## Deixe o leitor interpretar as aspas

O módulo csv vem com Python. Use `import csv`. Abra o arquivo em modo texto com `encoding="utf-8", newline=""`. Assim o próprio leitor CSV trata as quebras.

Em `for r in csv.DictReader(arquivo):`, cada registro vira um dicionário. A primeira linha fornece as chaves. Acesse `r["name"]` e converta apenas `r["n"]` com int. Aqui os campos estão completos e n sempre traz um inteiro.

:::csvrows

## Quantas linhas você publicaria?

Abra o caso com quebra dentro do nome. Conte as linhas físicas e depois os registros de dados. Qual medida vale para comparar com a planilha de reservas?

:::review
