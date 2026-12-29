## Uma linha interrompe o lote?

O arquivo de leituras contém um documento JSON por linha. Um aparelho desligou durante a escrita. A equipe quer preservar os registros seguintes e saber qual linha pedir de volta.

Se todas as leituras estivessem em uma única lista JSON, bastaria perder um colchete para comprometer a lista inteira. A origem A usa **JSON Lines**. Cada linha contém um documento independente. Como aproveitar essa divisão para pedir ao aparelho apenas o trecho que falta?

Leia uma linha por vez. Onde o leitor de JSON vai parar? Qual linha dá para ler, mas deixa você sem a quantidade de bicicletas?

:::records

:::predict

## Separe os erros de leitura e de conteúdo

Imprima a quantidade de registros aceitos e a lista de falhas na ordem de chegada. Numere as linhas a partir de 1. Se a linha 2 da origem A tiver um JSON incompleto, por exemplo, registre `A:2:JSON`.

Use `FIELD` quando o JSON for válido, mas o resultado não for um objeto ou faltar a chave `bikes`. Com a chave presente, aceite apenas inteiros a partir de zero. Use `TYPE` nos demais casos, inclusive para booleanos e nulos.

**Por que o erro aparece no meio?**

Experimente `json.loads('{}')` e `json.loads('{')` separadamente. O primeiro produz um dicionário vazio. No segundo o analisador nem chega a construir um objeto. Essas falhas precisam de encaminhamentos diferentes.

:::bike-json

## A linha 2 veio de qual arquivo?

Conte as falhas por motivo com `Counter`. Confira se a soma de registros aceitos e rejeitados bate com o total de linhas. Repita com a origem B. Qual identificador precisa acompanhar a linha 2?

:::review
