## O coletor parou na segunda página

O turno fechou com duas páginas confirmadas. Ao reiniciar, o servidor pode reenviar a última viagem. Seu relatório precisa indicar o que já foi salvo e qual página falta.

Cada página da API local é uma lista de IDs de viagens imutáveis. cursor é o índice da próxima página, a partir de zero. saved contém IDs já confirmados. budget limita quantas páginas processar nesta execução.

:::predict

## Simule uma queda entre a leitura e a confirmação

Imprima o próximo cursor e a lista ordenada dos IDs únicos após processar até budget páginas. Pare no fim da lista. No kit, rode collect.py e reproduza a interrupção com o arquivo de estado.

**Experimente uma interrupção**

No painel, leia a página e simule a queda antes de confirmar. Veja qual cursor sobra. Leia novamente, confirme e compare os IDs. Faça sua previsão antes de usar o editor.

:::bike-pages

## Compare a retomada com a execução completa

Compare a execução completa com duas execuções separadas. Faça o coletor reler a última página. Anote cursores, IDs e total. Em que ponto seria perigoso encerrar o processo?

:::review
