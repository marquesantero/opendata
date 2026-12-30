## Como a Farol chega até o arquivo?

Às 6h, uma tarefa agendada da Farol, o job de custos, busca runs.csv para montar o relatório. O job roda em uma rede privada. Monte o caminho na ordem em que a equipe consegue observar cada etapa.

:::step-1

Siga o pedido de leitura de runs.csv. Ele sai do compute, onde o código roda, passa pelo endpoint privado, o ponto de acesso ao serviço, e chega ao armazenamento que guarda o arquivo. Aqui os dois recursos ficam na mesma região, uma área geográfica da nuvem.

## O job esperou até desistir. Faltou permissão?

Compare os três plantões. Veja até onde a leitura chegou e escolha a próxima evidência a pedir. Os registros são simulados e cobrem uma única tentativa por vez.

:::step-2

Uma recusa registrada pelo serviço mostra que aquela requisição chegou lá. Já uma falha na resolução do nome pode ocorrer antes de qualquer avaliação de acesso ao objeto.

## O que precisa mudar para o job voltar?

A equipe moveu o job para outra rede. Há dois problemas. Corrija um por vez, repita a leitura e mantenha o serviço limitado a runs.csv. Confira também a tentativa de ler contatos.

:::step-3

O teste de regressão inclui uma leitura que deve falhar. Sem esse teste, um acesso amplo demais também deixaria o relatório verde.

## Quantos GB precisam ir de uma região para outra?

Uma filial em outra região precisa receber um resumo de 2 GB todo dia. O lote bruto tem 80 GB. Compare mover tudo para calcular na filial com calcular na origem e mover o resultado. Use 30 dias e a tarifa fictícia da tela.

:::step-4

A comparação cobre só os custos que mudam. Antes de escolher uma região, confirme também onde os dados podem ficar, a latência e a capacidade disponível.
