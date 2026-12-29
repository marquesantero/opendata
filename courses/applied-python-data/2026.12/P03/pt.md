## O coletor parou na segunda página

O turno fechou com duas páginas confirmadas. Ao reiniciar, o servidor pode reenviar a última viagem. Seu relatório precisa indicar o que já foi salvo e qual página falta.

Imagine que você entrega a coleta ao turno seguinte. Para a equipe saber de onde retomar, `cursor` indica a próxima página, contando a partir de zero. Para reconhecer uma viagem reenviada, `saved` guarda os IDs já confirmados.

Cada página da API local traz uma lista de IDs de viagens que não mudam. O limite de páginas que você pode processar nesta execução está em `budget`.

:::predict

## Simule uma queda entre a leitura e a confirmação

Imprima o próximo cursor e a lista ordenada dos IDs únicos após processar até budget páginas. Pare no fim da lista. No kit, rode collect.py e reproduza a interrupção com o arquivo de estado.

**Experimente uma interrupção**

No painel, leia a página e simule a queda antes de confirmar. Veja qual cursor sobra. Leia novamente, confirme e compare os IDs. Faça sua previsão antes de usar o editor.

:::bike-pages

## Compare a retomada com a execução completa

Compare a execução completa com duas execuções separadas. Faça o coletor reler a última página. Anote cursores, IDs e total. Em que ponto seria perigoso encerrar o processo?

:::review
