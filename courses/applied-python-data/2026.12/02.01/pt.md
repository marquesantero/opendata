## O zero que identifica a estação

O mapa tem duas estações, `007` e `7`. Na planilha, as duas aparecem como `7`. Antes de tentar adivinhar onde recolocar os zeros, abra o CSV original como texto. Ainda dá para distinguir as estações ali?

O cabeçalho precisa ser exatamente id,bikes. Cada registro tem dois campos. O código é texto não vazio e bikes aceita só dígitos ASCII. O número da linha inclui o cabeçalho. Nesta amostra cada registro ocupa uma linha.

:::predict

## Localize a linha que falhou

Leia o arquivo com `csv.reader`. Se o cabeçalho faltar ou vier diferente de `id,bikes`, imprima apenas `FILE`. Se estiver correto, imprima duas listas na mesma linha. A primeira contém os códigos válidos e a segunda, os números das linhas rejeitadas. O leitor já trata os campos entre aspas.

**Para inspecionar o CSV**

Em uma cópia, use `print(list(rows))` logo após criar o leitor. O resultado mostra as colunas já separadas. Recrie o leitor para a próxima tentativa, pois a conversão em lista o consumiu.

:::bike-csv

## Teste uma coluna a mais

Acrescente uma linha com um campo a menos e outra com um campo a mais. Some a quantidade de códigos aceitos à quantidade de linhas rejeitadas. O total bate com o número de linhas de dados, sem contar o cabeçalho? O que você consegue conferir se o programa imprimir apenas `FILE`?

:::review
