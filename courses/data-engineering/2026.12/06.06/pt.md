## Quando posso fechar a janela das 10h00?

A Farol adotou uma regra para este laboratório. Subtraia cinco minutos do maior horário de evento já visto. Esse limite é o watermark. Avance até o DELETE. O limite já alcançou o fim da primeira janela?

:::step-1

O DELETE chegou às 10h17, mas o horário de evento mais recente era 10h16. Ao descontar cinco minutos desse horário, o watermark chega a 10h11. Como o fim da janela era 10h10, podemos fechá-la com três mensagens. Ao trocar de motor ou operador, confira qual regra ele usa para fechar janelas.

## O que fazer com uma janela já publicada?

Parta do fechamento e leia as posições 6, 7 e 8. Separe os eventos que exigem correção. Por que o E02 da posição 7 pode entrar normalmente mesmo tendo um horário menor que o máximo?

:::step-2

As posições 6 e 8 pertencem à janela encerrada. A posição 7 cai na segunda, ainda aberta. Mantemos o valor publicado e as correções separadas para explicar a revisão. Uma mensagem atrasada não desaparece.

## O processo caiu depois da quinta linha

O exemplo Python salva posição, máximo observado, contagens e atrasos. Ele retoma uma posição cedo demais. Corrija o início do range e compare uma execução inteira com a recuperação após cada linha.

:::step-3

O checkpoint precisa combinar posição e estado da mesma execução. Aqui o arquivo intermediário existe dentro do Python. Em um serviço real, guarde também versões da fonte e da regra e coordene o checkpoint com a publicação.

## E se não chegar mais nada?

Leia até o fim com 15 minutos de tolerância. Veja o que ainda está aberto. Use o fechamento manual e compare com o cenário de cinco minutos. Qual janela só fechou porque o teste acabou?

:::step-4

Um watermark baseado só nos eventos pode ficar parado quando a origem silencia. O botão encerra uma entrada finita. Em streaming contínuo, combine atualizações provisórias com uma política explícita para inatividade e correções.
