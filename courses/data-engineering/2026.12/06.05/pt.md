## O painel conta mensagens ou saldos?

A operação quer saber quantas mensagens chegam à plataforma, inclusive reenvios e exclusões. Vamos simular streaming com o arquivo da área 05. A cada nova mensagem, atualize o painel sem esperar pelo restante. O que acontece com a contagem quando chega o DELETE?

:::step-1

Lembra do reenvio de E01 na ingestão? O saldo não aumentou, mas o sistema precisou receber a mensagem outra vez. Aqui medimos esse trabalho contando cada posição do arquivo uma vez. Ao retomar a execução, ler de novo a mesma posição não aumenta a contagem.

## Como agrupar as oito mensagens de uma vez?

Agora processe em batch. O lote inteiro já está disponível antes da primeira conta. Cada janela dura dez minutos. O resultado deve ter o minuto inicial e a quantidade por horário do evento, em ordem. Veja onde cairia uma linha das 10h10 em ponto.

:::step-2

Os minutos 0 e 10 representam 10h00 e 10h10. Dividir o minuto por dez funciona para esta amostra de uma hora. Em produção, preserve data, hora e fuso na chave da janela.

## Onde foi parar o E03?

Troque o relógio no painel. Depois altere o SQL para usar arrival. Compare as três janelas de chegada com as duas de evento. O ID do E03 mudou?

:::step-3

As duas leituras somam oito. O horário do evento descreve quando a atividade ocorreu. A chegada mostra quando a plataforma recebeu trabalho. Para dimensionar a entrada, a segunda pode ser mais útil.

## Vale publicar a cada mensagem?

Compare a atualização a cada linha com microbatches de até três mensagens. Uma publicação acontece ao completar cada grupo e o último grupo é liberado no fim do arquivo. Observe a espera da linha mais antiga.

:::step-4

Um gatilho apenas por quantidade pode deixar dados parados numa tarde tranquila. Se há um prazo, combine quantidade com tempo máximo. O fim deste arquivo é conhecido. Um fluxo contínuo pode não terminar.
