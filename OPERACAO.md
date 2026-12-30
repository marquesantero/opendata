# Operação do Open Data com custo adicional de R$ 0

[Arquitetura](ARQUITETURA.md) · [Roadmap](ROADMAP.md) · Referências conferidas em 27/12/2026

O [guia do SQL Connect](tools/architecture/sql-connect/README.md) registra o destino, as verificações e o vencimento estimado do PostgreSQL ativo no Spark. O pacote público para visitantes funciona sem login e sem acesso aos bancos. As seções sobre Supabase e PostgREST documentam o experimento anterior e não se aplicam ao banco hospedado. As franquias são condições dos provedores, sujeitas a mudanças. Nenhum limite operacional autoriza despesa.

## Preparação do navegador no CI

O comando `make setup` instala os pacotes e chama [prepare_browser.py](tools/prepare_browser.py). A duração registrada cobre apenas o comando de instalação do Chromium headless e suas dependências do Playwright. O resumo do job mostra a revisão, se o diretório dessa revisão já existia, o tempo e o resultado. Uma pasta existente pode estar incompleta. Uma falha na instalação continua interrompendo o job.

Em 28/12/2026, duas execuções locais da revisão 1260 no Linux levaram 18,84 s com o diretório vazio e 0,44 s com os arquivos presentes. O diretório final ocupou 297 MiB. Para repetir depois de instalar as dependências npm, use uma pasta temporária em um subshell.

```bash
(
  set -eu
  PLAYWRIGHT_BROWSERS_PATH=$(mktemp -d)
  export PLAYWRIGHT_BROWSERS_PATH
  trap 'rm -rf "$PLAYWRIGHT_BROWSERS_PATH"' EXIT
  python3 tools/prepare_browser.py
  python3 tools/prepare_browser.py
  du -sh "$PLAYWRIGHT_BROWSERS_PATH"
)
```

Os cinco grupos de testes continuam separados. Compare a mediana de preparação em execuções normais do CI com o tempo do grupo mais lento. Para avaliar um cache remoto, inclua os tempos de restauração, gravação e transferência e confirme que o armazenamento cabe na franquia gratuita. Por enquanto, nenhum cache remoto adicional foi configurado. O procedimento local não dispara workflows.

## Laboratórios leves e ensaio local dos serviços

O [percurso leve](docs/field/light/PT.md) usa os mesmos CSVs da Giro e do Porto. O ZIP gerado no navegador tem cerca de 11 KiB e inclui o programa, os dados, o guia e a licença. Não depende de credenciais ou de instalação de pacotes. Os extratos, os valores em centavos e os checkpoints são verificados contra as evidências dos serviços reais.

Para conferir o kit, execute `python3 tools/check_light.py`. Para conferir um ZIP baixado do portal, acrescente `--zip caminho/do/kit.zip --lang PT` ou use `EN` para o kit em inglês. A opção `--shells` testa os comandos do guia se PowerShell e zsh estiverem instalados. O [teste de navegador](tools/sql-web/course-light.mjs) faz o download em PT e EN e executa o Python extraído. O teste também recusa requisições externas e downloads de runtimes durante a simulação.

**Compatibilidade em 28/12/2026.** No Linux, os dois pacotes funcionaram com pastas acentuadas e espaços, CSVs LF e CRLF, PowerShell e zsh. A execução de `practice.py --mismatch` em rede isolada com Python 3.14 e `ulimit -v 131072` passou com 128 MiB de espaço virtual. A tentativa com 64 MiB falhou ao mapear a biblioteca SQLite neste host. Essa medida vale para o processo Python desta instalação. Não estima o consumo do navegador nem define um requisito universal de RAM.

Para validar em Windows e macOS nativos, use a pasta extraída em uma conta comum, siga os dois comandos do guia e confirme que o segundo resultado é `hold A7 B8`. Nos dois, confira o último checkpoint `4 4` e o saldo `2150`. Registre sistema, arquitetura, versão do Python e comando usado. A validação nativa ainda está pendente.

### Repetir os fluxos distribuídos

Os comandos seguintes são opcionais e locais. Use uma máquina Linux x86-64 já preparada conforme os guias da [Giro](docs/field/PT.md) e do [Porto](docs/field/porto/PT.md). Para o fluxo de dados bastam `make giro-setup` e `python3 docs/field/porto/lab.py setup-data`. Para incluir K3s, use o preparo completo do Porto. Só o preparo baixa pacotes.

- `make labs-real` reproduz os cinco cenários da Giro e depois o Porto no modo `data`, sem VM.
- `make labs-vm` reproduz a Giro e o Porto no modo `all`, com K3s. Confere o Job rejeitado, o aceito e a integridade do arquivo.
- `make labs-weekly` verifica se o último sucesso do fluxo de dados ocorreu há pelo menos sete dias. Use esse comando na rotina local de revisão. Se faltar o registro ou o prazo tiver vencido, ele repete `labs-real`. Para repetir após uma alteração sem aguardar, use `make labs-real` diretamente. O comando não instala um agendador nem inicia serviços em segundo plano.

O [verificador](tools/check_labs_local.py) reutiliza as dependências preparadas, cria diretórios de trabalho temporários e chama os lançadores com ambiente mínimo. Os serviços rodam em redes isoladas e não consultam projetos externos. Os relatórios desse ensaio são descartados após a validação. Os relatórios existentes do aluno permanecem intactos. Só o sucesso grava o marcador local ignorado pelo Git em `.venv/labs-data.ok` ou `.venv/labs-vm.ok`. A verificação de rotina do portal e o CI não iniciam clusters.

Em 28/12/2026, o ensaio completo levou 52,7 s na Giro e 156,7 s no Porto. Sem VM, levou 49,6 s e 114,1 s, respectivamente. A primeira chamada semanal executou as duas etapas e a segunda não iniciou serviços. Os tempos dependem da máquina e excluem o preparo.

## Publicação para visitantes · edição 2026.12

A raiz abre a plataforma. O catálogo fica em `#/pt/courses` e `#/en/courses`. Planeje uma semana de estudos em `#/pt/courses/plan` ou `#/en/courses/plan`. A compilação gera um único aplicativo. Os caminhos experimentais `/rc/`, `/anterior/` e `navegacao.html` deixam de existir no pacote, sem redirecionamentos. A interface de referência fica restrita aos testes locais.

Rode `make setup`, `python3 tools/pages.py _site` e `python3 tools/browser.py --candidate` a partir do commit a validar. Um clone raso basta. A pasta de destino deve ser nova. Use `--staged` para ensaiar o índice do Git. Para o Hosting, use `python3 tools/pages.py --intentus /tmp/opendata-site` com outra pasta livre e confira o resultado com `python3 tools/browser.py --candidate /tmp/opendata-site`. A compilação não envia dados à nuvem.

O [empacotador](tools/pages.py) compila o conteúdo com `--public`, verifica os arquivos e mantém contas e autoria fora da entrega. Confirme as duas línguas, os links de todas as unidades, a busca, as trilhas e os planos semanais. O Pages segue o fluxo de PR. A publicação do Hosting deve usar somente o site e projeto `opendataacademy`. Para reverter, restaure a versão anterior do Hosting e reverta a alteração no Pages via PR.

### Teclado e leitor de tela

Em 28/12/2026, abrimos a candidata no Edge com o Orca em uma sessão Linux isolada, em português e inglês. O registro de fala mostrou que a busca vazia anunciava 42 resultados concatenados. Depois do ajuste, o leitor apresentou uma dica curta e o nome do campo. A tecla Esc devolveu o foco ao controle de origem. O ensaio conferiu os eventos de fala e o foco, sem avaliação humana do áudio.

Para repetir, use Tab até um link do menu e pressione `/`. Confira se o leitor anuncia a dica e o campo. Procure `03.01`, limpe o campo, pressione Enter e verifique se a página continua aberta. Pressione Esc e confira onde está o foco. Repita em inglês e experimente uma busca sem correspondências. O [teste de navegador](tools/sql-web/course-catalog.mjs) cobre sugestões, posição do campo e prevenção de navegação acidental. A avaliação com participantes continua pendente.

### Continuidade das contas

O verificador administrativo em modo leitura confirmou o projeto, PostgreSQL 18, Google, regras fechadas e faturamento desligado antes e depois. O teste [sem matrícula](tools/architecture/sql-connect/README.md#ensaio-sem-postgresql) demonstrou a independência do progresso em dois navegadores. Essa opção só existe nos emuladores.

Com o acesso dos clientes bloqueado, uma nova leitura administrativa das duas contas autorizadas alimentou uma restauração isolada. A conferência recuperou duas matrículas, dois documentos e 172 posições de progresso, com identidades substitutas e nenhum convite. Os valores e horários na origem permaneceram iguais. A exclusão foi ensaiada apenas nas cópias descartáveis. Ainda falta ensaiar a restauração de uma instância hospedada e definir a custódia das cópias.

Antes do fim estimado do teste SQL em 27/03/2027, decidir como preservar as matrículas e validar a recuperação. Se a decisão não estiver pronta, manter o portal para visitantes e o piloto fechado. Nenhum fallback concede acesso por erro no banco.

## Evidências da rodada local

O comando `make enrollment-check` exercita o portal com contas fictícias, PostgreSQL 18, Auth, SQL Connect e Firestore no mesmo ambiente isolado. O [roteiro para experimentar](tools/architecture/sql-connect/README.md) separa esse teste das verificações administrativas. Os testes cobrem o que acontece se a conta mudar durante uma leitura, o servidor gravar sem responder, a conexão com um dos bancos cair ou dois navegadores gravarem com base na mesma revisão. O emulador também testa o arquivo de bloqueio da produção com usuários autenticados.

O [guia de execução](tools/architecture/README.md) indica versões, restrições e comandos. Os testes de referência funcionam sem credenciais de nuvem. O portal para visitantes e os adaptadores simulados não acessam o projeto real. A frase “piloto aprovado” exige V11 com os serviços hospedados e autorização posterior.

- V01 a V03 · Validador curricular, duas línguas, recarga, cópias antigas e novas, cancelamento, importação repetida, retomada após interrupção, BRL, USD e segunda origem. Teste de navegador com simulação de espaço esgotado e IndexedDB inacessível.
- V04 e V05 · CLI em diretório temporário, projeto de demonstração fixo e namespace de rede com apenas loopback. Os testes executam Auth e Firestore, incluindo perfis fora da lista, regras de leitura, exclusão, suspensão e bloqueio. Os IDs divergentes são fictícios.
- V06 a V09 · Simulação determinística de concorrência, exclusão interrompida, fila e limites. O [teste de continuidade](tools/architecture/check-continuity.mjs) roda no check normal. O retorno entre origens é conferido por transferência de arquivo. Uma mudança de domínio real permanece fora deste ensaio.
- V10, V10a e V10b · Acesso por perfil, inspeção das chamadas nos fluxos de estudo, regras de matrícula, privilégios por coluna e falhas independentes. O [teste do piloto](tools/architecture/sql-connect/browser.mjs) verifica o isolamento com contas fictícias. O [percurso público](tools/sql-web/course-survey.mjs) percorre os cinco cursos e recusa chamadas a terceiros.

### Privacidade nesta edição local

A candidata do GitHub Pages e o site da Intentus abrem para visitantes. Não há login público, backup de conta nem histórico permanente de aulas nessa versão. O navegador pode manter o tema e rascunhos da sessão. Perfis e progresso individual estão em teste separado com emuladores descartáveis. Na falta de IndexedDB, o modo em memória perde os registros ao recarregar ou fechar a aba.

Em computador compartilhado, usar um perfil separado. Fazer uma cópia antes de limpar o armazenamento. A limpeza pelo navegador afeta a origem inteira, inclusive outros projetos do mesmo host. As APIs públicas do IBGE e do Banco Mundial continuam opcionais e recebem a consulta e o IP quando acionadas. O acesso ao host de conteúdo também produz requisições normais de rede. A hospedagem real precisará de nova avaliação de contas, retenção, exclusão, contato do responsável e transferências antes de H1.

## 1. Barreiras contra cobrança e acesso ao projeto errado

**Regra de saída segura.** Diante de dúvida sobre o destino, o plano, as permissões ou o custo, continuar apenas com aulas e dados locais. Uma falha no Firebase não deve interromper a publicação do conteúdo público sem conta.

- Único ID Firebase real permitido: `opendataacademy`. Único ID de teste: `demo-opendataacademy`. Nenhuma operação deve depender de qual projeto está selecionado na máquina. Nunca listar nem usar outros projetos para confirmar o isolamento.
- Usar apenas o banco Firestore `(default)` e a instância `opendataacademy-pg`, em `us-central1`. O SQL Connect está em teste gratuito por tempo limitado. Antes do vencimento, decidir entre encerramento, transição ou migração autorizada.
- Não habilitar Cloud Billing. Associar uma conta de faturamento pode [mudar o Spark para Blaze automaticamente](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans). Não aceitar upgrades, trials, créditos ou alertas de orçamento como proteção contra cobrança.
- Excluir Cloud Storage for Firebase, Cloud Functions, Cloud Run, extensões, SMS, exportações gerenciadas, PITR, backups cobrados, TTL administrado e conectores pagos. O [Storage requer Blaze](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024). A cópia local e os arquivos do aluno são a alternativa planejada.
- GitHub Pages permanece em repositório público com runners padrão. Não ativar runners maiores, armazenamento extra, nova hospedagem, servidores, monitoramento pago ou domínio adicional. Validar previamente qualquer efeito sobre a cobrança do DNS existente.
- A equipe deve conseguir operar a plataforma sem Power BI, Microsoft 365, Google Cloud faturado ou o projeto mobile. Licenças já existentes são opcionais para uso administrativo.
- A implantação do Pages continua independente da administração dos serviços Firebase. Não conceder credenciais de nuvem ao CI. Proteger mudanças em regras e aprovar operações administrativas separadamente. Não conceder ao operador de publicação acesso de faturamento.

### Conferência da etapa fechada

Com o Google Cloud CLI autenticado, execute `python3 tools/architecture/verify_pilot.py` somente em contexto administrativo autorizado. O utilitário não aceita parâmetros, não implanta recursos e não lê registros de alunos. Ele confere o plano pelo vínculo de faturamento, compara as regras publicadas com o arquivo fechado e verifica as negativas de acesso público. Depois confere o PostgreSQL, o conector, o app Web e os domínios. Finaliza repetindo a consulta ao faturamento. A validação vale para a etapa sem acesso dos alunos ao Firestore. Não a inclua no CI público.

Em 27/12/2026, a verificação confirmou Spark sem faturamento, Firestore Standard nativo em `us-central1`, leitura individual e listagem anônimas bloqueadas, PostgreSQL 18 na instância mínima e Google ativo.

### Ensaio com duas contas Google

Em 28/12/2026, o [ensaio privado](tools/architecture/sql-connect/README.md#ensaio-técnico-com-duas-contas-google) usou o Spark, o conector de matrícula e o Firestore reais. O site público permaneceu sem cliente de conta. Nenhuma credencial, captura de tela ou identidade de participante faz parte do registro no repositório.

- **Matrícula.** Sem convite, a primeira sessão ficou restrita. Depois da liberação, as duas matrículas foram confirmadas. Manter a matrícula não alterou o registro. Cancelar uma delas preservou a outra e o progresso. Ao final, havia novamente duas matrículas.
- **Progresso.** A primeira conta marcou 01.01. Uma segunda aba inicialmente usou a mesma conta, o que explicava a repetição da aula. Para eliminar a ambiguidade, repetimos o teste com outra origem local e conferência da identidade antes de carregar o perfil. A segunda conta marcou 01.02. Cada documento ficou com uma única aula iniciada. Uma nova sincronização da primeira conta respeitou o intervalo mínimo e não mudou a revisão nem a hora da gravação.
- **Permissões.** O simulador do Firebase avaliou 16 cenários com as regras publicadas. As leituras anônimas de documento e coleção no serviço real devolveram HTTP 403. Após a retirada dos dois convites, as sessões ainda conectadas perderam a consulta de matrícula e voltaram ao caderno do visitante.
- **Encerramento.** Dois documentos de progresso e duas matrículas de teste preservados. Zero convites. O operador restaurou o bloqueio do Firestore, encerrou os dois servidores locais e retirou a autorização temporária do host. O faturamento permaneceu desligado.
- **Limites da evidência.** O ensaio confirmou a separação funcional das duas contas. A tentativa direta de acessar o documento alheio foi testada no simulador e nos emuladores. A repetição em aparelhos físicos diferentes e os testes de duração e consumo continuam em V11.

### Recuperação em outra origem local

Em 28/12/2026, a recuperação usou o mesmo computador com armazenamento separado por origem. Antes da leitura, as duas primeiras aulas apareciam sem marcação. O usuário escolheu a conta na janela do Google e pediu a recuperação. A interface confirmou uma aula recuperada e a renovação da sessão. A 01.01 voltou como iniciada e a 01.02 permaneceu sem marcação. Ao sair, o visitante não viu a aula iniciada.

O Firebase registrou a renovação após o login. A regra temporária passou em 19 cenários simulados e permitiu somente a leitura do documento pelo próprio titular. O ensaio manteve fechados os convites de matrícula. As revisões e os horários dos dois documentos não mudaram. O processo restaurou a versão anterior das regras e retirou o domínio temporário do Auth.

No teste local de conflito, uma edição concorrente impediu que o navegador restaurasse dados sobre uma cópia que deixou de estar vazia. Em um teste separado, duas sincronizações simultâneas nos emuladores preservaram as marcações distintas. Esses casos ainda precisam ser repetidos entre aparelhos físicos.

Após o fechamento, o [ensaio de restauração isolada](tools/architecture/sql-connect/README.md#restaurar-os-dados-de-teste-em-ambiente-isolado) recuperou uma projeção das duas matrículas e dos dois documentos reais com identificadores substitutos. As 172 posições foram conferidas, com novas gerações locais e nenhum convite. A exclusão interrompida foi exercitada somente sobre uma das cópias descartáveis. A segunda sobreviveu sem alteração. A leitura final das origens confirmou valores e horários preservados e faturamento desligado. A operação não criou um backup permanente.




### Antes de alterar os serviços

Não executar estas etapas durante o desenvolvimento local. O responsável pela operação deve registrar somente data, versão, resultado e decisão. Não anexar capturas com dados de conta.

1. Antes de qualquer acesso remoto, conferir o ID literal e a permissão da operação. Parar se o processo herdar projeto, credencial ou configuração global ambígua. Confirmar que o contexto de trabalho é dedicado e restrito.
2. Com autorização específica, obter o plano do Firebase e o estado de faturamento apenas de `opendataacademy`. Exigir Spark e `billingEnabled=false`. Um erro de permissão significa “não verificado”.
3. Conferir o conector `pilot`, as versões das operações, os convites permitidos e a política de expiração. Conferir as regras do Firestore separadamente. Uma conta no Auth não autoriza acesso aos dados por si só.
4. Conferir se o app Web, a região, o banco e os provedores correspondem à etapa aprovada. Se o console sugerir habilitar cobrança ou criar recurso adicional, cancelar.
5. Depois da ação aprovada, repetir a conferência e registrar o resultado. Uma divergência interrompe novas ações. Não alterar contas, excluir recursos ou desvincular faturamento automaticamente.

## 2. Orçamento e dimensionamento

### Franquias de referência

O [Firestore Standard](https://firebase.google.com/docs/firestore/quotas) oferece uma base gratuita por projeto. Os limites de operações diárias são renovados por volta da meia-noite no horário do Pacífico. Não calcular pela meia-noite de Fortaleza. A transferência é mensal e o espaço usado permanece ocupado entre períodos.

- 50.000 leituras de documentos por dia.
- 20.000 gravações por dia.
- 20.000 exclusões por dia.
- 1 GiB armazenado, incluindo a sobrecarga aplicável de documentos e índices.
- 10 GiB mensais de transferência de saída.

Monitorar cada recurso de forma independente. Uma leitura ou escrita não equivale a uma visita. Repetições, leituras por regras, transações concorrentes e novas consultas podem consumir operações extras. Consultar [contabilização do Firestore](https://firebase.google.com/docs/firestore/pricing) antes de mudar o modelo.

O [Authentication](https://firebase.google.com/docs/auth/limits) tem limites próprios, incluindo criação de 100 contas por hora por IP. Uma turma atrás do mesmo endereço pode esbarrar nessa restrição mesmo com pouca atividade no banco. O limite publicado de 3.000 usuários ativos diários de nível 1 no Spark refere-se à configuração **com Identity Platform**. Não extrapolar esse número para toda configuração do Auth nem tomar a capacidade do Firestore como capacidade garantida de login.

### Cenário de planejamento do Firestore

O [teste no Chromium](tools/architecture/sql-connect/sync-browser.mjs) conta as chamadas que saem do navegador para os emuladores. O visitante não consultou o Firestore. Em uma conta autorizada, entrar, editar o perfil, marcar uma aula e sincronizar gerou **duas leituras e duas gravações**. Uma tentativa imediata de sincronizar de novo ficou no navegador. Ao entrar em outro navegador e buscar o progresso sem novas alterações, foram mais duas leituras e nenhuma gravação.

Essas contagens descrevem o teste. Para projetar um dia de uso, o [cálculo local](tools/architecture/check-budget.mjs) usa os mesmos [limites do cliente](tools/architecture/continuity.mjs). Execute `node tools/architecture/check-budget.mjs` ou `make check`.

- **Perfil.** Uma leitura ao entrar e uma gravação por alteração enviada. Uma resposta perdida pode exigir nova leitura. O navegador permite até 12 leituras e 6 tentativas de gravação por conta em 24 horas. Salvar sem mudar os dados não consome uma gravação.
- **Aulas.** Até quatro tentativas por conta e navegador em 24 horas, com intervalo de 15 minutos. Cada tentativa lê um resumo. Se houver mudanças, pode enviar uma gravação. Havendo conflito, o cliente pode reler e tentar gravar mais uma vez. No limite, são oito leituras e oito envios.
- **Total conservador.** São até 20 leituras e 14 envios de gravação por conta e navegador na janela local. A estimativa inclui tentativas rejeitadas. Outro aparelho e a limpeza do armazenamento podem abrir outra janela. O limite local não controla a franquia do projeto.
- **Espaço e tráfego.** Reservar 8 KiB por documento armazenado e por leitura, dois documentos por conta e 31 dias de uso constante. A exclusão de uma conta com os dois documentos gera duas exclusões no Firestore. Somar separadamente as leituras de conferência e as operações administrativas.

**Piloto de cinco pessoas.** Mesmo com duas instalações por pessoa e todas as tentativas consumidas, a projeção é de 200 leituras e 140 envios por dia. A maior fração estimada é 0,7% da franquia diária de gravações.

**Exemplo com 1.000 ativos e 10.000 contas.** Por aparelho, considerar uma entrada por dia, uma edição de perfil a cada dez entradas, cinco leituras de aulas e quatro envios. Com um aparelho por pessoa, são 6.000 leituras e 4.100 envios diários, 1,419 GiB de saída mensal e 0,153 GiB armazenado. As gravações atingiriam 20,5% da franquia.

**Estresse.** Com os mesmos 1.000 ativos em dois aparelhos e todas as tentativas consumidas, seriam 40.000 leituras e 28.000 envios diários. A projeção supera a franquia de gravações. Suspender a expansão e rever os limites antes de chegar a esse cenário.

O cálculo não mede faturamento, tráfego de protocolo, índices ou outros usuários do projeto. A decisão de abrir vagas depende das medições do serviço, das demais franquias e das margens operacionais abaixo. O comando apenas informa a faixa projetada, sem alterar o acesso.

### SQL Connect no Spark · matrícula

O [teste gratuito](https://firebase.google.com/docs/sql-connect/pricing) limita o projeto a 8.200 operações e 330 MiB de saída por dia. No pior caso de uma consulta inicial, uma inscrição e uma confirmação por pessoa, 1.000 participantes fariam 3.000 operações em um dia, aproximadamente 36,6% do limite. Se cada resposta ocupasse 4 KiB, seriam 11,72 MiB de carga útil. Retransmissões, cancelamentos e tráfego adicional precisam ser medidos. Conferir as cotas separadamente, inclusive o espaço do banco. Para o teste iniciado em 27/12/2026, decidir a continuidade antes de 27/03/2027. A data estimada não substitui a consulta ao painel.

O [ensaio PostgreSQL](tools/architecture/sql-connect/recovery.py) usa somente o cluster isolado de testes. Ele exporta a tabela de matrículas com dois registros sintéticos e a restaura em outro banco vazio, sem permissões nem convites. Compara chaves e horários e tenta reinscrever os mesmos alunos. O arquivo temporário é descartado ao final. Ainda é necessário definir responsável, retenção, armazenamento privado e operação do backup da base hospedada antes de receber dados reais.

### Alternativa anterior · dimensionamento do Supabase Free

A [tabela de preços](https://supabase.com/pricing) inclui 500 MB de banco por projeto, 5 GB de saída comum e 50 mil usuários ativos mensais de autenticação de terceiros. Tratar a [franquia da organização](https://supabase.com/docs/guides/platform/billing-on-supabase) como compartilhada quando aplicável. Não somar saída em cache à franquia de respostas privadas. Não contar o mesmo login como duas franquias disponíveis. Usar MB e GB decimais neste cálculo. O Firestore acima usa GiB.

**Banco e disco são medidas diferentes.** Conferir tamanho de tabelas, índices, demais objetos e manutenção. A [documentação de armazenamento](https://supabase.com/docs/guides/platform/database-size) distingue a franquia de 500 MB da ocupação do disco Free de 2 GB. Atingir a franquia pode gerar restrição de uso. O modo somente leitura por ocupação do disco é uma proteção separada, prevista a partir de 95%. Agir antes de qualquer uma delas. Monitorar também latência, falhas e pressão sobre CPU compartilhada. Uma API sem preço por consulta ainda tem capacidade finita.

**Hipótese para matrículas.** Considerar 10.000 alunos com uma matrícula cada, 1.000 usuários diários em um dispositivo e 4.000 usuários distintos no mês que usam a Data API. São três contagens diferentes. Reservar 30 MB para a base inicial, estimar 2 KiB por matrícula incluindo índices e obter até duas respostas de 4 KiB por aparelho por dia. Medir esses parâmetros no piloto. Não manter assinatura Realtime nem consultar a cada navegação.

```python
def estimar_sql(ativos_dia, matriculas, usuarios_mes, aparelhos=1,
                respostas=2, kib_resposta=4, kib_matricula=2, base_mb=30, dias=31):
    banco_mb = base_mb + matriculas * kib_matricula * 1024 / 1_000_000
    saida_gb = ativos_dia * aparelhos * respostas * kib_resposta * 1024 * dias / 1_000_000_000
    maior = max(banco_mb / 500, saida_gb / 5, usuarios_mes / 50_000)
    return round(banco_mb, 2), round(saida_gb, 3), round(100 * maior, 1)


assert estimar_sql(1000, 10000, 4000) == (50.48, 0.254, 10.1)
assert estimar_sql(1000, 10000, 4000, aparelhos=2) == (50.48, 0.508, 10.2)
assert estimar_sql(1000, 100000, 4000)[0] == 234.8
assert estimar_sql(1000, 10000, 30000)[2] == 60.0
```

Nesse exemplo, o banco ocuparia 50,48 MB, a saída seria de 0,254 GB por mês e o uso de identidade externa ficaria em 8%. Dobrar aparelhos dobra a saída nessa simulação. Não duplica as matrículas nem os usuários distintos. O maior percentual calculado cobre apenas essas três dimensões. Verificar separadamente disco físico, restrições organizacionais, recursos de computação e demais serviços. Nunca somar os saldos dos dois provedores.

### Orçamento do portal público

Os [limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) incluem 1 GB para o site publicado e 100 GB de tráfego mensal como limite flexível. No levantamento anterior, os dois runtimes juntos transferiram aproximadamente 16,5 MB compactados em um acesso sem cache. Mil downloads completos de ambos equivalem a cerca de 16,5 GB, além de páginas, dados e ZIPs. Isso não corresponde a mil pessoas únicas. O cache, a plataforma e a edição afetam o volume.

Medir a entrada, busca, primeira aula, primeiro Python e primeiro SQL separadamente no Chromium com e sem cache. Comparar bytes e número de requisições a cada mudança de runtime. Evitar download antecipado dos dois ambientes. Não presumir que a contagem de visualizações do repositório mede tráfego do Pages. Se não houver medição de consumo global, documentar a incerteza e simular cenários. Verificar também [as condições dos runners e artefatos](https://docs.github.com/en/billing/concepts/product-billing/github-actions).

### Transferência medida no Chromium local

Repetir com `node tools/sql-web/measure-local.mjs` após instalar as dependências de navegador. O [medidor](tools/sql-web/measure-local.mjs) serve os arquivos em loopback com gzip nível 6, cache de 600 segundos e contexto novo para cada cenário. A segunda medição abre outra aba no mesmo contexto após fechar a primeira. O teste soma corpos HTTP comprimidos, sem cabeçalhos ou TLS. Cada linha é uma jornada independente. Não somar todas como se fossem uma única sessão.

Medição local em 28/12/2026, com uma nova aba para a segunda execução de cada jornada.

- Início, busca e Meu aprendizado, cada um com 54 requisições e 210.394 bytes.
- Primeira aula com 57 requisições e 233.912 bytes.
- Primeira execução de Python com 64 requisições e 7.871.019 bytes.
- Primeira consulta SQL com 65 requisições e 9.289.128 bytes.

Na repetição, o servidor não enviou novos corpos de resposta em nenhuma das seis jornadas. Antes da mudança, com o mesmo medidor, a busca e a primeira aula transferiam 574.545 bytes cada. As repetições de Python e SQL transferiam novamente 7.501.302 e 8.919.521 bytes, respectivamente. Com o índice e os estilos dos laboratórios Giro e Porto, a entrada da página inicial cresceu 5.371 bytes comprimidos em relação à medição de 205.023 bytes.

A busca consulta um índice bilíngue. Cada aula solicita os scripts da área e os recursos compartilhados que utiliza. A página geral de laboratórios reúne todas as áreas. Em contexto seguro, o portal verifica o SHA-256 dos motores públicos antes de usá-los e tenta reutilizá-los entre abas pela Cache Storage. A chave inclui o caminho e a versão. Esse cache não recebe código do aluno, resultados, dados de perfil ou progresso. Se a cópia estiver corrompida, o navegador tenta baixar outra. Se o armazenamento estiver bloqueado ou cheio, a execução pode prosseguir sem guardar o arquivo. A política de armazenamento do navegador pode remover as cópias. Os motores continuam isolados nos workers das oficinas.

Para o orçamento conservador, reservar aproximadamente 16,42 MB para o par de motores por nova sessão completa. Três mil pares consomem cerca de 49,26 GB antes de incluir páginas, dados e kits. Rever a distribuição dos runtimes antes de promover turmas maiores. Os valores acima são locais e podem mudar com navegador, compressão e política do Pages.

## 3. Quando reduzir ou interromper a sincronização

Para cada serviço, usar o maior percentual observado ou projetado entre seus próprios limites. No Firestore, considerar leituras, gravações, exclusões, espaço e saída. No SQL Connect, considerar operações, saída, espaço e vencimento do teste. As cotas de cada serviço são independentes.

- **Abaixo de 50%** — fluxo normal. Conferir diariamente durante a implantação e em dias de turma. Após estabilização, manter revisão semanal e verificar picos.
- **De 50% a menos de 70%** — investigar origem do crescimento e limitar a duas tentativas totais por perfil e dispositivo em 24 horas. Suspender novas funcionalidades que ampliem consumo.
- **De 70% a menos de 85%** — pausar novas adesões pela interface, oferecer sincronização sob demanda com intervalo e até uma tentativa ordinária por dispositivo ao dia. Se o risco for espaço, restringir novas criações nas regras. Se for saída, reduzir também leituras e reaberturas.
- **A partir de 85%, abuso ou cota esgotada** — desativar a sincronização ordinária, inclusive manual, e novas adesões pela interface. Manter estudo e exportação locais. Se necessário, restringir operações nas regras do projeto educacional, preservando direitos de acesso e exclusão por procedimento assistido quando viável.
- **Volta à operação** — conferir causa e margem recuperada. Começar em modo manual para um grupo limitado, verificar erros e observar o consumo antes de retomar o fluxo normal. Não religar todos os clientes ao mesmo tempo.

As faixas devem ser avaliadas pelo responsável, não por cada navegador. O [painel de uso do Firestore](https://firebase.google.com/docs/firestore/monitor-usage) oferece uma estimativa e pode apresentar atraso. Os limites locais podem ser contornados e não controlam o conjunto da população. A garantia contra cobrança incremental depende da manutenção do Spark sem faturamento e da ausência de serviços pagos. Não há garantia de disponibilidade permanente dentro das franquias.

### Controle operacional proposto

Um arquivo público versionado no Pages, sem segredos, declara edição, prazo de validade e modos independentes para `progress` e `enrollment`. Cada integração aceita um modo entre `off`, `pilot`, `manual`, `reduced` e `normal`. Começar em `off`. Ler somente quando o aluno pedir sincronização ou reabrir uma sessão vinculada. Validar versão, destino e validade antes de enviar identidade ou dados ao respectivo provedor. Resposta ausente, vencida, inválida ou de origem incorreta equivale a `off`. Não iniciar SDK a partir de parâmetros de URL ou de um backup.

Aplicar os intervalos de gravação acima ao progresso. Na matrícula, o modo normal consulta somente ao abrir a área e ao confirmar uma ação. No reduzido, usar a última resposta do aparelho com data explícita e limitar consultas automáticas a uma por dia. No manual, parar inscrições e consultas automáticas. No desligado, indicar indisponibilidade. Preservar o canal de suporte para acesso, cancelamento e exclusão. Quando o problema for autenticação ou vazamento de identidade, suspender ambos os adaptadores.

As quatro faixas de uso correspondem a `normal`, `reduced`, `manual` e `off`, em ordem crescente de consumo. O modo `pilot` usa os limites de `normal` somente para o grupo de teste com acesso permitido pelas regras. Se a projeção do piloto atingir 50%, interromper o ensaio e investigar. Mudanças de modo preservam o histórico de tentativas das últimas 24 horas.

No piloto, a configuração deve expirar em até 24 horas e exigir renovação consciente. Em produção, definir validade e procedimento de renovação antes da abertura. Consultar novamente antes de enviar se a última conferência tiver mais de 15 minutos. Um arquivo estático depende de propagação e cache. Para bloquear clientes antigos ou modificados, usar regras de bloqueio previamente testadas. O modo `off` desativa a sincronização ordinária, sem impedir logout local ou acesso às instruções para exportar e solicitar exclusão.


## 4. Procedimentos de contingência

O mantenedor decide o modo de operação e registra o motivo. Quem cuida do conteúdo consegue publicar uma orientação no portal sem permissão nos provedores. Somente o responsável com acesso restrito ao projeto educacional pode executar a conferência administrativa da seção 1 e aplicar uma regra aprovada. Se esse responsável estiver indisponível, manter o recurso remoto desligado.

### Destino ou cobrança divergente

Interromper a operação antes de aplicar mudanças. Se o portal já oferecer sincronização, publicar `off` no Pages. Registrar o identificador da versão, a etapa e a divergência sem copiar credenciais. Avisar o mantenedor e só retomar após nova autorização e evidências de isolamento, plano e faturamento. Não buscar outro projeto, tentar transferir dados ou “corrigir” a conta global.

### Cota, falha de rede ou indisponibilidade de login

1. Diferenciar falha isolada do dispositivo, restrição de logins por IP e esgotamento de uma franquia. Uma turma pode continuar em modo visitante. Evitar recarregar a página ou repetir logins em massa.
2. Preservar o resumo pendente e identificar para o aluno o último envio confirmado. Oferecer cópia local. Não forçar logout para tentar corrigir a fila.
3. Aplicar o modo da seção 3. Conferir o período afetado. A virada do dia não recupera espaço nem a cota mensal. Se o armazenamento for o problema, suspender novas contas sincronizadas e revisar a retenção acordada. Não apagar contas em massa.
4. Na recuperação, testar uma conta sintética autorizada, comparar revisões e confirmar que a fila esvazia uma única vez. Retomar por grupos, com tempos de espera variados e dentro do orçamento.

### Alternativa anterior · pausa ou restrição do Supabase

O plano Free está sujeito a [pausa por baixa atividade em sete dias](https://supabase.com/docs/guides/platform/free-project-pausing). Acompanhar os avisos do provedor. Evitar tráfego artificial. Ao receber erro de restrição, pausa ou somente leitura, suspender novas operações de matrícula. Preservar o último estado com data e tratar respostas perdidas como pendentes de confirmação. O botão de estudar e o progresso no Firestore continuam independentes quando a sessão é válida.

Conferir o motivo e a janela de recuperação no painel autorizado. Se houver recuperação sem custo, reaplicar as verificações de destino e autorização antes de restaurar. Testar RLS e identidade com as contas de ensaio, consultar as matrículas pendentes e só então reabrir. Não usar o Firestore como cópia emergencial do SQL. Uma pausa longa pode exigir operação assistida. Não assumir restauração automática.

O Free não oferece backups automáticos como recurso incluído no plano. Manter esquema e políticas versionados sem UIDs reais. Antes de receber dados de alunos, ensaiar exportação restrita e restauração em base isolada com perfis sintéticos. Definir responsável, periodicidade, retenção, proteção e prazo máximo de perda tolerável. Sem local privado aprovado e rotina viável, restringir o piloto a dados de teste. Cópias pessoais do aluno não substituem o backup operacional nem autorizam reconstruir matrículas.

### Acesso indevido ou dados de duas contas misturados

Desligar o recurso e, com destino validado, aplicar as regras de bloqueio do Firestore e suspender os convites do SQL Connect conforme o incidente, usando procedimentos previamente testados. O modo do site sozinho não revoga acessos já existentes. Suspender importações e bloquear a exibição de dados de sessão duvidosa. Acionar o responsável pela privacidade para delimitar impacto, preservar evidências mínimas de forma restrita e avaliar comunicações cabíveis. Não publicar arquivos pessoais em issues. Reproduzir com perfis fictícios, corrigir e repetir os testes de autorização, troca e exclusão antes de reabrir.

### Regressão de versão ou perda de dados

Guardar a identificação da última versão compatível do site, das regras e do catálogo. Em caso de regressão, desligar sincronização, voltar à versão estática segura e manter regras restritivas. Um cliente antigo não pode sobrescrever dados de uma edição que desconhece. Quando necessário, disponibilizar apenas leitura local e exportação até existir conversor validado.

Pedir ao aluno que entre na própria conta e confira as contagens na prévia antes de combinar as marcações da cópia com as do aparelho. Reverter código não restaura dados apagados. Sem cópia local e sem resumo remoto recuperável, pode haver perda definitiva. Informar esse limite antes da adesão. Se a infraestrutura gratuita deixar de ser viável, encerrar adesões, comunicar prazo de recuperação, oferecer exportação e executar a política de exclusão aprovada.

## 5. Testes de aceite e evidências

Esta lista define os critérios recorrentes de teste. Para cada execução, registrar commit, ambiente, cenário, resultado esperado e observado, contagem de operações e decisão. Usar dados fictícios e guardar somente evidências sem identificação pessoal. Fluxos de interface precisam cobrir PT e EN, três temas, teclado, telas estreitas e amplas.

- **V01 · Catálogo.** Conferir IDs únicos, 74 aulas e 12 projetos. Trocar idioma e reordenar a visualização sem mudar os estágios. Validar percurso essencial até P12 e entrada em todas as extensões.
- **V02 · Visitante.** Percorrer a grade, executar labs e baixar exercícios sem conta. Verificar ausência de perfil persistente, histórico, sincronização e importação de progresso. No portal estático, verificar zero chamadas a serviços de conta.
- **V03 · Cópias de conta.** Combinar uma cópia duas vezes sem regredir estágios. Testar cancelamento, edição inválida e saída antes da confirmação. Conferir que o perfil fica fora da cópia.
- **V04 · Isolamento.** Simular ID ausente, ID diferente, credencial herdada, emulador ausente e configuração vencida. Exigir falha segura, zero conexões externas e nenhuma alteração de configuração global.
- **V05 · Regras.** Exercitar visitante, proprietário e outro UID, leitura direta, listagem, gravação, exclusão, versões, tipos e tamanhos inválidos. Repetir com regras de piloto, suspensão e bloqueio total. Nenhum acesso indevido aceito.
- **V06 · Sessões.** Cancelar popup, expirar login, trocar conta durante envio e sair sem rede. Verificar editores, resultados, fila e exportações. Testar exclusão interrompida após cada etapa entre PostgreSQL, Firestore e Auth e um segundo aparelho com geração antiga.
- **V07 · Reconciliação.** Duas abas, dois dispositivos, mil ações locais, resposta perdida, conflito e reinício. Obter `3200000` no exemplo da arquitetura, sem regressão, recriação automática ou confirmação falsa.
- **V08 · Consumo.** Simular as fronteiras de 50%, 70% e 85% para cada recurso, inclusive transferência e espaço. Verificar modos, intervalos, novas tentativas e contagem de leituras extras. Uma configuração inválida ou expirada deve resultar em `off`.
- **V09 · Recuperação.** Ensaiar bloqueio, retorno à versão segura e restauração de cópia em outra origem local. Conferir acesso ao curso durante a falha e verificar que nenhuma versão antiga sobrescreve um documento novo.
- **V10 · Privacidade.** Revisar aviso, exportação, retenção, suporte e exclusão. Inspecionar rede, builds, logs e backups para confirmar ausência de segredos e de conteúdo de laboratório enviado ao banco. Conferir isolamento dos ambientes que executam código.
- **V10a · PostgreSQL.** Rodar o ensaio de RLS abaixo. Provar também com a Data API local que os esquemas expostos são mínimos, que a data não pode ser forjada, que um cancelamento antigo não apaga uma nova inscrição e que as regras continuam seguras após uma alteração de versão.
- **V10b · Falhas independentes.** Simular pausa, somente leitura, perda da resposta de inscrição, configuração parcial e cota do Firestore esgotada. Uma falha nunca dispara gravação de contingência no outro serviço. Exigir a mensagem correta em ambos os idiomas e verificar retorno sem duplicidade.
- **V11 · Piloto sujeito a autorização.** Seguir o [roteiro de sete dias e a conferência local](tools/architecture/firestore/README.md#conferência-local-do-diário-v11). Confirmar os destinos do SQL Connect e Firestore, a validade do teste PostgreSQL e o Spark sem faturamento antes e depois de cada alteração. Verificar com a integração hospedada o papel efetivo, `iss`, `aud`, `sub`, provedor, expiração e renovação. Testar chave pública sem identidade, isolamento entre dois alunos e rejeição de sessão inválida. Testar identidades de projetos divergentes somente com substitutos locais. Nenhum token real em relatórios. Comparar operações projetadas e observadas, inclusive no segundo dispositivo. Testar a desativação e o retorno controlado. Não simular esgotamento de cota ou carga em produção.

### Como reproduzir a parte SQL de V10a

Em Linux, como usuário comum com Python 3 e PostgreSQL instalado, executar na raiz do repositório. O programa procura os binários via `pg_config` e nas instalações Linux de PostgreSQL, ou recebe o diretório com `--bindir`.

```sh
python3 tools/architecture/check_rls.py
```

O [programa](tools/architecture/check_rls.py) cria um cluster temporário, desliga TCP, usa socket privado, ignora a configuração da conta e encerra o processo após executar o [ensaio SQL](tools/architecture/enrollment.test.sql). A transação termina em rollback. Não executar o SQL contra um banco existente. A prova parcial passou em PostgreSQL 17 e 18. Os dados fornecidos pelo gateway são simulados. A suíte não acessa Firebase nem Supabase e não comprova que a integração hospedada vai fornecer as mesmas declarações.

### Ensaio entre aparelhos físicos · H2.8

O ensaio local cobre duas sessões de navegador. A etapa física exige dois aparelhos com armazenamento independente e uma conta dedicada ao teste. As contas usadas para validar o login ficam fora dos testes de exclusão.

1. Antes de ativar o ensaio, registrar a autorização, a origem de acesso de cada aparelho, o responsável pela limpeza e a data de descarte. Confirmar o projeto e o faturamento. Os servidores de desenvolvimento aceitam apenas conexões locais. Não abrir a porta do computador para a rede.
2. Conferir a conta nos dois aparelhos. No primeiro, salvar um apelido fictício e um avatar. Entrar pelo segundo e confirmar os dois campos antes de sincronizar. Abrir o editor em ambos e salvar mudanças diferentes. A segunda gravação deve pedir uma decisão sobre o conflito.
3. Com duas aulas sem marcação, iniciar uma diferente em cada aparelho e sincronizar ao mesmo tempo. Depois do intervalo permitido, conferir se os dois aparelhos mostram as duas aulas. Se não houver evidência de gravação concorrente, registrar apenas a convergência.
4. Na janela de recuperação, usar um navegador com armazenamento vazio. Interromper a rede antes de receber a resposta. Conferir se a marcação ficou inteira ou ausente. Se a resposta se perdeu, aguardar o horário indicado. Se a autorização vencer, encerrar a tentativa e preservar a cópia de origem.
5. Conferir a cópia individual e a retenção combinada. Somente com autorização específica para apagar a conta descartável, bloquear as sessões, conferir a exclusão de cada registro e tentar reenviar uma marcação antiga. Verificar a integridade da conta de controle e a limpeza dos dois aparelhos.
6. Registrar contagens, horários e resultados, sem identificadores. Encerrar as permissões temporárias, conferir o bloqueio dos dois serviços e reconfirmar o faturamento. Uma falha de isolamento, custo ou acesso suspende o ensaio.

### Resultado em dois aparelhos

Em 28/12/2026, o teste usou um computador e um Samsung físico por USB. A autenticação e os bancos ficaram nos emuladores locais. Não houve matrícula nem acesso ao projeto hospedado.

1. **Computador.** O perfil fictício recebeu um apelido e o avatar de veleiro. As aulas 01.01 e 01.02 começaram sem marcação.
2. **Chrome no Android.** O apelido e o veleiro apareceram ao entrar. A aula 01.02 foi marcada como iniciada e sincronizada pelo botão da aula.
3. **Computador.** A primeira leitura trouxe apenas a 01.02. A marcação da 01.01 foi combinada com a da 01.02. A conta confirmou as duas e não restaram pendências.
4. **Samsung Internet no mesmo Android.** Outro navegador, com armazenamento independente, recuperou as duas marcações. As aulas 01.01 e 01.02 mostraram “Comecei”. O total de concluídas ficou em zero. Uma conta de teste sem convite não teve acesso ao progresso da primeira.
5. **Encerramento.** Saída das contas e remoção dos encaminhamentos temporários. Os dados do ensaio são fictícios. O teste não avaliou uma segunda sincronização na mesma janela do Chrome, nem o login Google real pelo telefone.

### Interrupção antes do login no Android

Em 28/12/2026, o [ensaio de recuperação](tools/architecture/sql-connect/README.md#recuperar-em-um-perfil-vazio) abriu uma janela de leitura para uma única conta autorizada. O simulador do Firebase aprovou os 35 cenários da regra. A porta 19378 foi encaminhada por USB. A conexão caiu antes da entrada no Google. O servidor encerrou a sessão e restaurou o bloqueio do Firestore e a lista de domínios do Auth.

A conferência administrativa posterior encontrou dois documentos de progresso na revisão 1, ambos com horário de atualização anterior ao ensaio. Restaram duas matrículas, nenhum convite e nenhuma autorização de acesso remoto ao Firestore pelo portal. O faturamento permaneceu desligado.

O teste revelou que uma falha do ADB ao consultar o aparelho desconectado interrompia as conferências finais depois de fechar as permissões. A rotina agora compara os dois documentos e verifica o estado fechado também nesse caso. O [teste local](tools/architecture/check_restore.py) cobre a interrupção. Se o verificador não confirmar todos os itens, trate o encerramento como incompleto.

### Recuperação no Android com conta real

Em 28/12/2026, repetimos o teste no Chrome do Samsung por USB. O simulador aprovou os 35 cenários das regras. Durante a janela de teste, só a conta escolhida podia ler o próprio documento de progresso. A pessoa selecionou a conta no Google e tocou em **Recuperar progresso**.

O Firebase confirmou a entrada. O portal informou que renovou a sessão e recuperou uma aula. Conferimos as duas marcações na lista de aulas do telefone.

- **01.02** apareceu como “Comecei” e como sugestão para continuar os estudos. Era a aula iniciada no computador com essa conta.
- **01.01** apareceu como “Ainda não comecei”. A marcação de início pertencia à outra conta.

Após sair do portal, encerramos o servidor e o encaminhamento USB da porta 19378. A verificação final confirmou o bloqueio do Firestore, a remoção do domínio temporário do Auth e o faturamento desligado. Os dois documentos permaneceram na revisão 1, sem mudança nos horários de atualização. As duas matrículas foram preservadas e não havia convites ativos.

Esta etapa verificou apenas a recuperação do computador para o celular. O teste seguinte também incluiu envios pelo telefone.

### Perfil e progresso entre aparelhos com contas reais

Em 28/12/2026, usamos a [prévia de sincronização](tools/architecture/sql-connect/README.md#sincronizar-entre-computador-e-android-com-contas-reais) no computador e no Chrome de um Samsung físico. A conexão com a prévia passou pelo USB. O login Google, o Firestore e o SQL Connect eram do projeto `opendataacademy`. As duas contas já tinham matrícula. Cada uma tinha uma aula iniciada e nenhuma tinha apelido ou avatar gravados no portal.

**Acesso.** A janela de 30 minutos permitia consultar e gravar os documentos do próprio usuário. As regras bloqueavam a exclusão pelo cliente. O simulador aprovou 36 verificações, incluindo a recusa de exclusão pelo próprio titular nos dois conjuntos de documentos. As tentativas anônimas de listar e ler dados de perfil e progresso receberam HTTP 403.

**Perfil.** No computador, a conta usada no telefone recebeu um apelido e o avatar de farol. O editor do Samsung mostrou os dois dados no primeiro login, antes de sincronizar as aulas. Pelo celular, trocamos o apelido e escolhemos o veleiro. Na entrada seguinte no computador, o editor mostrou o novo apelido e o veleiro selecionado. A outra conta manteve um apelido diferente e o avatar de pessoa ao sair e entrar novamente. As duas sessões coexistiram em abas do mesmo navegador. Sair da conta de controle preservou a sessão da outra aba.

**Progresso.** No início, a conta usada nos dois aparelhos tinha a aula 01.02 e a de controle tinha a 01.01. As duas estavam na revisão 1.

1. No computador, iniciamos a 01.03 e sincronizamos. O documento passou à revisão 2 com a 01.02 e a 01.03.
2. Antes da sincronização, o Samsung ainda mostrava a 01.03 como “Ainda não comecei”. Iniciamos a 01.04 nesse aparelho e sincronizamos. O telefone recebeu a 01.03 e enviou a 01.04 na mesma operação. A revisão 3 continha as três aulas iniciadas e nenhuma concluída.
3. No computador, uma tentativa antes do intervalo de 15 minutos mostrou o horário da próxima sincronização permitida. Sair e voltar à conta não reiniciou o intervalo.
4. Às 10h02 de Fortaleza, o computador recebeu a 01.04. O recibo indicou três aulas marcadas. Nos dois aparelhos, as aulas 01.02, 01.03 e 01.04 estavam como “Comecei” e a 01.01 como “Ainda não comecei”. A conta de controle continuou apenas com a 01.01.

**Encerramento.** A última sincronização no computador manteve a revisão 3 e o horário da gravação feita pelo telefone. A conta de controle permaneceu na revisão 1. Os horários dos dois documentos de perfil também permaneceram iguais aos observados antes da última leitura. As duas matrículas foram preservadas. Confirmamos zero convites, regras fechadas, remoção do domínio temporário e do encaminhamento USB, com faturamento desligado.

Neste ensaio, o perfil era carregado ao entrar e as marcações exigiam **Sincronizar progresso**. A [prévia local atual](tools/architecture/sql-connect/README.md#como-funciona-a-sincronização) faz isso automaticamente. O total de concluídas continua em zero para quem apenas iniciou as aulas. Este teste sequencial não comprova como o serviço se comporta diante de gravações simultâneas.

### Edições concorrentes e perda de confirmação

Em 28/12/2026, repetimos o ensaio em uma [prévia com falhas controladas](tools/architecture/sql-connect/README.md#gravações-concorrentes-e-perda-de-confirmação). A primeira conta foi usada no computador e no Samsung. A segunda serviu de controle. A prévia não alterou o relógio dos aparelhos nem as cotas do piloto.

**Edição do perfil.** Abrimos o editor nos dois aparelhos com o veleiro selecionado. No computador escolhemos o avatar de pessoa, sem salvar. No telefone escolhemos o farol e salvamos. Ao tentar salvar a edição antiga do computador, o portal avisou que o perfil havia mudado em outro aparelho. Cancelamos a edição e reabrimos o formulário. O farol aparecia selecionado. Restauramos o veleiro a partir da versão atual.

**Confirmação perdida.** A primeira tentativa no telefone usou uma aba anterior da prévia, sem a pausa de teste. O telefone enviou a 01.06 e criou a revisão 4. Em seguida, o computador enviou a 01.05. O Firestore aceitou a revisão 5, mas a prévia descartou a confirmação antes que o portal pudesse registrar o sucesso. O computador informou que não conseguiu confirmar o envio e preservou a marcação ao trocar de tela. O documento remoto continha as aulas 01.02 a 01.06. Foram duas gravações em sequência. Esse resultado não demonstra concorrência.

**Retomada.** O projeto P01 foi marcado como iniciado no computador enquanto a confirmação da 01.05 ainda estava pendente. Às 10h43 de Fortaleza, a nova sincronização trouxe a 01.06, preservou a 01.05 e enviou o P01. A revisão 6 ficou com cinco aulas iniciadas e um projeto iniciado. O recibo usava “aulas” para o total. O texto foi ajustado para “etapas” em português e “steps” em inglês.

**Limite do ensaio.** O telefone ficou bloqueado antes da segunda tentativa. A colisão de duas gravações de progresso e o descarte de uma resposta durante a recuperação em perfil vazio foram validados apenas localmente. Para repetir em aparelhos físicos, confira os avisos do modo de teste nas duas páginas recém-abertas e escolha etapas ainda sem marcação. O computador utilizou as quatro tentativas do período. Aguarde a liberação de cota antes de repetir.

**Encerramento.** Saímos da conta no computador e encerramos o acesso remoto nos dois aparelhos. Após o desbloqueio do Samsung, às 10h46 de Fortaleza, o Chrome ainda mostrava a cópia local da última sincronização. Usamos **Sair** e confirmamos que o portal voltou a exibir **Entrar com Google**, sem o perfil ou as marcações na tela. Não reabrimos o acesso nem iniciamos outra sincronização.

A verificação confirmou os dois servidores fechados, a retirada da porta USB e do domínio temporário, as regras de bloqueio do Firestore, duas matrículas, zero convites e faturamento desligado. A conta de controle permaneceu na revisão 1 e os horários de atualização do perfil e do progresso dela não mudaram.

### Critério de abertura

V01 a V10b são locais e precisam passar antes de pedir ativação. Os emuladores não comprovam custos, entrega do OAuth real, latência regional ou comportamento de cotas em produção. Essas diferenças ficam para V11. Começar com até cinco contas de teste autorizadas, durante sete dias, com revisão diária e renovação explícita do modo de piloto. É uma proposta de ensaio técnico, independente da avaliação pedagógica com alunos.

Só propor ampliação com V11 aprovado, zero incidente de isolamento ou perda de dados, rotina de suporte testada e projeção abaixo de 50% em cada franquia dos dois provedores para o próximo grupo. Conferir também os limites de login e Pages. Se faltarem evidências, expirar o piloto, manter o portal local e registrar o que precisa ser corrigido. Nenhuma etapa promove automaticamente o ambiente ou o plano de cobrança.
