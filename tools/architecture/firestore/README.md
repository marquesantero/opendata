# Firestore do Open Data Academy

O projeto `opendataacademy` tem uma única base `(default)`, em modo nativo, edição Standard, região `us-central1`. A criação foi autorizada para o plano Spark com faturamento desligado. O arquivo [locked.rules](locked.rules) bloqueia leituras e gravações de todos os clientes, inclusive após login Google. Contas administrativas com IAM seguem as permissões administrativas do Google Cloud.

Em 27/12/2026, o [verificador de leitura](../verify_pilot.py) comprovou que as regras publicadas coincidiam com o arquivo desta pasta. Tanto a leitura de um documento quanto a listagem de progresso sem autenticação retornaram HTTP 403. A bateria local também usa o arquivo fechado contra usuários de teste autenticados.

## O que uma conta de teste pode fazer

A [prévia](../sql-connect/README.md) roda em rede isolada. Usa `demo-opendataacademy`, outro PostgreSQL e emuladores. As [regras dos emuladores](../firestore.rules) partem do modo fechado, exigem conta Google com e-mail verificado e são preparadas com dois identificadores temporários durante o teste. Não publique esse arquivo. O código verifica proprietário, validade, versão, geração, revisão, tamanho e formato de cada área. A leitura de coleções é proibida.

Cada resumo de progresso representa até 86 etapas. O cliente não armazena e-mail, SQL, código Python, arquivo enviado ou resposta aberta no resumo. A marcação do aluno não comprova competência para certificação. A demonstração mantém os rascunhos dos laboratórios no perfil do navegador. Use uma janela privada em aparelhos compartilhados.

## Antes de convidar alguém

1. Aprovar responsável, contato de suporte, país de armazenamento, prazo de retenção, política de cópias, exclusão e origem do piloto. O endereço de suporte não autoriza a inclusão do titular na lista de convidados.
2. Fazer a primeira validação em duas contas de ensaio autorizadas, sem dados de alunos. Não publicar identificadores de conta, tokens ou arquivos de exportação no repositório.
3. Testar em ambiente isolado as regras candidatas, com expiração de no máximo um dia. O convite no SQL Connect não substitui autorização no Firestore. Nenhuma regra pode liberar a coleção inteira.
4. Conferir os destinos de rede, o comportamento de saída da sessão e a origem escolhida. A autenticação no mesmo domínio de outros projetos não isola dados por caminho. A interface do portal público deve continuar funcionando sem carregar o cliente remoto.
5. Ensaiar restauração e exclusão, inclusive com um aparelho desconectado. Registrar a resposta esperada se o prazo do SQL Connect vencer antes da próxima turma. Decidir se o piloto será aberto só depois dessas verificações.

O [ensaio técnico de duas contas](../sql-connect/README.md#ensaio-técnico-com-duas-contas-google) precede V11. O gerador de regras usa o mesmo formato exercitado nos emuladores, com audiência do projeto real, hashes de dois UIDs e validade de 30 minutos. Não publique o modelo de teste diretamente. O login Google por si só não libera nenhum documento.

## Roteiro de sete dias para a etapa V11

A etapa ainda não começou. Reservar no máximo cinco contas de ensaio. Registrar somente o dia, o cenário, o resultado, as contagens agregadas e o motivo de eventual interrupção.

- **Dia 1.** Conferir orçamento, destinos, convites e bloqueio de quem ficou fora. Testar o cancelamento da janela de login e a retomada como visitante.
- **Dia 2.** Praticar como visitante e conferir a ausência de histórico. Salvar o perfil em uma conta e entrar em outro aparelho. Verificar apelido e avatar antes de sincronizar as aulas. Confirmar o isolamento da segunda conta.
- **Dia 3.** Alterar etapas diferentes nos dois aparelhos. Sincronizar em paralelo. Verificar se a confirmação respeita a maior etapa de cada aula e se uma repetição evita nova escrita.
- **Dia 4.** Interromper uma resposta depois da gravação e sair durante uma leitura. A matrícula precisa sobreviver à falha do progresso e vice-versa.
- **Dia 5.** Conferir vencimento e renovação do convite, perda de rede e proteção contra o uso de uma versão anterior do resumo. Confirmar o funcionamento do backup local.
- **Dia 6.** Restaurar uma cópia protegida em ambiente isolado, conferir as datas e chaves e garantir que permissões e convites não voltam por acidente. Ensaiar exclusão interrompida.
- **Dia 7.** Encerrar convites, conferir o bloqueio dos dois bancos e o faturamento, descartar dados temporários aprovados e avaliar o uso agregado. Não ampliar o acesso automaticamente.

Interromper se houver exposição entre perfis, falha de restauração, mudança de destino, faturamento ativo ou falta de evidência. O [guia de operação](../../../OPERACAO.md) descreve as faixas de consumo e o acesso local de contingência.

### Conferência local do diário V11

O [conferidor](../pilot-week.mjs) lê somente a entrada padrão. Não consulta o projeto, não abre convites e não muda modos de operação. Os cenários automáticos usam dados inventados. Um teste local bem-sucedido não equivale a um dia de V11.

1. Em uma pasta privada, fora do repositório, guarde o modelo emitido por `node tools/architecture/pilot-week.mjs --template`. Use um arquivo novo. Ele contém o cabeçalho e sete linhas de cenário.
2. Registre uma linha por dia de Fortaleza, em ordem, com a data e o vencimento confirmado do teste SQL em `AAAA-MM-DD`. Mantenha `stage` como veio no modelo. Informe de duas a cinco contas em `accounts`. São necessárias duas para comparar perfis. Nunca inclua nomes, contatos, tokens ou identificadores.
3. Marque `ok` somente após verificar cada item. `scope` confirma projeto e destinos. `spark` confirma Spark e faturamento desligado antes e depois. `renewed` confirma a autorização do dia. `isolated` confirma separação das contas. `locked` confirma o encerramento dos acessos. `scenario` confirma o resultado do roteiro daquele dia. Falha ou ausência de evidência exige interrupção.
4. Para cada recurso, preencha o **maior percentual entre uso observado e projetado**, com ponto decimal, sem o sinal de porcentagem. Divida o consumo pela franquia do mesmo período e multiplique por 100. Por exemplo, 250 leituras em uma franquia diária de 50.000 correspondem a `0.5`. Use o pior limite aplicável para Auth e Pages. Inclua a projeção mensal de saída e o uso total de espaço. Confira a validade do teste SQL no projeto antes de registrar a data. Se faltar uma medida, deixe a célula vazia e suspenda o ensaio.
5. Execute `node tools/architecture/pilot-week.mjs < "$HOME/diario-v11.csv"` na raiz do repositório, ajustando o caminho ao arquivo privado. Para conferência parcial, forneça o cabeçalho e só as linhas já concluídas. A entrada aceita apenas os campos simples do modelo, separados por vírgulas.

`stop` exige interromper e investigar. `hold` impede ampliação e indica a faixa de contenção. `incomplete` informa que faltam dias. Esses três resultados retornam código 1. `human-review` indica sete dias consecutivos com evidências declaradas e pico abaixo de 50%. Ainda cabe ao responsável verificar a origem das medições, tratar incidentes, avaliar retenção e decidir se haverá outra etapa. O programa não atesta o conteúdo dos registros.
