## Quem pode fazer o quê?

O job de ingestão precisa acrescentar pedidos à entrada. Uma analista consulta o indicador. A gestora aprova os acessos. Selecione cada identidade e teste o que acontece se uma delas tentar executar a tarefa de outra.

:::step-1

A pessoa entrou na conta. Isso confirma a identidade dela, a autenticação. Para saber se pode abrir aquele arquivo, a equipe verifica a autorização para essa ação e esse recurso. Na matriz do exercício, sem uma permissão explícita o acesso é negado.

## Uma loja pode ver a fila da outra?

A equipe Centro precisa investigar pedidos em aberto. Compare a fila da rede com a visão autorizada para Centro. Selecione um pedido de Praia e teste a leitura. Depois tente incluir o contato.

:::step-2

A visão de Centro traz o pedido 1008. O pedido 1007 pertence a Praia. Aplique a política na camada que fornece os dados e limite o acesso à tabela de origem. Esconder um botão não protege a tabela.

## Até que hora vale a autorização?

Uma analista vai ajudar Centro entre 9h e 11h UTC. Solicite a leitura da fila, peça aprovação e teste horários diferentes. Depois simule o desligamento às 10h. Confira se a permissão temporária ainda funciona.

:::step-3

Aprovação e prazo só valem para uma identidade ativa. No desligamento, revise também grupos herdados, sessões e acessos externos. A simulação verifica o novo pedido de leitura.

## Por que o teste das 11h falhou?

A função Python decide se uma leitura temporária pode acontecer. Corrija o instante de encerramento sem alterar as verificações de aprovação e de identidade ativa.

:::step-4

Teste sempre os dois limites, a identidade desativada e a autorização ausente. Uma função didática ajuda a revisar a regra antes de implementá-la na plataforma.
