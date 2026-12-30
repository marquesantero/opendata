# Contas, matrículas e progresso do Open Data Academy

O [serviço Firebase SQL Connect](https://console.firebase.google.com/project/opendataacademy/dataconnect/locations/us-central1/services/academy/schema) foi criado em `opendataacademy` no Spark com faturamento desligado. O serviço e o banco se chamam `academy`. A instância `opendataacademy-pg` usa PostgreSQL 18, `db-f1-micro`, 10 GB e uma zona em `us-central1`. A publicação do site é independente desta pasta.

O Firestore Standard nativo `(default)` foi criado em `us-central1`. As [regras hospedadas](../firestore/locked.rules) negam todas as operações de clientes. Os emuladores têm regras próprias, identidades de teste e nenhuma comunicação com esse banco. O portal público permanece sem login.

## Como o piloto se conecta aos cursos

O [servidor local](../course_site.py) compila os cinco cursos e carrega o [adaptador da conta](driver.mjs) antes de abrir a página. O aluno pode entrar pela barra superior sem sair da aula. Ao trocar de conta, o motor fecha a sessão anterior e abre o progresso da conta escolhida. Cada curso e edição tem seu próprio registro.

A sincronização entre aparelhos cobre os cinco cursos da edição 2026.12. A matrícula do piloto continua vinculada a Engenharia de Dados. A conta pode guardar o progresso dos cinco cursos sem criar outras matrículas. Na recuperação em modo de leitura, o piloto não envia alterações. Os pacotes públicos para visitantes não incluem o SDK nem os controles de autenticação.

Para conferir essa separação com dados fictícios, rode `make auth-check enrollment-check course-emulators`. O [teste no navegador](browser.mjs) usa a aula 01.01 de dois cursos e duas contas para detectar qualquer mistura de progresso.

## Prazo do piloto

O Google registrou a criação em 27/12/2026 às 22h39 de Fortaleza. Os 90 dias se completam por volta de **27/03/2027**. Reserve tempo antes dessa data para exportar e testar a recuperação ou decidir sobre uma migração. Sem mudança de plano, a exclusão é estimada para 25/06/2027. As datas são projeções pela duração do teste. Confira o painel do Firebase antes de tomar qualquer decisão.

O Spark permite até 8.200 operações e 330 MiB de saída por dia. O teste não renova. A vinculação de faturamento pode converter o banco em uma instância paga e exige nova decisão. Não conte com um segundo teste gratuito.

## Consultas administrativas

Em 27/12/2026 o projeto recebeu o app Web Open Data Academy, o provedor Google e o conector `pilot`. O domínio autorizado do portal é `marquesantero.github.io`. O registro `CreateBrand` confirmou o e-mail de suporte solicitado. A migração acrescentou a tabela `pilot_member`. A CLI concedeu à conta administrativa que executou a migração o papel SQL `firebaseowner_academy_public`, restrito ao schema gerenciado. Os usuários do portal não recebem esse papel.

Após a publicação do conector, as três operações sem autenticação retornaram HTTP 403. A consulta administrativa encontrou zero convites e zero matrículas. O teste de login abriu a tela de identificação do Google, sem envio de credenciais. Esse foi o teste preliminar. O [roadmap](../../../ROADMAP.md) registra separadamente as etapas verificadas com as contas autorizadas.

Em 27/12/2026, após a migração, o Cloud SQL confirmou `RUNNABLE` e a existência do banco `academy`. O SQL Connect deixou de indicar base temporária. A comparação `dataconnect:sql:diff` confirmou compatibilidade do schema e a consulta administrativa retornou `enrollments: []`. O faturamento permaneceu desligado e não havia conectores para clientes.

O console do Cloud SQL pode omitir instâncias do teste Spark. Para conferir o destino sem alterar a configuração ativa da CLI, execute a partir desta pasta com uma conta autorizada.

```sh
gcloud billing projects describe opendataacademy --project=opendataacademy --format='value(billingEnabled)'
gcloud sql instances describe opendataacademy-pg --project=opendataacademy --format='value(state,region,databaseVersion,settings.tier)'
gcloud sql databases list --instance=opendataacademy-pg --project=opendataacademy --filter='name=academy'
printf '%s\n' 'query Check { enrollments(limit: 1) { edition } }' | firebase dataconnect:execute - --project opendataacademy --location us-central1 --service academy --non-interactive
```

Espere `False` para o faturamento e `RUNNABLE` para a instância. Durante a criação, o serviço pode responder usando uma base temporária. Verifique também se o schema terminou a migração e se o banco `academy` existe na instância definitiva.

## Conferência local

Para testar a matrícula em **Meu aprendizado**, use Linux com namespaces de usuário e rede habilitados, PostgreSQL 18 em `/usr/lib/postgresql/18/bin`, Python 3, Java 25, Node 22, Firebase CLI 15.17.0 e emuladores SQL Connect 3.4.7 e Firestore 1.21.0. Para usar um JAR já conferido, defina `FIRESTORE_JAR` com o caminho absoluto. Rode como usuário comum a partir da raiz do repositório. As duas primeiras etapas baixam as dependências e só precisam ser repetidas em caso de atualização.

```sh
make setup
make enrollment-setup
make enrollment-check
make enrollment-preview
```

Abra [Meu aprendizado em português](http://127.0.0.1:19376/index.html#/pt/learning) ou [My learning em inglês](http://127.0.0.1:19376/index.html#/en/learning). A prévia começa com uma base descartável. Use apenas as contas fictícias. As aulas e as anotações continuam locais no navegador e são independentes da matrícula.

1. Entre como Ana e confirme a matrícula. Saia e entre como Sam. A inscrição de Ana não deve aparecer.
2. Entre como Alex. A conta fica fora da lista de convidados, mas ainda permite estudar como visitante.
3. Volte como Ana e abra o cancelamento. Escolha manter a matrícula e confira a data. Depois confirme o cancelamento.
4. Como visitante, pratique sem criar histórico. Depois, entre como Ana, salve o apelido e o avatar e abra 01.01. Passe para a segunda parte da aula. Confira se aparece “Comecei” e aguarde “Progresso salvo”.
5. Entre como Ana em outro navegador. Confira o apelido, o avatar e a aula em andamento em **Meu aprendizado**. O portal consulta o progresso da conta ao entrar, quando a cota permite.
6. Saia e entre como Sam. O progresso e o apelido da Ana não devem aparecer. Rascunhos da aba continuam disponíveis até que ela seja fechada. Use apenas dados fictícios.
7. Recarregar a página encerra a sessão em memória. Ctrl+C encerra a prévia e descarta o conteúdo dos emuladores. As marcações já gravadas no navegador podem continuar lá. Ao iniciar outro ensaio, use um perfil limpo, pois os identificadores de teste são recriados.

### Outras formas de entrar

Depois da instalação descrita acima, execute `make auth-preview` e abra [a prévia em português](http://127.0.0.1:19379/index.html#/pt/learning) ou [em inglês](http://127.0.0.1:19379/index.html#/en/learning). Clique em **Entrar** no topo da página ou em **Meu aprendizado**. Esta prévia usa a porta 19379 e pode rodar ao lado da anterior. Todos os endereços e senhas disponíveis são fictícios. A caixa de entrada usa os códigos do [emulador do Firebase Authentication](https://firebase.google.com/docs/emulator-suite/connect_auth). Nenhum e-mail é entregue fora do computador.

1. Entre pelo **Google**, escolha um apelido e um avatar, faça a matrícula e responda a uma pergunta de 01.01. Aguarde **Progresso salvo**. Em um navegador com armazenamento vazio, entre pela **Microsoft**. Os dois métodos foram vinculados previamente à mesma conta fictícia. Confira a matrícula, o perfil e a aula.
2. Entre pelo **GitHub**. A segunda conta começa com matrícula e progresso próprios. Sair da conta permite continuar estudando como visitante.
3. Em **Usar e-mail**, mantenha `aluno@example.invalid` e a primeira senha de teste. Esta conta tem convite, mas o e-mail ainda precisa ser confirmado. Experimente **Reenviar mensagem** e depois **Abrir mensagem e confirmar**. Somente após a confirmação o portal consulta a matrícula e o perfil.
4. Saia e escolha **Esqueci minha senha**. Troque a senha pelo link simulado. Selecione a nova senha ao entrar novamente. A antiga deve falhar.
5. Em **Criar conta**, cadastre `novo@example.invalid` e confirme o endereço. Esta conta não recebeu convite. Ela pode estudar, mas ainda não tem acesso ao perfil nem à sincronização. Para repetir o cadastro do zero, encerre a prévia com Ctrl+C e inicie outra.

`make auth-check` repete os casos em uma base descartável. Antes de abrir o navegador, o teste confere se o SQL Connect e o Firestore recusam o acesso de uma conta convidada com e-mail pendente. Só as cópias temporárias das políticas aceitam os quatro provedores. O piloto com contas reais continua restrito ao Google.

**Antes de habilitar contas reais**, registrar aplicativos OAuth específicos para [Microsoft](https://firebase.google.com/docs/auth/web/microsoft-oauth) e [GitHub](https://firebase.google.com/docs/auth/web/github-auth), validar os redirecionamentos e guardar os segredos apenas no provedor. Conferir os [modelos de confirmação e recuperação](https://firebase.google.com/docs/auth/web/manage-users), a entrega em PT e EN e os [limites do Spark](https://firebase.google.com/docs/auth/limits). Revisar em conjunto o conector, as regras por usuário e os convites. Testar recusa de consentimento, endereço ausente ou pendente e conflito entre métodos. Uma [vinculação](https://firebase.google.com/docs/auth/web/account-linking) precisa partir de uma sessão autenticada e confirmar o segundo método. A prévia não oferece a vinculação pelo aluno.

### Computador e Android por USB

Use esta etapa para testar com dois aparelhos físicos sem publicar o portal. Os dados continuam nos emuladores do computador. Não use a conta Google nem dados particulares. Escolha uma aula que ainda não tenha marcações na conta de teste.

1. No computador, deixe `make enrollment-preview` aberto. Ana e Sam têm acesso por até 24 horas nessa prévia. Se o prazo acabar, descarte a sessão de teste e inicie outra.
2. Com o [ADB instalado](https://developer.android.com/tools/adb), conecte um único Android de teste por USB e autorize a depuração apenas no computador de confiança. Em outro terminal do mesmo projeto, execute `make device-link`. O comando inicia o servidor local do ADB se necessário. Se o aparelho não aparecer, confira o cabo de dados e selecione **Transferência de arquivos**. Se aparecer como não autorizado, desbloqueie o celular e aceite o aviso de depuração somente após conferir o computador.
3. No navegador do Android, abra [a prévia local](http://127.0.0.1:19376). O [encaminhamento por USB](https://developer.android.com/develop/ui/views/layout/webapps/access-local-server) mantém o endereço do navegador igual nos dois aparelhos. O comando usa apenas a porta 19376 e recusa substituir um vínculo existente.
4. No computador, entre como Ana e escolha o veleiro no perfil. Avance uma etapa da aula 01.01. Confira **Salvo neste aparelho** e depois **Progresso salvo**.
5. No celular, entre como Ana. Verifique o veleiro e a situação da aula em **Meu aprendizado**. Saia e entre como Sam. As marcações da Ana devem estar ausentes.
6. Saia das duas sessões e feche as abas. Use Ctrl+C no terminal do vínculo antes de desligar a prévia. A conexão também expira após 45 minutos. Em caso de interrupção, desconecte o cabo e confira a autorização de depuração no Android. Desative a depuração quando terminar.

O [teste automatizado](device-browser.mjs) usa Chromium com toque simulado e um segundo navegador com armazenamento independente. Um resultado aprovado nesse teste não confirma o comportamento do hardware ou do login Google real.

### Perfil da conta

A leitura do perfil ocorre ao entrar com convite. A gravação é explícita. Alterar a conta do Open Data mantém o nome original no Google. O apelido e o avatar independem da matrícula e das aulas. A prévia de recuperação, exclusiva para leitura do progresso, não acessa o perfil remoto.

### Como funciona a sincronização

Entre com a mesma conta nos dois aparelhos. Se você começou uma aula de Lógica em português e quer retomá-la em inglês, abra **My learning** e escolha o curso de Lógica. O portal recupera os acertos e a última atividade registrada. Uma aula de Python com o mesmo número tem um histórico próprio.

As duas prévias com contas e o piloto restrito usam o mesmo [formato de progresso](portfolio.mjs). A conta guarda o estágio de cada unidade, os acertos, o ponto de retomada, as datas de conclusão, as entregas para revisão e os lembretes registrados. Se você resolver exercícios diferentes da mesma aula em dois aparelhos, a próxima sincronização reúne os acertos. Uma tentativa incorreta não apaga um acerto anterior. Uma entrega que exige revisão humana continua aguardando revisão.

**Antes de mudar de aparelho**, baixe os arquivos que quiser levar. Código, anotações, respostas em texto livre e dados enviados aos laboratórios ficam neste navegador. A conta recebe apenas o resumo. O modo visitante não sincroniza.

O navegador agrupa alterações por oito segundos de pausa, com espera máxima de 45 segundos enquanto a aba estiver ativa. Ao ocultar a aba, sair da conta ou recuperar a conexão, tenta enviar o que ficou pendente. Fechar a aba não garante uma gravação remota. Confirme **Progresso salvo** antes de trocar de aparelho. **Salvo neste aparelho** indica que a cópia da conta ainda não foi confirmada.

A matrícula é independente. Cada conta dispõe de até quatro tentativas em 24 horas por perfil de navegador, separadas por pelo menos 15 minutos. Abas do mesmo perfil compartilham essa reserva. A leitura no login e a primeira gravação agrupada podem usar a mesma tentativa se a leitura não exigiu gravação e ainda está dentro do intervalo. A versão lida só pode ser reutilizada uma vez, na mesma sessão. Se a cota se esgotar, o portal informa a próxima atualização e preserva a fila local. Uma falha transitória aciona uma nova tentativa dentro da cota. Se persistir, aparece **Tentar novamente**. Uma recusa de acesso interrompe o envio.

A prévia local da porta 19376 com `?manual` e o ensaio controlado de colisão mantêm controles manuais para reproduzir o instante de cada gravação. A recuperação isolada usa uma sessão separada, somente para leitura.

Cada tentativa lê um documento. Se não há diferença, nenhuma gravação é feita. Uma gravação exige que o horário da versão ainda seja o mesmo. Uma recusa pode indicar uma revisão antiga. Nesse caso o cliente lê de novo e só repete a gravação se a versão mudou e a geração continua válida. Para cada aula, prevalece a etapa mais avançada. Uma cópia removida ou recriada com outra geração exige revisão. Alterações locais feitas durante o envio permanecem pendentes.

O [teste dos cinco cursos](portfolio-browser.mjs) usa três navegadores isolados, dois idiomas e dados fictícios. O cenário faz quatro leituras e duas gravações no documento de progresso. As chamadas de identificação, perfil e matrícula são medidas separadamente. O [teste de compatibilidade](check-portfolio.mjs) confere as 211 unidades e 529 verificações, lê os formatos 1 e 3 e simula a primeira alteração no formato 4.

O [teste em navegadores](sync-browser.mjs) usa contextos isolados, sem contas reais. O [ensaio de recuperação](recovery.py) confere duas matrículas fictícias em outro banco PostgreSQL, sem restaurar convites.

O [executor local](check.py) cria uma rede com apenas loopback, um PostgreSQL com socket privado e os emuladores de Auth, Firestore e SQL Connect. Na prévia, somente a porta 19376 aceita conexões do navegador local. O [servidor](serve.py) limita as chamadas às identidades sintéticas, ao conector e às operações de progresso do emulador. O portal publicado não recebe o SDK dos emuladores. O [teste no Chromium](browser.mjs) também perde deliberadamente a resposta de uma inscrição já gravada e confere que a nova consulta resolve a pendência sem um segundo envio.

## Acesso

O serviço hospedado começou sem conectores de cliente. O [conector local](dataconnect/pilot/operations.gql) exige login Google com e-mail verificado e convite válido em `pilot_member`. Os convites são administrados fora do fluxo do aluno. Cada operação verifica a validade pelo relógio do servidor. O navegador não escolhe aluno, trilha ou edição. A tabela `public.enrollment` usa esses três valores na chave. O SQL Connect preenche `enrolled_at` com a hora da requisição. O cancelamento exige esse instante exato para proteger uma inscrição posterior. O schema de teste do PostgREST pertence a outro experimento e não deve ser aplicado neste banco.

O piloto local usa o provedor Google emulado. O [adaptador Google](google.mjs) do piloto hospedado é separado e ainda não integra o site público. Ele exige a origem e o caminho do portal, usa o SDK Web só após a escolha de entrar e mantém a sessão em memória. O domínio autorizado no Firebase abrange o host inteiro. O conector confere o convite a cada operação, independentemente da interface. Um login válido não concede matrícula.

Antes da abertura, revisar privacidade, autorizar contas de ensaio com prazo, conferir isolamento e recuperação e testar o fluxo completo na origem publicada. Não publicar o módulo de demonstração, contas fictícias ou credenciais administrativas. O site e o progresso local continuam independentes desse serviço.

## Ensaio sem PostgreSQL

Se o teste do banco terminar, quais partes da experiência do aluno ainda funcionam? Rode `make enrollment-preview` e abra [a prévia sem matrícula](http://127.0.0.1:19376/index.html?no-sql#/pt/learning) em dois perfis de navegador. Use Ana no primeiro, edite o avatar, avance na aula e aguarde **Progresso salvo**. Entre como Ana no segundo. Confira o avatar e a aula. Saia e tente entrar como Alex, que está sem convite.

A opção existe só na prévia com dados fictícios. O executor inicia o conjunto de emuladores, mas a tela dispensa o conector SQL. O Firestore precisa autorizar a leitura do perfil antes de abrir o caderno. Se o perfil ainda não existir, a resposta de ausência autorizada permite começar. Recusa de acesso e falha de rede mantêm o caderno fechado. O [teste de dois navegadores](no-sql-browser.mjs) exige zero chamadas ao conector. No fluxo comum, uma consulta SQL que falha nunca ativa essa opção. O plano para o banco hospedado ainda requer decisão sobre a preservação das matrículas.

## Custos e prazo

O [teste no Spark](https://firebase.google.com/docs/sql-connect/pricing) é único por projeto. O banco fica disponível por 90 dias, depois é arquivado e, sem migração para o Blaze, excluído após mais 90 dias. Antes de usar dados reais, definir uma rotina de exportação e validar a restauração antes do fim do período ativo. No Blaze, conferir a elegibilidade, a data de cobrança e o custo regional antes de ativar qualquer recurso. Alertas de orçamento não bloqueiam cobranças.

## Ensaio técnico com duas contas Google

Este ensaio usa o projeto real `opendataacademy`. Separe duas contas autorizadas e dois perfis de navegador no mesmo computador. Use marcações fictícias. A autenticação registra a identidade no Firebase mesmo se o usuário não se matricular. O acesso aos dados depende do convite. A sessão fica em memória, mas o perfil de estudo local pode permanecer no navegador.

1. Confira `make enrollment-check` e `make continuity EMULATORS=/caminho/dos/emuladores`. No terminal administrativo, a partir da raiz, rode `python3 tools/architecture/live_pilot.py start`. O servidor exige o projeto esperado, faturamento desligado, Firestore fechado e domínios conhecidos. A página de ensaio usa apenas a interface de rede local. O Firebase Auth autoriza temporariamente o host `127.0.0.1`, o que abrange também outras portas desse host. Encerre servidores locais desconhecidos antes do ensaio.
2. Abra [Meu aprendizado](http://127.0.0.1:19377/index.html#/pt/learning) nos dois perfis. Em cada um, clique em **Entrar com Google** e escolha uma das contas. A primeira visita deve mostrar que o convite ainda não está ativo. Selecione **Verificar convite** depois da liberação, sem recarregar a página. A prévia na porta 19376 é uma simulação independente.
3. Em outro terminal, rode `python3 tools/architecture/live_pair.py status`. Digite os dois e-mails aprovados nos campos ocultos. O comando consulta somente essas identidades e exige e-mail verificado, provedor Google, login prévio e identificadores distintos. Nenhum convite é concedido pelo login.
4. Somente com as duas identidades verificadas e o ensaio autorizado, rode `python3 tools/architecture/live_pair.py invite`. Repita os dois e-mails. Há uma única transação para os convites SQL. As regras do Firestore só aceitam os dois identificadores conferidos por hash e o documento do próprio usuário. Os dois serviços verificam o mesmo vencimento de 30 minutos. Se a publicação falhar, o operador deve verificar o resultado da reversão e, se necessário, executar o encerramento manual.
5. Com o acesso ativo, rode `python3 tools/architecture/live_pair.py check`. O comando confere a mesma dupla e o mesmo vencimento nos dois serviços. Envia as regras publicadas ao [simulador do Firebase](https://firebase.google.com/docs/reference/rules/rest/v1/projects/test) com 32 cenários, incluindo acesso do titular, tentativa de leitura e exclusão pelo outro perfil, listagem, vencimento e autenticação inválida. Testa também duas leituras anônimas no Firestore real. Os totais de progresso seguem a ordem dos e-mails informados. Uma consulta administrativa consegue ler os dois perfis e não comprova sozinha o isolamento no navegador.
   Para repetir o teste em um navegador sem dados locais, rode `python3 tools/architecture/live_pair.py device` em outro terminal. Informe primeiro o e-mail que será usado no novo perfil. A [segunda origem local](http://127.0.0.1:19378/index.html#/pt/learning) tem armazenamento separado e só aceita essa identidade. Ao escolher a conta incorreta, o piloto encerra a sessão antes de consultar os bancos. Essa verificação evita confusão entre abas. As regras do servidor continuam controlando o acesso. Use Ctrl+C para parar o processo auxiliar ao terminar. Ele também encerra no vencimento dos convites.

6. Matricule apenas o primeiro perfil e consulte o segundo. Ele deve continuar sem matrícula. No primeiro, avance uma etapa e aguarde **Progresso salvo**. No segundo, escolha **outra** aula, avance uma etapa e aguarde a confirmação. A primeira marcação não pode aparecer. Confirme a separação dos perfis e cancele a matrícula de teste. Uma consulta de progresso vazio também consome uma tentativa, mesmo quando nenhum documento é criado. Registre somente contagens, resultado e horário. A sincronização permite quatro tentativas por perfil em 24 horas, com intervalo mínimo de 15 minutos.
7. Rode `python3 tools/architecture/live_pair.py close` com as mesmas duas contas. Confirme que as operações são recusadas, mesmo nas abas ainda autenticadas. O encerramento repõe as regras fechadas e retira os convites. Identidades, matrículas e documentos de progresso têm ciclo próprio e não são apagados por esse comando.
8. Use **Sair** e pare o servidor com Ctrl+C. O processo tenta retirar a autorização temporária do host ao sair ou após 45 minutos. A configuração do Google não expira sozinha. Em caso de queda ou interrupção, rode `python3 tools/architecture/live_pilot.py close`. Finalize com `python3 tools/architecture/verify_pilot.py` e confira o faturamento desligado.

A duração da página e o prazo dos convites são controles independentes. Se uma conta perder o acesso ao Google antes do encerramento, interrompa o ensaio, restaure [as regras fechadas](../firestore/locked.rules) no projeto autorizado e confira o vencimento dos convites SQL. Não altere o plano para contornar uma indisponibilidade. O teste de recuperação e o acordo de retenção continuam necessários antes de receber dados de alunos.

## Sincronizar entre computador e Android com contas reais

Este teste usa duas contas autorizadas, já matriculadas e com progresso no Firestore. Separe uma conta para alternar entre os aparelhos e outra para conferir o isolamento. Mantenha o Android conectado por USB. Se o Chrome acabou de recuperar uma aula, desconte essa tentativa do limite diário e aguarde o intervalo de 15 minutos antes de sincronizar de novo.

1. Rode `python3 tools/architecture/sync_devices.py` em um terminal interativo. Informe primeiro a conta do telefone. O comando valida o projeto e as matrículas, compara as regras com o modelo do piloto e confere o acesso anônimo. A janela aceita leitura e gravação dos próprios documentos. A exclusão pelo cliente fica bloqueada para os dois participantes.
2. Aguarde a mensagem `Ready`. No [computador](http://127.0.0.1:19377/index.html#/pt/learning?account), entre na primeira conta, escolha um apelido e um avatar no menu do perfil e salve. Avance uma etapa em uma aula nova. Aguarde **Progresso salvo**.
3. No [Android](http://127.0.0.1:19378/index.html#/pt/learning?account), entre com a mesma conta. Confira o apelido e o avatar antes de editar. Avance uma etapa de outra aula e aguarde **Progresso salvo**. As duas marcações devem aparecer, além das que já existiam. Mude o apelido e o avatar e salve na conta.
4. No computador, saia do portal e entre novamente. Confira o perfil recebido do telefone. Aguarde a atualização automática e confira as aulas individualmente. Repita a entrada com a conta de controle. Confirme que só aparecem os dados dela. Uma matrícula confirmada por si só não comprova sincronização.
5. Saia nos dois aparelhos e use Ctrl+C no terminal. A perda do USB ou o vencimento dos convites também inicia o encerramento. Confira o bloqueio das regras, a remoção do domínio temporário, a ausência de convites e a preservação das matrículas e marcações anteriores. Se houver falha, siga os passos de encerramento manual do ensaio com duas contas. O bloqueio de acesso mantém os dados salvos.

### Gravações concorrentes e perda de confirmação

Para este cenário, use `python3 tools/architecture/sync_devices.py --collision` no lugar do comando anterior. Só a primeira conta informada pode entrar nas duas páginas de teste. A segunda serve para conferir se os dados dela continuam intactos. Reserve uma tentativa de sincronização no telefone e duas no computador, com 15 minutos entre as tentativas do computador. A janela total dura 30 minutos.

1. Desbloqueie o telefone. Abra páginas novas no computador e no telefone. Antes de entrar, confira no alto da página os avisos “Computador pronto” e “Celular pronto”. Uma aba antiga pode continuar com a versão anterior do piloto. Nesse caso, recarregue a página antes de iniciar o teste. Abra o editor de perfil nos dois aparelhos. Salve um avatar no telefone. Com o editor anterior ainda aberto no computador, escolha uma opção diferente e tente salvar. Aguarde o aviso de conflito. Cancele, confira a escolha feita no telefone e restaure a preferência original a partir da versão mais recente.
2. Inicie uma aula diferente em cada aparelho. Sincronize primeiro no telefone. O diálogo mostra qual revisão foi lida e pausa o envio por até dois minutos. Se faltar tempo ou a revisão estiver errada, use **Interromper envio**. Uma tentativa já iniciada conta para o limite.
3. Enquanto o telefone aguarda, sincronize no computador. A prévia descarta a primeira confirmação de gravação de progresso recebida do Firestore. O portal deve preservar a cópia local e avisar que não conseguiu confirmar. Confira na prévia o número da revisão aceita.
4. Toque em **Liberar envio do celular**. A gravação usa a revisão anterior. Após a recusa, o cliente deve ler a revisão nova, combinar as aulas e gravar uma única vez com sucesso. Confira a mensagem de nova leitura e a presença das duas aulas.
5. Após o intervalo, sincronize no computador. Os dois aparelhos devem ter as mesmas aulas. Confira se a revisão e o horário da última gravação permaneceram iguais. Siga o encerramento do teste anterior.

Para testar o envio duplicado, inicie a **mesma** etapa nos dois aparelhos. Depois de reler o documento, o segundo aparelho deve perceber que a marcação já está salva e dispensar outra gravação. Em ambos os testes, confira cada etapa e o número da revisão.

A pausa e o descarte da confirmação são induzidos na prévia. As leituras, gravações e verificações de versão usam o serviço real. Não há mudança no relógio, na rede do aparelho ou nos limites de uso. O módulo de teste só recebe a fase, a revisão e o número da tentativa. Os testes locais `node tools/architecture/sql-connect/check-collision.mjs` e `node tools/architecture/sql-connect/check-sync-scenarios.mjs` simulam as telas e as respostas do serviço sem usar contas reais.

### Como reconhecer uma aba antiga

A cada abertura, a prévia privada gera um marcador aleatório em memória, diferente para cada servidor. Ao exibir a aba e antes de consultar ou alterar os bancos, o navegador compara o marcador com a resposta local de `/pilot-window.txt`. O pedido não inclui credenciais nem o identificador da conta. Se a conexão cair ou a aba pertencer a outro ensaio, a operação para. Reabra o endereço na janela correta e confira o aviso do modo escolhido. Esse cuidado não substitui as regras de acesso. Abas abertas antes da implementação desta proteção devem ser fechadas manualmente.

## Recuperar em um perfil vazio

Use este ensaio para recuperar as marcações de uma única conta autorizada. A porta 19378 separa a cópia do navegador da prévia fictícia e do piloto de matrícula. O teste funciona no mesmo computador ou no Chrome de um Android conectado por USB.

**No Android**, conecte o aparelho desbloqueado, autorize a depuração USB em um computador de confiança e use `python3 tools/architecture/restore_device.py --android` no passo 2. A própria rotina encaminha a porta 19378 por USB durante o ensaio. O comando `make device-link` continua reservado à prévia fictícia. Abra a página do passo 4 no celular somente depois de aparecer o endereço no terminal. Se a porta estiver ocupada, o programa para antes de pedir alterações no projeto.

Se o cabo for retirado, a rotina interrompe o servidor e tenta repor as regras fechadas e retirar a autorização temporária do Auth. Mesmo que o Android não responda mais, confirme o bloqueio e a ausência do domínio temporário com o verificador do passo 6. Não remova encaminhamentos de outras aplicações.

1. No terminal, execute `make enrollment-check recovery-check` na raiz do repositório. O primeiro comando testa a sessão e a sincronização nos emuladores. O segundo restaura duas matrículas e dois documentos fictícios em bancos descartáveis, com todos os convites fechados.
2. Com as regras fechadas, o servidor anterior encerrado e duas contas de ensaio já verificadas, rode `python3 tools/architecture/restore_device.py`. Digite primeiro o e-mail de quem vai recuperar as marcações. A segunda conta serve para conferir o isolamento e deve permanecer sem acesso.
3. O processo testa a regra candidata em 35 cenários, compara o projeto e confere o faturamento. Ele autoriza temporariamente o host de loopback no Auth e dá ao titular até 20 minutos de leitura do próprio documento. O cliente não consulta matrículas. O Firestore recusa listagem, alteração e exclusão. O procedimento não cria convites SQL.
4. Entre em [Recuperar neste aparelho](http://127.0.0.1:19378/index.html#/pt/learning) com a primeira conta. Confira o endereço mascarado e as aulas antes de clicar em **Recuperar progresso**. A sessão existe apenas na aba que iniciou o login. Se a janela do Google não voltar para ela, escolha **Reiniciar entrada** e faça uma nova tentativa na mesma aba. Se o perfil local já tiver marcações, use um novo perfil ou uma janela privada. Preserve os dados locais existentes.
5. Ao clicar, o cliente solicita a [renovação do token](https://firebase.google.com/docs/reference/js/auth.user#getidtoken) e lê o documento. O navegador verifica novamente se o perfil está vazio dentro da transação que grava a cópia local. A recuperação traz as marcações de aulas. Rascunhos, arquivos e respostas abertas permanecem no aparelho de origem.
6. Confira a quantidade e as etapas recuperadas. Escolha **Sair** e interrompa o processo com Ctrl+C. O processo repõe a versão anterior das regras, retira o domínio temporário e compara a revisão e o horário de gravação das duas contas com os valores iniciais. Confirme com `python3 tools/architecture/verify_pilot.py`.

### Ensaio de interrupção após a leitura

Na próxima janela **já autorizada**, o passo 2 também aceita `--interrupt` junto de `--android`. Confirme o aviso **Teste de interrupção** antes de entrar. Use um perfil de navegador vazio e mantenha a mesma aba. Comece nos primeiros minutos da janela de 20 minutos para que o intervalo de 15 minutos caiba nela. Se não houver tempo, encerre normalmente. Não ajuste o relógio, apague o histórico ou prolongue a autorização.

Na primeira tentativa, a prévia valida o documento recebido e interrompe a recuperação antes da escrita local. Confira a mensagem e a ausência de marcações. A aba guarda em `sessionStorage` um sinal de interrupção válido só para aquele ensaio, sem dados da conta. Se a página for recarregada, entre novamente na mesma aba. O intervalo deve continuar valendo. Quando o botão reaparecer, faça a segunda tentativa e siga o passo 6. São duas leituras autorizadas do progresso, nenhuma escrita remota e nenhuma chamada de matrícula. Se a sessão já tiver marcações locais, o botão de recuperação não é oferecido.

Se o processo morrer sem executar a limpeza, o horário de vencimento ainda limita a leitura. Confirme o destino e a regra em vigor. Se a versão ainda for a regra de recuperação deste ensaio, restaure [o bloqueio](../firestore/locked.rules) com `firebase deploy --only firestore:rules --project opendataacademy --non-interactive` na pasta `tools/architecture/firestore`. Volte à raiz, execute `python3 tools/architecture/live_pilot.py close` e repita a verificação. Se outro operador tiver mudado as regras, confira a mudança com ele antes de substituir a configuração.

## Restaurar os dados de teste em ambiente isolado

Com o piloto encerrado, execute `python3 tools/architecture/snapshot.py closed-pair` e informe as duas contas de ensaio autorizadas. A operação consulta apenas as matrículas e os documentos dessas contas. Ela exige a edição conhecida, documentos de versão 1, ausência de convites e o bloqueio dos clientes. Se os dados mudarem até a conferência final, descarte a comparação.

O processo substitui os identificadores pelos de duas contas fictícias e envia os campos selecionados à rede local isolada pela entrada padrão. A cópia inclui trilha, edição, horário da matrícula, revisão e estados de cada aula. Nenhum e-mail, UID real, token ou convite segue para a restauração. O horário e o progresso ainda podem identificar alguém por associação. Use apenas os perfis de teste autorizados.

O PostgreSQL temporário recebe os dados em uma tabela vazia. No emulador do Firestore, cada resumo ganha outra geração e é criado somente se estiver ausente. A conferência compara os valores das duas origens, testa as negativas de acesso e descarta os bancos locais. Este exercício não produz um arquivo durável de backup. Custódia, retenção e exclusão de dados de alunos continuam pendentes.


### Cópia individual e interrupção de uma exclusão

Rode `make recovery-check` para testar com contas fictícias. Mesmo na conferência de uma dupla fechada, os apelidos e avatares desta etapa são sempre inventados dentro da rede isolada. A consulta às origens não pede preferências reais.

O [ensaio de portabilidade](portability.py) monta um JSON em memória por aluno, com suas matrículas, as marcações por aula e projeto, o apelido e o avatar. Ausência confirmada gera um campo vazio. Se a consulta falhar, o ensaio interrompe a exportação para evitar uma cópia incompleta. A cópia de estudo que o aluno baixa no portal continua restrita às marcações.

A rotina local apaga os dados de uma conta fictícia e confere o que ainda existe após cada interrupção.

1. Depois da matrícula, o progresso e o perfil ainda existem.
2. Depois do progresso, só restam o perfil e a identidade.
3. Depois do perfil, a rotina confirma a ausência dos dois documentos e só então remove a identidade.

As regras fechadas bloqueiam o reenvio de ambas as cópias antigas. A verificação final compara matrícula, perfil, progresso e identidade da outra conta.

O ensaio não envia instruções de exclusão para os bancos hospedados. A política de retenção, o pedido do titular, a identificação de cópias antigas e a exclusão operacional em produção exigem validação própria.
