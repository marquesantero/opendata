## Antes de prometer as caixas

São 16h e a equipe precisa avisar os dois pontos de coleta sobre a entrega de hoje. N pediu **12 caixas** e S pediu **10**. Os dois aceitam receber uma parte agora e o restante depois.

Você tem nove mensagens de entrega. O que já pode confirmar para cada ponto?

O arquivo já contém apenas entregas de hoje e todos os lotes têm código. Aceite somente N e S, com quantidades inteiras a partir de zero. Para cada lote, conte só a primeira linha válida na ordem de chegada. As mensagens repetidas deste arquivo têm os mesmos dados.

:::inbox

Filtre por `L3`. Há um recibo incompleto e uma correção. Limpe o filtro e ordene por `id` para recuperar a ordem de chegada. Anote os números das linhas com problema.

:::check

## Um destino para cada linha

Cada linha termina em um de três grupos. `bad` conta inválidas, `repeats` conta reenvios válidos e `accepted` conta lotes aceitos. A expressão `hub not in ["N", "S"]` identifica outro ponto. Com `or`, basta uma das condições ser verdadeira para separar a linha.

O programa está contando o lote L1 duas vezes. Encontre o lugar certo para pular a segunda soma. Em Python, um comentário começa com `#`. Ele não é executado.

:::audit

:::solve-audit

## Produza o arquivo de saída

Este quadro já separa as linhas. Agora a conta por ponto está incompleta. Substitua `0` na linha com `# ?` por uma expressão que some a quantidade atual ao saldo do ponto. O relatório já tem uma linha para cada ponto, mesmo que um deles não receba nada.

:::export

:::solve-export

Copie a saída a partir de `hub,boxes` para um arquivo de texto chamado `totals.csv`. Guarde também o código em `report.py` para poder reproduzir o fechamento. Use apenas as três linhas do CSV no arquivo de dados.

## Uma promessa por ponto

Um ponto só pode usar suas próprias caixas. A função `shortage` recebe uma lista em ordem N, S e deve devolver a quantidade total que ainda falta. Os nomes `north` e `south` guardam os saldos do norte e do sul. Use `missing` para acumular as caixas que faltam. Troque a linha com `# ?` pelas suas instruções. Use um `if` para cada ponto. Lembre que `a < b` significa que a é menor que b.

:::shortage

:::solve-shortage

## Passe o turno para outra pessoa

Antes de abrir o exemplo, escreva um recado de três frases. Informe o saldo de cada ponto, explique como tratou as nove mensagens e diga o que precisa acontecer antes de confirmar o restante.

:::predict

:::why

:::tip

Para continuar, abra **Cursos → Engenharia de Dados**. Na área 02, você vai usar Python com arquivos, testes e Git. Se esses termos forem novos, siga as aulas na ordem da grade.
