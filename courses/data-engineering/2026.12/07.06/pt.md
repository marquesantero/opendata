## Por que uma venda excluída voltou?

Uma nova versão remove a chave quando chega DELETE. Rode os testes e observe a linha 6. Compare com a versão que preserva o marcador de exclusão, chamado tombstone.

:::step-1

Na linha 6, os R$ 120 de E01 voltam a entrar e levam o saldo de R$ 140 a R$ 260. Sem a versão do DELETE, o programa perdeu a informação que permitiria recusar o reenvio. Inclua na integração contínua (CI) um teste que execute a exclusão e a chegada do evento antigo nessa ordem.

## Como reproduzir a falha em um teste?

O teste lê os dados reais do exercício. Interrompa na linha 5 e repita o arquivo inteiro duas vezes. Edite a lista de limites para representar as três passagens.

:::step-2

Um teste unitário pode verificar só o DELETE. A integração cobre também arquivo, replay, rejeição do evento antigo e quarentena sem duplicação.

## Quem pode liberar o novo código?

Tente promover a versão com defeito. Depois selecione a corrigida, rode a CI e aprove a entrega. Troque o código mais uma vez. A aprovação antiga continua valendo?

:::step-3

Nesta rotina de entrega contínua, a publicação em produção precisa de autorização humana. Registre o artefato, os testes e a decisão. A política real depende da equipe.

## O código voltou. E o saldo?

Em outro incidente, a versão com defeito chegou a produção antes de existir esse teste. Volte o código e consulte o painel. Agora restaure a edição dos dados. Compare as duas ações.

:::step-4

Suspenda novas execuções, recupere código e dados, reconcilie o saldo e avise os consumidores afetados antes de retomar a agenda.
