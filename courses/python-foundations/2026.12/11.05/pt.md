## O que o plantão precisa saber?

A integração usa três códigos. OUT registra uma retirada, IN uma devolução e EXT uma renovação. Neste exercício, basta conferir a ação. A próxima etapa vai decidir se a operação faz sentido para aquele exemplar.

A equipe precisa descobrir que uma linha ficou de fora, mesmo que o lote chegue ao fim. Com o módulo `logging`, você escolhe a gravidade do recado. Aqui o nível `WARNING` sinaliza uma linha desconhecida e o processamento pode continuar.

:::predict

## Registre o necessário

O painel fornece um logger que escreve em memória. Use `log.warning("Linha %s", i)`. O marcador %s recebe o número. O próprio painel inclui o nível e reúne os avisos em uma lista.

Conte os registros reconhecidos e avise uma vez por código inválido. Cada par tem uma referência privada fictícia e uma ação. Não registre nenhum desses valores.

:::auditlog

## Dê um nome a cada responsabilidade

Se a equipe mudar a mensagem, que parte do código precisa mudar? Refaça o exemplo separando o reconhecimento da ação em uma função com nome claro.

:::review
