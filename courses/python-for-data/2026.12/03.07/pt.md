## Um arquivo para a próxima equipe

A equipe espera uma linha por ponto, com as colunas `hub,boxes`. Ela compara o arquivo com o do dia anterior. Ter sempre a mesma ordem facilita essa conferência.

:::predict

## Escreva cabeçalho e dados

Já usamos `io.StringIO` para ler texto. Sem argumento ele começa vazio. `csv.writer` prepara a escrita e `writerow` grava uma linha. Para ver o arquivo, leia o texto com `getvalue()`.

Um laço sobre o dicionário percorre suas chaves. Com `sorted(totals)`, as chaves vêm em ordem alfabética.

:::write

:::solve-write

## Uma conferência que se repete

Com `assert`, você registra uma expectativa no programa. Se ela for falsa, o teste falha com `AssertionError`. O manifesto confirma 18 caixas. Corrija o saldo de S com base nos recibos da aula 03.01 e mantenha o teste.

:::test

:::tip

## O teste que ainda falta

Um relatório trocou os saldos, deixando 6 em N e 12 em S. A soma ainda é 18.

:::swap
