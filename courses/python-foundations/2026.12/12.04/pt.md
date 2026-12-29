## Diagnóstico de saída · A primeira remessa

Agora você está em uma cooperativa. Cada linha de um arquivo de texto informa o tamanho de uma caixa. Um lote pode ter linhas vazias, números negativos e erros de digitação. A equipe quer consultar uma amostra e retomar o arquivo depois.

Escolha uma sequência curta que você consiga acompanhar no papel. Se houver um erro de digitação no meio, como provar que o programa leu a próxima linha? E qual linha deveria continuar disponível quando alguém retomasse o arquivo? Transforme essas duas perguntas em testes antes de abrir o editor.

:::predict

## Resolva sem copiar o projeto

Escreva `def converter(texto):`. Para uma string aceita por int, devolva o inteiro se ele for positivo. Nos demais casos de texto, devolva None. O teste também chama essa função sozinha.

Escreva `def auditar(arquivo):`. Receba um arquivo já aberto e produza com yield um par (posição, resultado) por linha, inclusive as inválidas. A primeira posição é 1. Reutilize converter e deixe o arquivo aberto.

O painel pede até o limite de linhas e, depois, lê por conta própria a próxima linha. A última saída exibe essa linha sem a quebra final, ou None se o arquivo acabou. Use as pistas só se precisar.

:::handoff

## Você seguiria para Python para dados?

Explique o resultado para uma entrada com 2, x e 5, consultando duas linhas. O que mudaria se caixas de tamanho zero passassem a ser válidas?

Para seguir, procure três evidências. Você consegue escrever e testar a conversão isolada, preservar a próxima linha e explicar a diferença entre uma rejeição e o fim do arquivo? Guarde seu programa e anote em que parte precisou de ajuda.

:::review
