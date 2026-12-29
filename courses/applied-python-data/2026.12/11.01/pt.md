## O passado voltou na fila

A equipe corrigiu o saldo das 8h. Pouco depois, a estação reenviou a leitura original, ainda com o valor errado. Se o programa guardar sempre a última mensagem que chegou, qual saldo o próximo turno vai encontrar?

Cada linha traz chave do horário, revisão inteira e saldo. A chave já reúne estação, dia e hora. Só uma revisão maior substitui a anterior. Revisões iguais neste exercício têm valores iguais.

:::predict

## Qual revisão deve ficar?

Combine saved e incoming. Imprima uma lista de pares (chave, saldo) em ordem de chave. Guarde a revisão ao comparar, mesmo sem exibi-la.

**Dois relógios**

Na planilha de controle, separe o momento da leitura do instante de chegada. Escreva a chave da leitura em outra coluna. Processe primeiro a versão nova e depois a antiga. Inverta a ordem e compare.

:::bike-revision

## Dois saldos para a mesma revisão

Em network.py, altere o valor sem mudar a revisão. Observe a falha e explique por que escolher o maior saldo introduziria viés.

:::review
