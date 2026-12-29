## O zero que identifica a estação

O mapa distingue 007 de 7. Uma planilha transformou os dois códigos no mesmo número. Você recebeu também o CSV original. Abra-o como texto antes de tentar recuperar o cadastro.

O cabeçalho precisa ser exatamente id,bikes. Cada registro tem dois campos. O código é texto não vazio e bikes aceita só dígitos ASCII. O número da linha inclui o cabeçalho. Nesta amostra cada registro ocupa uma linha.

:::predict

## Localize a linha que falhou

Use csv.reader. Imprima FILE para cabeçalho ausente ou diferente. Caso contrário imprima duas listas na mesma linha, códigos válidos e números de linhas inválidas. O esqueleto já preserva campos entre aspas.

**Para inspecionar o CSV**

Em uma cópia, use `print(list(rows))` logo após criar o leitor. O resultado mostra as colunas já separadas. Recrie o leitor para a próxima tentativa, pois a conversão em lista o consumiu.

:::bike-csv

## Teste uma coluna a mais

Acrescente uma linha curta e uma com coluna extra. Explique por que a soma das duas listas mede o volume recebido só quando o cabeçalho passa.

:::review
