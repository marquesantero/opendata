## Projeto final · A biblioteca fecha às seis

São 17h50 e a biblioteca fecha em dez minutos. Todos os exemplares começaram o dia na estante. Ao conferir o movimento, você encontra duas retiradas seguidas do mesmo exemplar. O que o próximo turno precisa saber?

Mantenha o primeiro empréstimo, registre a recusa do segundo pedido e continue lendo as movimentações até o fim do arquivo.

Use o painel da próxima etapa para percorrer o arquivo. Antes de avançar, anote quais exemplares estão fora e em que posições houve recusas. Mude o limite de renovações e procure a primeira diferença.

:::predict

## Processe o turno inteiro

Comece no editor vazio com `def processar(movimentos, permite):`. A origem entrega pares de código e ação, já sem espaços nas pontas, uma única vez. Comece com um dicionário de empréstimos ativos e uma lista de posições recusadas. Devolva os dois nessa ordem, em uma tupla.

Numere os registros a partir de 1. Recuse código vazio, ação desconhecida e operação impossível. OUT inclui um código disponível com contador 0. IN remove um código ativo. EXT só incrementa um contador ativo se `permite(contador)` aprovar. Uma recusa nunca altera o saldo. Você pode reaproveitar a função da aula 12.02.

O teste repete o turno com uma origem nova. A régua ilustra a regra esperada. A mudança de limite nela serve para ensaiar alternativas. O editor continua usando o limite de cada cenário.

:::loans

## Passe o projeto para outra pessoa

Crie uma pasta vazia. Baixe os arquivos de partida e escreva os módulos conforme o README. Para aproveitar o código do editor, baixe também seu projeto e compare os arquivos. O ZIP com sua solução inclui a função que você escreveu e a estrutura de apoio.

Entregue um exemplo de entrada, o relatório, instruções e testes. Peça a outra pessoa que execute em uma segunda pasta, permita duas renovações e repita os testes sem tocar no leitor. Registre o que precisou explicar. A aprovação no navegador cobre a função de processamento. A entrega no terminal exige essa conferência em separado.

:::review
