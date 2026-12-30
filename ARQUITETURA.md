# Open Data · arquitetura do progresso do aluno

**Piloto de 27/12/2026 · Spark sem faturamento · portal sem acesso remoto.**

O [PostgreSQL do Firebase SQL Connect](tools/architecture/sql-connect/README.md) é o destino do piloto de matrículas em `opendataacademy`. O teste dura 90 dias. Os trechos sobre Supabase e PostgREST registram a alternativa estudada localmente e não orientam a implantação no SQL Connect. O acesso pelo portal depende dos testes de autorização e isolamento previstos na etapa H.

[Roadmap](ROADMAP.md) · [Capacidade e operação](OPERACAO.md) · [Plano pedagógico](PLANO.md) · [Piloto com alunos](PILOTO.md)

## O que já se pode executar localmente

O [guia do laboratório](tools/architecture/README.md) separa quatro ambientes. O portal abre um caderno no IndexedDB apenas para quem entrou na conta. Quem visita pode praticar com rascunhos temporários na aba. A demonstração usa duas sessões fictícias e renderiza o mesmo painel de progresso com dados em memória. Os emuladores verificam as regras reais em uma rede de teste fechada. PostgREST recebe uma identidade de teste local. Não existe integração ativa com provedores hospedados.

A versão local não solicita login para estudar. A prévia integrada usa apenas contas fictícias. A autorização de contas reais, a política de privacidade aplicável ao piloto e as decisões de produção continuam na etapa H. As seções seguintes descrevem o contrato de destino e indicam onde a versão local tem alcance menor.

## 1. Decisão e limites

### A experiência que queremos preservar

Uma aluna entra na conta e começa a aula 07.03 no computador da faculdade. Depois de simular uma falha de publicação, ela marca seu avanço e sincroniza o progresso. Em casa, entra na mesma conta pelo celular e sincroniza para recuperar a marcação da aula. O código do exercício ficou no computador da faculdade. A matrícula no percurso continua disponível mesmo que ela decida apagar todo o progresso. Se o sistema de matrículas ficar indisponível, ela ainda pode estudar e salvar o exercício.

Para isso, cada informação tem um responsável. **O PostgreSQL do SQL Connect receberá os vínculos acadêmicos. O Firestore no Firebase Spark guardará o estado de estudo.** A identidade virá de um único login pelo Firebase Authentication. O portal público fica no GitHub Pages e o trabalho detalhado permanece no navegador. A sincronização é opcional.

### Limites da decisão

1. **Orçamento adicional de R$ 0.** Usar Spark sem faturamento. O banco do piloto tem prazo limitado. Manter o estudo local disponível quando a cota ou o teste terminar.
2. **Destinos separados.** O único projeto Firebase real admissível é `opendataacademy`. O projeto mobile fica inteiramente fora do escopo, inclusive consultas, credenciais e testes. A integração do portal com o banco permanece desligada.
3. **Cada ação tem um único destino remoto.** Matricular é uma transação no PostgreSQL. Salvar o progresso é uma transação no Firestore. O portal combina as respostas ao exibir a área pessoal. Nenhum gatilho copia os mesmos dados de um banco para outro.
4. **Ativação futura.** Este plano e seus testes locais não autorizam criar serviços, registrar aplicativos, mudar DNS, publicar regras ou implantar código. As decisões remotas estão no [roadmap](ROADMAP.md). Mesmo que ambas as integrações fiquem suspensas, aulas, labs e downloads continuam públicos enquanto o Pages estiver acessível. Atividades ao vivo ainda dependem das APIs públicas e têm cópias locais.

### Como avaliar o resultado

- Uma pessoa deslogada percorre as 86 unidades em PT e EN sem uma única requisição ao Firebase. Nenhum login anônimo automático.
- Após autorização, concluir duas aulas em dispositivos diferentes preserva os dois avanços quando ambos sincronizam. Um envio repetido não cria nova tentativa.
- Negar a rede de cada provedor separadamente, cancelar o login, perder a sessão ou atingir a cota preserva os rascunhos e o acesso aos labs. O aluno distingue o que foi salvo no aparelho do que foi confirmado na conta.
- Uma pessoa não consegue ler, listar, alterar ou apagar o progresso de outra. Dados de uma sessão não aparecem na seguinte em um computador compartilhado.
- Um teste ou comando com projeto ausente, diferente ou ambíguo termina antes da primeira operação remota. Nenhum job do Pages recebe credenciais administrativas de qualquer provedor.

## 2. O que existe e o que muda

O app Web, o provedor Google, o conector SQL Connect e o Firestore Standard existem em `opendataacademy`. A base documental permanece [fechada para clientes](tools/architecture/firestore/locked.rules). O conector exige convite. O [ambiente de desenvolvimento](tools/architecture/sql-connect/README.md) usa emuladores separados dos serviços hospedados. O site público continua sem acesso aos bancos.

- O [roteador](framework/app.mjs) abre a unidade pelo curso e pela edição e carrega os simuladores sob demanda. As rotas de aula seguem o formato `#/{idioma}/{curso}/{edição}/{unidade}`.
- O [piloto de contas](framework/progress.mjs) exporta as marcações de estudo. Os editores oferecem downloads próprios para o código e os arquivos de exercícios.
- Os rascunhos dos laboratórios ficam na aba. A [bancada de ingestão](docs/ingest/bench.js) usa um checkpoint temporário para visitantes e uma transação local do IndexedDB por conta para quem entrou.
- As atividades permanecem bilíngues. Uma aula tem a mesma identidade nos dois idiomas. Código, textos e evidências que dependem de idioma ou moeda permanecem separados.
- A produção é estática. O [workflow atual](.github/workflows/pages.yml) publica a pasta `docs`. Manter exemplos de regras, planejamento operacional e testes fora dela. Nenhuma configuração privada pode entrar no repositório público.

## 3. Componentes propostos

```text
GitHub Pages ── aulas, manifesto da edição, runtimes, exercícios e kits
     │
     ▼
Navegador ── PT/EN ── execução isolada de Python e SQL
     ├── IndexedDB por perfil ── rascunhos, fila de progresso, exportação
     ├── APIs públicas ── somente nas atividades que pedem dados ao vivo
     │
     └── Após escolha do aluno
           Firebase Auth (Google) ── sessão única e ID token
             ├── regras do Firestore ── progress/{uid}
             └── SQL Connect ── conector pilot ── PostgreSQL 18
                               ├── pilot_member · convites
                               └── enrollment · matrículas
```

O Firestore valida cada operação pelas regras da base. O SQL Connect valida a conta Google e confere o prazo do convite no servidor, inclusive ao cancelar uma matrícula. O aluno não escolhe o UID nem a edição que o banco grava. O progresso declarado pelo estudante serve ao acompanhamento pessoal. Notas oficiais e certificados exigiriam uma avaliação independente.

### Fronteiras de implementação

- **Catálogo** expõe IDs estáveis, edição, competências e pré-requisitos. A ordem mostrada na tela pode mudar sem trocar a identidade dos registros.
- **Estado de estudo** recebe ações como iniciar, praticar, concluir e pedir revisão. Calcula progresso, sugestões e pendências a partir do catálogo. Uma tradução ou atualização de layout não deve zerar avanços.
- **Persistência local** oferece leitura por perfil, gravação atômica do resumo e da pendência, importação, exportação e limpeza. As aulas deixam de chamar diretamente as APIs de armazenamento, uma família por vez.
- **Identidade** carrega o SDK Web modular apenas por ação do aluno. Controla sessão, troca de conta e reautenticação. O modo visitante funciona sem baixar o SDK.
- **Progresso** expõe `loadProgress`, `mergeProgress` e `deleteProgress`. Só esse adaptador conhece o documento remoto, suas regras de versão e a fila de sincronização.
- **Matrícula** oferece consulta, inscrição e cancelamento. Só esse adaptador conhece a URL do conector e a chave da matrícula. Nenhum componente recebe um cliente SQL genérico. Testes de interface podem substituir cada adaptador isoladamente.
- **Interface** mostra o estado do salvamento, oferece exportação e explica limites. Não controla permissões. Nenhuma aula aguarda a resposta de autenticação para renderizar.

A primeira versão usa as APIs gerenciadas dos dois provedores. Dispensa backend próprio, credencial administrativa no portal e execução remota do código do aluno. O acesso direto pelo SDK reduz infraestrutura e limita o que podemos garantir sobre auditoria, antifraude e métricas globais.

## 4. Ambientes e isolamento

### Desenvolvimento e CI

Usar apenas o projeto de demonstração `demo-opendataacademy` no [Emulator Suite](https://firebase.google.com/docs/emulator-suite/connect_firestore), com Auth e Firestore locais e dados sintéticos. O prefixo `demo-` evita associar recursos reais. Um emulador ausente deve causar falha no teste, sem tentativa de conexão à produção.

- Fixar versões da CLI, SDK, Java e ferramentas de teste em arquivos do projeto quando forem implementados. Executar com diretório de configuração temporário e sem herdar conta da CLI, credenciais de aplicação, tokens, arquivos de serviço ou projeto padrão da máquina.
- Passar o identificador de demonstração explicitamente em cada comando. Não executar comandos que troquem o projeto padrão, alterem a conta global, enumerem projetos ou inicializem recursos reais. Nenhum alias `default` apontando para produção.
- Separar download das dependências da execução. Depois de preparar o ambiente, permitir apenas loopback nos testes de integração com Firebase, incluindo os processos fora do navegador. Testes de APIs públicas continuam no workflow separado.
- Criar testes negativos com IDs fictícios, por exemplo `demo-invalido` e `outro-exemplo`. Verificar zero chamadas externas e ausência de escrita em configurações globais. O outro projeto real jamais será usado como caso de teste.

No lado relacional, começar pelo [ensaio com PostgreSQL descartável](tools/architecture/check_rls.py). Em seguida testar a Data API local com identidades sintéticas. Não reutilizar projeto vinculado, configuração global, conexão SQL preexistente ou arquivo de ambiente pessoal. Os tokens de demonstração dos emuladores nunca devem ser aceitos por serviços hospedados.

### Firebase no piloto

Os componentes de Auth, SQL Connect e Firestore pertencem somente ao projeto educacional. O [verificador de leitura](tools/architecture/verify_pilot.py) compara a configuração hospedada com a etapa fechada do piloto. Qualquer abertura posterior exige atualizar o critério e validar as novas regras de acesso.

Usar contexto administrativo dedicado, com acesso limitado ao projeto educacional e sem permissão para associar faturamento. Se a conta disponível também administrar outros projetos, criar um contexto segregado e validar seu escopo antes de permitir alterações. Nenhuma chave privada no navegador, no repositório ou no Pages.

A verificação de destino deve rodar **antes** da inicialização remota e de cada operação administrativa.

1. Validar localmente o ambiente, o diretório do repositório, a operação permitida e o ID literal `opendataacademy`. Recusar projeto implícito, alias, flags extras ou variáveis que apontem para outro destino. Em caso de divergência, parar sem consultar nada.
2. Com autorização para aquela etapa, consultar somente o recurso com esse ID. Conferir estado ativo, número do projeto, plano Spark e `billingEnabled=false`. Falha de leitura, ausência de evidência ou alteração de plano interrompe o procedimento.
3. Registrar o número validado e, após cadastro, o app ID Web aprovado. Verificar correspondência entre ID, número, app, domínio de autenticação e banco `(default)`. A configuração pública Web é identificadora. A proteção dos dados depende das regras e do isolamento das credenciais. Ver [chaves do Firebase](https://firebase.google.com/docs/projects/api-keys).
4. Revisar o diff da operação. Publicar somente o recurso aprovado, com destino explícito. Não usar deploy geral, Firebase Hosting, extensões, importação de recursos, alteração de permissões da organização ou reaproveitamento de OAuth do aplicativo mobile.
5. Conferir o mesmo destino e o faturamento após a alteração. Guardar versão, responsável, data e resultado, sem e-mails de alunos, tokens ou segredos. Uma divergência congela as operações, sem tentativa automática de corrigir o faturamento.

O site estático não tem como consultar com segurança o faturamento da organização. A verificação de plano é administrativa. A interface só pode desabilitar a sincronização por configuração ou por falha.

## 5. Identidade e experiência do aluno

### Primeira versão

Começar com [Google via Firebase Authentication](https://firebase.google.com/docs/auth/web/google-signin) e testar [GitHub](https://firebase.google.com/docs/auth/web/github-auth) numa etapa posterior. Um provedor reduz o risco inicial de contas duplicadas. O segredo de OAuth do GitHub fica nas configurações do provedor, nunca no site. Não habilitar SMS, autenticação por telefone ou upgrade para Identity Platform.

- **Visitante.** Acesso integral a aulas, códigos e laboratórios. Sem perfil editável, histórico, revisão agendada ou cópia de progresso. O trabalho da aba é temporário.
- **Entrada.** Usar popup iniciado por clique e [persistência de sessão](https://firebase.google.com/docs/auth/web/auth-state-persistence) por padrão. Se o navegador bloquear a janela, explicar como tentar de novo e manter o modo local. Validar Safari e dispositivos móveis antes de escolher outro fluxo.
- **Primeiro acesso.** Uma conta autorizada abre seu próprio caderno. Nenhum dado da prática anônima é importado. A matrícula é opcional.
- **Troca de conta.** Cancelar callbacks antigos, fechar o contexto de dados, limpar memória, editores e resultados, invalidar filas em execução e abrir apenas o perfil do novo UID. Em dispositivo compartilhado, oferecer sessão temporária sem persistir conteúdo pessoal e explicar que pendências precisam ser exportadas antes de sair.
- **Saída.** Informar se há dados sem confirmação. Oferecer sincronizar, exportar ou descartar a cópia local da conta. Confirmar antes de descartar. Desconectar mesmo se o serviço remoto estiver fora do ar, sem enviar pendências para o próximo usuário.
- **Vários provedores.** A chave é o UID. Nunca mesclar por e-mail ou nome. Se o segundo provedor for adicionado, vincular apenas após autenticar novamente a conta existente e confirmar o vínculo.

### Um login para dois serviços

O [adaptador do Google](tools/architecture/sql-connect/google.mjs) usa o Firebase Auth com sessão em memória. O botão de login inicia o fluxo. O token da conta ativa acompanha as operações de matrícula, de perfil e de sincronização automática. A troca de conta invalida as respostas pendentes.

O [conector](tools/architecture/sql-connect/dataconnect/pilot/operations.gql) oferece apenas `MyEnrollment`, `Enroll` e `Withdraw`. A identidade vem de `auth.uid`. O convite válido, a verificação do e-mail e o provedor Google são conferidos no servidor. A chave fixa o percurso e a edição. O cancelamento confere também o instante da inscrição para que uma resposta atrasada não remova uma nova matrícula.

O [adaptador do progresso](tools/architecture/sql-connect/progress.mjs) faz uma leitura individual e usa a versão exata do documento como pré-condição de gravação. Se outra sessão chegou antes, uma única releitura permite identificar a mudança de versão. A combinação exige a mesma geração de documento. Uma cópia excluída ou substituída não é recriada por uma sincronização atrasada de geração conhecida. A resposta só atualiza o caderno do perfil que iniciou a operação.

O ensaio anterior com PostgREST e RLS permanece como comparação local. Seus scripts usam uma base descartável com papéis de teste.

### Origem e domínio

Hoje o portal usa `marquesantero.github.io/opendata/`. Outras páginas desse mesmo host compartilham a origem do navegador. O caminho `/opendata/` sozinho não isola dados. Recomenda-se uma origem dedicada antes da abertura pública de contas, como `opendata.intentus.dev`, se o DNS existente permitir sem custo novo.

Esta é uma decisão futura. Antes de mudar, validar [domínio no GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages), HTTPS, rotas, origens OAuth, dependências e estratégia de retorno. Não modificar o domínio raiz, e-mail ou outros subdomínios. Se a origem não for considerada segura ou depender de pagamento, manter o portal no modo visitante.

Se a origem do portal mudar, o aluno pode entrar com a mesma conta, recuperar o perfil e sincronizar o progresso. Rascunhos temporários devem ser baixados antes de fechar a aba.

## 6. Dados e contrato de sincronização

### O que fica em cada lugar

**Catálogo público.** Aulas, textos, gabaritos, modelos, critérios, traduções e dados fictícios seguem no Git. O cliente resolve títulos e traduções pelo manifesto da edição. O banco relacional aceita apenas chaves de percursos e edições publicadas.

**Apenas no aparelho.** Código, SQL, notas livres, erros, histórico detalhado de tentativas, respostas escritas, arquivos enviados, resultados, projetos e checkpoints de ingestão. O estudante escolhe quando exportar. O JSON de progresso pode conter informações privadas. Orientar a não publicá-lo no GitHub.

**Firestore · resumo remoto opcional.** Estado de cada unidade e edição do catálogo, versão do formato, número da revisão e data de sincronização. Calcular percentuais e próximas sugestões no navegador. Na primeira versão não sincronizar favoritos, agenda de revisão, posição exata do cursor, tema ou tempo de estudo. Essa redução permite um limite previsível por conta.

**PostgreSQL · vínculo acadêmico.** No piloto, uma matrícula voluntária por aluno, percurso e edição. A inscrição permite guardar o percurso escolhido. Um aluno pode praticar qualquer conteúdo antes de se matricular. Cancelar a matrícula preserva o progresso, e apagar o progresso preserva a matrícula.

**Identidade.** O provedor e o Auth processam os dados de login. O nome original do Google serve como sugestão de exibição. Não copiar automaticamente nome, e-mail ou fotografia para o Firestore. Tratar o UID e o apelido como informações pessoais.

**Perfil no Firestore.** O documento privado `profiles/{uid}` contém apenas `nickname` (até 32 caracteres) e `avatar` (inicial ou uma das três ilustrações locais). O [adaptador](tools/architecture/sql-connect/preferences.mjs) faz uma consulta por entrada autorizada e grava quando o estudante escolhe **Salvar na conta**. Usa a [pré-condição da versão lida](https://firebase.google.com/docs/firestore/reference/rest/v1/Precondition) para evitar sobrescritas silenciosas. Se outro aparelho tiver editado, o aluno escolhe entre cancelar e confirmar outra vez. O portal só busca o perfil ao entrar ou ao conferir uma falha, sem consultas a cada aula.

### Estrutura local proposta

O [caderno local](docs/grade/notebook.js) usa um registro por conta em IndexedDB, isolado por projeto e identidade. A conta pode ter marcações pendentes mesmo sem matrícula. Nenhum caderno é aberto para o visitante.

O caderno contém um resumo de estudo, uma cópia das preferências e lembretes locais. O desenho abaixo descreve opções futuras para contas autenticadas.

- `units[profile, unitId]` guarda estágio, edição e referência da última prática.
- `drafts[profile, unitId, step, language, currency]` guarda a versão corrente. Consolidar edições localmente e sinalizar erro de gravação. Um rascunho não vai para a fila remota.
- `attempts[profile, activityId, attemptId]` guarda os resultados recentes, sem duplicar a saída inteira. Limite inicial de dez tentativas por atividade e 500 por perfil, com resumo das anteriores. Avisar sobre a retenção e oferecer exportação. Não remover código ou arquivos pessoais automaticamente.
- `reviews[profile, skillId]` guarda a próxima revisão e a evidência que motivou a sugestão. A primeira versão preserva o lembrete de três dias.
- `sync[profile]` mantém última revisão confirmada, geração remota vinculada, versão da alteração local, resumo pendente, tentativas recentes e próxima janela de envio. Um único registro agregado por conta substitui uma fila infinita de eventos.

Testar navegação privada, falta de espaço, falha de IndexedDB e interrupção durante migração. Quando persistir for impossível, informar “Só nesta aba”, manter o exercício em memória e permitir exportação imediata. Nunca mostrar “Salvo” se a transação local falhou.

### PostgreSQL · o vínculo do aluno com o percurso

No banco `academy`, a relação é `public.enrollment(learner_uid, track_id, edition, enrolled_at)`. A chave primária usa os três primeiros campos. O horário é atribuído pelo banco. No piloto, apenas o percurso `data-engineering` na edição `2026.12` é admitido. O identificador do percurso é uma proposta interna associada ao manifesto da grade. A lista de edições válidas poderá virar uma tabela de referência gerada a partir do Git quando houver várias edições.

- **Inscrição.** Exigir ação explícita com sessão válida e rede. Enviar apenas os três campos da chave. Confirmar após resposta do servidor. Em caso de resposta perdida ou conflito de unicidade, consultar a chave exata do próprio usuário. A matrícula existente com a mesma chave representa sucesso. Não substituir sua data original.
- **Cancelamento.** Pedir confirmação, apagar a chave exata e verificar ausência. Falha de leitura ou falta de permissão equivale a estado desconhecido. Revalidar o vínculo antes de repetir. Não reenviar inscrições ou cancelamentos automaticamente após voltar à rede.
- **Concorrência.** Uma resposta atrasada nunca substitui uma consulta mais recente. Após duas ações em aparelhos diferentes, recarregar o estado confirmado. Exibir data da última consulta quando o dado estiver em cache. Se for preciso preservar histórico de cancelamentos ou impedir exclusão de uma nova inscrição com uma chave reutilizada, introduzir uma geração de matrícula antes de habilitar esse fluxo. No piloto, comparar também `enrolled_at` no cancelamento.
- **Acesso.** O aluno só pode consultar, inserir e remover seus vínculos. Sem atualização, alteração da data, escolha de papel ou gravação de notas. Bloquear leitura por outras funções, views e permissões herdadas. A lista de participantes reais do piloto fica fora do Git.
- **Expansão.** Competências, avaliações revisadas e certificados são candidatos relacionais. Cada um exige uma decisão futura sobre autoria, retenção e autorização. A matrícula não é prova de conclusão. Não calcular aprovação consultando o documento que o próprio aluno pode alterar.

### Firestore · um documento remoto por aluno

O piloto mantém um documento `progress/{uid}` no banco `(default)`. Uma leitura recupera os cinco cursos. As alterações pendentes compartilham uma gravação com controle de revisão. O perfil e a matrícula continuam separados. Uma nova matrícula no PostgreSQL não é necessária para guardar o progresso de outro curso.

Na versão 4, `courses` separa curso e edição. Cada entrada usa posições fixas para registrar o estágio das unidades, os acertos, a última atividade e as datas. Os campos `areas` e `continuation` preservam o resumo de Engenharia de Dados. O [contrato de compilação](tools/architecture/course_site.py) confere as duas línguas e a ordem dos identificadores antes de montar o piloto. Ao mudar os critérios, defina outra edição ou faça uma migração explícita. Atualize também as [regras do ensaio](tools/architecture/firestore.rules) e o [teste de compatibilidade](tools/architecture/sql-connect/check-portfolio.mjs).

O [cliente](tools/architecture/sql-connect/progress.mjs) lê as versões 1 e 3. A primeira mudança efetiva atualiza o formato, mantendo a geração. Se dois dispositivos gravarem sobre a mesma revisão, o segundo relê a versão confirmada e combina os acertos. A posição mais recente de cada curso usa o horário registrado pelo navegador. Relógios desajustados podem afetar a ordem de retomada. Os rascunhos continuam locais.

O exemplo abaixo mostra a versão 1 usada no ensaio de compatibilidade. O campo `updatedAt` é um Timestamp do servidor, aqui representado em texto.

```json
{
  "schemaVersion": 1,
  "catalogVersion": "2026.12",
  "generation": "a61d4378bd1a4d509503b7f0f9d62f48",
  "revision": 7,
  "updatedAt": "2026-12-27T15:40:00Z",
  "areas": {
    "a01": "3333321",
    "a02": "2100000",
    "a03": "210000000",
    "a04": "0000000",
    "a05": "0000000",
    "a06": "0000000",
    "a07": "0000000",
    "a08": "0000000",
    "a09": "0000000",
    "a10": "0000000",
    "a11": "0000000",
    "a12": "0000000"
  }
}
```

O aplicativo trabalha internamente com IDs como `03.04`. Só o adaptador converte a representação para doze sequências de caracteres, permitindo validar tamanho e valores nas regras. Cada posição corresponde a um ID congelado no manifesto da edição. A área 03 tem oito aulas e o projeto. As demais têm seis aulas e um projeto. As posições de `a03` na edição 2026.12 são `03.01` a `03.08`, seguidas de `P03`. Assim, `210000000` registra prática na primeira aula, início na segunda e ausência de registro nas demais.

- `0` indica ausência de registro. `1` indica início por ação do aluno. `2` indica ao menos uma tentativa prática. `3` indica conclusão declarada após apresentar os critérios de aceite. Abrir uma página, ver a solução ou restaurar um rascunho nunca demonstra domínio.
- Gerar o manifesto a partir de uma lista revisada de IDs e versioná-lo. Não converter pela posição atual da interface. Ao adicionar uma unidade, criar uma nova edição com mapeamento explícito. ID removido fica reservado e jamais é reutilizado.
- Definir formato e edição aceitos nas regras. Ao encontrar edição desconhecida, preservar a cópia, bloquear envio e solicitar atualização. Testar leitura antiga e nova antes de liberar a migração. Manter o formato anterior disponível durante uma janela definida na release.
- O limite de projeto é **2 KiB de JSON compacto em UTF-8**. O exemplo acima ocupa 346 bytes sem espaços nem quebras de linha, com o timestamp em texto. As restrições por campo nas regras garantem o formato compacto. O espaço do documento e dos índices, assim como o tráfego de rede, precisam ser medidos separadamente.
- `generation` identifica a vida desse resumo. Gerar na criação explícita e manter imutável. `revision` inicia em 1 e sobe uma unidade por alteração confirmada. `updatedAt` usa o relógio do servidor. A geração não é uma credencial.

### Retomada de um laboratório

Para provar que o documento atende a atividades diferentes, propor uma segunda versão com **um único ponto de retomada opcional** chamado `resume`. A versão 1 continua aceitando exatamente os campos do exemplo acima. Preparar o leitor e os testes de migração antes de liberar o novo escritor. A amostra abaixo representa somente o campo adicional da versão 2.

```json
{"unit":"07.03","scenario":"after-write","step":2,"language":"pt"}
```

Usar dados sintéticos do cenário de [retries e falha parcial](docs/grade/07-delivery.js). Validar chaves exatas, etapa inteira dentro da lista de etapas do cenário, unidade e idioma admitidos. Recusar texto livre, SQL, tokens, arquivos, respostas e valores fora do catálogo. O checkpoint completo de ingestão continua local. O aluno escolhe “Guardar esta etapa” e pode removê-la. O limite de 2 KiB vale para o documento inteiro.

O resumo por unidade admite união pelo maior estágio. O ponto de retomada exige uma regra diferente. Se a revisão remota mudou e os dois aparelhos trocaram o ponto, preservar as duas opções localmente e pedir escolha antes de substituí-lo. Um envio apenas de progresso deve manter o ponto remoto atual. Se a atividade deixar de existir, mostrar a unidade e oferecer recomeçar. Não executar código importado. Suspender essa extensão se ela elevar o consumo além da margem combinada.

### Regras de autorização propostas para o Firestore

A base real foi criada com acesso de clientes negado. Testar as regras específicas do piloto antes de substituir o bloqueio. Consultar as referências de [autorização](https://firebase.google.com/docs/firestore/security/rules-conditions) e [controle de campos e tipos](https://firebase.google.com/docs/firestore/security/rules-fields).

1. Permitir apenas leitura pontual do próprio documento quando existir autenticação válida e `request.auth.uid == uid`. Negar `list`, consultas em lote sobre a coleção, caminhos arbitrários e subcoleções.
2. Em `progress/{uid}`, validar o conjunto exato de campos e as 12 chaves de `areas` com `hasAll` e `hasOnly`. Exigir tipos, edição conhecida, geração hexadecimal com 32 caracteres, revisão inteira e timestamp do servidor igual a `request.time`. Validar `^[0-3]{9}$` em `a03` e `^[0-3]{7}$` nas demais.
3. No progresso, exigir revisão 1 na criação. Na atualização, comparar geração e revisão com `resource.data`. Rejeitar atualização obsoleta, campo inventado, referência a outro usuário e elevação de papel. Preferir regras que dispensem leituras de documentos auxiliares.
4. O aluno pode remover o próprio resumo. No modo suspenso, negar criações e alterações. Manter leitura individual e exclusão quando for seguro e houver cota. Em incidente de acesso indevido, negar tudo até conter o problema.
5. Para piloto remoto restrito, limitar também o acesso aos UIDs piloto em regras específicas e privadas, testadas com substitutos sintéticos. Não inserir UIDs reais no repositório. Uma interface escondida não controla quem acessa o banco. Se não houver mecanismo seguro para limitar o piloto, ficar nos emuladores.
6. Testar separadamente Auth e Firestore. Uma restrição no banco não impede, por si só, novos cadastros no Auth. Não anunciar inscrições fechadas sem controlar o fluxo de identidade. Não conceder papéis administrativos a partir de dados que o estudante pode escrever.

## 7. Protocolo de sincronização

### O que acontece quando uma parte falha

- **Só o SQL Connect está indisponível.** Mostrar “Não foi possível consultar sua matrícula agora”. Uma inscrição sem resposta fica como “A confirmar”. Nunca mostrar zero matrículas com base em erro. Aulas e progresso continuam usando os serviços disponíveis.
- **Só o Firestore está indisponível.** Consultar ou cancelar a matrícula normalmente se a sessão for válida. Manter no aparelho o último progresso conhecido e uma única pendência. Não copiar o avanço para uma coluna no PostgreSQL.
- **A identidade falha.** Interromper novas operações autenticadas em ambos os serviços. Permitir continuar localmente e exportar. Uma nova conta não herda pendências. Um token já emitido pode continuar válido até expirar.
- **Os dois bancos respondem.** Consultar a matrícula e recuperar o progresso ao entrar com convite, respeitando a janela de tentativas. Renderizar cada resposta de modo independente. O painel nunca exige uma consulta distribuída nem lê toda a base.

### Fluxo normal de progresso

1. Abrir uma aula é livre. Só uma conta autorizada registra o avanço. Um visitante pode praticar na aba e baixar o resultado sem criar histórico.
2. O caderno guarda a última marcação confirmada por etapa. O navegador compara as marcações atuais com essa cópia para contar pendências, sem consultar o Firestore. Só a diferença de estágio conta. O horário da última visita e o avatar ficam fora da comparação. O [agendador](tools/architecture/sql-connect/autosave.mjs) reúne mudanças após oito segundos de pausa ou 45 segundos de atividade. O navegador reserva uma tentativa no IndexedDB ao entrar e em cada novo lote. Uma leitura inicial sem gravação pode atender ao primeiro lote da sessão dentro dos 15 minutos, uma única vez e com a mesma pré-condição de versão. O piloto limita cada perfil a quatro tentativas em 24 horas, com intervalo de 15 minutos. Outras abas no mesmo navegador compartilham esse registro. O controle é local e não substitui regras do servidor.
3. Ler apenas o documento próprio via [API REST do Firestore](https://firebase.google.com/docs/firestore/use-rest-api). Se não houver progresso em nenhum lado, encerrar sem criar o documento. Se houver avanço remoto, combinar o maior estágio de cada unidade. Só gravar se o conteúdo mudar.
4. Usar a hora da versão como pré-condição em um documento que existe. Na primeira gravação, exigir que ainda não exista. Se outra sessão avançou a revisão durante o envio, reler uma vez. Só repetir a gravação quando a versão mudou e a geração continua válida.
5. Uma marcação feita durante o envio continua pendente se ainda não estiver no documento confirmado. A saída da conta invalida a resposta em trânsito. Uma resposta perdida mantém o resumo local e a próxima consulta identifica o que o servidor recebeu.
6. O emulador usa convites de até um dia. No [ensaio com duas contas reais](tools/architecture/sql-connect/README.md#ensaio-técnico-com-duas-contas-google), SQL Connect e Firestore verificam o mesmo vencimento de 30 minutos. Fora do ensaio, restaurar o bloqueio e remover os convites. Não aumentar o número de alunos antes de comparar o orçamento estimado com o uso real.

### Conflitos que a implementação precisa reproduzir

- **Dois aparelhos.** Partindo de `0000000`, o computador registra `3000000` e o celular registra `0200000`. O resultado esperado é `3200000`, qualquer que seja a ordem dos envios. Se ambos avançam na mesma aula, prevalece o maior estágio.
- **Resposta perdida.** O servidor gravou e a rede caiu antes da confirmação. A próxima transação lê o estado. Se ele já cobre a pendência, confirma sem nova gravação. Nunca somar contadores enviados duas vezes.
- **Dia sem rede.** Mil ações podem alterar dados locais. A fila contém um resumo pendente. A volta da rede deve provocar no máximo uma tentativa por janela e por perfil.
- **Recomeçar.** O máximo por estágio é inadequado para apagar avanços. Na primeira versão, recomeçar uma prática preserva o histórico. Para zerar tudo, exportar e remover o resumo remoto com confirmação. Recriar exige nova escolha e nova geração. Um dispositivo antigo com outra geração deve parar e oferecer exportação.
- **Conta trocada.** Uma resposta atrasada da conta A não pode modificar a tela, o armazenamento ou a fila da conta B. Se o login expirar, manter o trabalho no perfil original em espera.
- **Sem confirmação.** Permissão negada interrompe as tentativas. Cota excedida suspende a sincronização até a revisão da janela aplicável. Falha transitória permite nova tentativa com espera crescente e variação aleatória, dentro do orçamento. A ação de exportar continua disponível.

Mensagens sugeridas para a versão PT. Implementar equivalentes em EN e anunciar mudanças com uma região de status acessível.

- “Salvo neste dispositivo. Você pode continuar estudando.”
- “Sincronizado às 14h30. Seus arquivos de laboratório continuam neste dispositivo.”
- “Há mudanças neste aparelho. A sincronização está pausada. Você pode baixar uma cópia agora.”
- “Esta conta foi reiniciada em outro dispositivo. Confira as duas versões antes de continuar.”

## 8. Cópias de progresso

Uma conta pode exportar as marcações de estudo em um arquivo privado no formato `open-data-study`. O portal valida o formato, o tamanho, a edição, as etapas e os estágios, mostra a quantidade de marcações e pede confirmação antes de combinar os dados. Em cada etapa, preserva o estágio mais avançado. A importação não cria matrícula nem altera apelido, avatar ou arquivos do laboratório.

O backup também aceita os arquivos anteriores, sem o campo opcional `details`. Quando presente, esse campo contém os acertos das aulas em andamento e quatro datas de revisão. Combinar acertos preserva as verificações concluídas. Para cada revisão, fica a data mais recente. O arquivo não transporta respostas, projetos, apelido ou avatar. O visitante pode baixar os arquivos dos exercícios individualmente.

### Retomada entre aparelhos em teste local

A prévia com provedores fictícios na porta 19379 usa o formato 3 no mesmo documento de progresso do emulador. `continuation.bookmark` é a posição da última aula em andamento na ordem de Edition.slots, contando a partir de 1. Zero indica que não há preferência. `flags` tem cinco posições binárias por unidade, conforme Notebook.criteria. As posições sem verificação ficam zeradas. `due` guarda datas em milissegundos desde a época Unix para P03, P06, P09 e P12. Zero indica revisão ainda não agendada. Alterações da ordem dos critérios exigem rever a edição e os testes.

Uma leitura sem nova atividade mantém o marcador remoto. Se dois aparelhos mudarem o marcador, prevalece o último envio aceito. A união dos acertos e o maior estágio de cada unidade são independentes do marcador. Durante um envio, novas alterações ficam pendentes para a próxima janela. O teste usa a mesma reserva de operações e o mesmo controle de revisão do piloto. O resumo maior aumenta os bytes transferidos. Reavaliar volume, regras, portabilidade e restauração antes de propor qualquer uso fora dos emuladores. Os demais ambientes mantêm o contrato anterior.

## 9. Segurança, privacidade e ciclo de vida

### Aplicação

- Empacotar o SDK modular com dependências fixadas e incluí-lo na verificação de builds. Não distribuir credenciais de serviço, arquivos de login, segredos OAuth, chaves privadas ou tokens em JavaScript, logs, ZIPs ou histórico Git.
- Preservar os workers e iframes isolados. Não expor identidade, tokens ou cópias privadas ao código executado pelo estudante. Verificar ausência de tráfego de credenciais vindo de Python, SQL e atividades com dados fornecidos pelo usuário.
- A [CSP atual](tools/courses/policy.html) exige revisão para OAuth, Firestore e SQL Connect. Medir os destinos necessários por provedor e liberar somente os hosts e diretivas exigidos. Proibir curingas globais e a flexibilização do sandbox dos labs. Testar popup bloqueado, erro de origem e cancelamento.
- Após sair, limpar memória, referências e cópias locais do perfil conforme a escolha confirmada. Não usar o e-mail como chave, nome de arquivo ou parâmetro de URL. Em ambiente compartilhado, não oferecer falsa segurança de isolamento por perfil.
- Exigir revisão de mudanças em dependências, CSP, regras e scripts de publicação. Revalidar a lista de permissões a cada mudança de provedor. Revisar separadamente regras do Firestore, privilégios SQL, RLS e permissões administrativas. Proibir dados reais em ambientes de teste.

### Dados pessoais e exclusão

Antes da abertura pública, definir responsável, contato, finalidades, hipótese legal por finalidade, retenção, tratamento de menores, transferências internacionais, fornecedores e procedimento de incidentes. Publicar aviso em PT e EN antes de solicitar login. O plano é técnico e exige revisão das condições concretas à luz da [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm). Uma região do banco no Brasil não garante que todos os serviços de identidade processem dados apenas no país.

- Diferenciar “Sair”, “Limpar este dispositivo”, “Cancelar matrícula”, “Apagar progresso sincronizado” e “Excluir minha conta”. Explicar o alcance de cada uma. A exportação de conta deve identificar separadamente o resumo, as matrículas e o que não foi possível consultar. Nunca declarar uma exportação parcial como completa.
- Para excluir a conta, exigir [autenticação recente](https://firebase.google.com/docs/auth/web/manage-users) e oferecer a cópia antes de começar. Suspender as duas integrações daquele perfil para operações normais. Manter um registro restrito da solicitação e da etapa atingida, inclusive se o aparelho for perdido. No piloto, o responsável pode acompanhar manualmente as solicitações, com verificação da identidade, prazo e acesso definidos antes da abertura.
- A exclusão é o único fluxo do piloto que precisa alcançar os dois bancos. Tratar como etapas recuperáveis. Verificar acesso aos dois destinos, remover as matrículas e confirmar, remover os documentos de progresso e perfil e confirmar ambos, excluir a identidade por último e limpar o perfil local. Confirmar permissões efetivas antes de interpretar uma resposta vazia sob RLS. Repetir apenas a etapa pendente e conferir os dois destinos ao final.
- Se um serviço falhar, informar o que já foi removido. Manter a identidade enquanto houver limpeza pendente, bloquear recriação automática e oferecer suporte. Se o aluno tiver apagado diretamente a identidade, ou se outro aparelho ainda tiver um token válido, exigir reconciliação administrativa posterior. Não recriar dados já apagados para simular rollback. Remover o registro operacional após o prazo de retenção aprovado.

- O cliente sozinho não garante a revogação imediata de outras sessões, a limpeza de aparelhos desconectados ou a ausência de documentos órfãos. Antes do piloto, testar exclusão com duas sessões e definir conferência administrativa para esse caso. Não prometer exclusão instantânea de logs mantidos pelos provedores.
- Não habilitar coleta de cliques, histórico de navegação ou exportação de microdados para relatórios. Para o piloto, seguir o [protocolo de observação](PILOTO.md). Sem mecanismo automático aprovado, a retenção deve ter responsável, prazo documentado e rotina manual viável.

### Regiões dos bancos

O Firestore Standard em modo nativo, ID `(default)`, foi criado em `us-central1`, na mesma região da instância PostgreSQL. A [localização fica fixa após a criação](https://firebase.google.com/docs/firestore/locations). Matrículas e progresso usam permissões separadas. Uma indisponibilidade regional pode atingir os dois bancos, portanto o caderno local continua disponível sem conexão com esses serviços.

## 10. Área do aluno e indicadores

**Meu aprendizado** funciona primeiro no navegador. Exibir última aula no aparelho, próximas revisões, projetos iniciados e progresso por área. Mostrar separadamente tentativas guiadas, testes objetivos e parecer humano. A ausência de evidência em outro dispositivo deve aparecer como “Disponível no aparelho de origem”. Uma conclusão declarada não equivale a certificação profissional.

O percentual essencial considera somente aulas essenciais. Projetos aparecem em uma contagem separada de 12. Extensões têm indicador próprio. Mostrar numerador e denominador, edição e fonte local ou sincronizada. Não misturar aulas de edições diferentes sem mapa de equivalência.

O [manifesto da edição](docs/grade/edition.js) identifica oito extensões. O [validador](tools/grade.cjs) exige que as 66 aulas essenciais e 12 projetos sejam alcançáveis pelo percurso de P12 sem as extensões. Seis dependências antes obrigatórias passaram a recomendações opcionais.

- `02.02 → 02.03` e `03.08 → P03`.
- `06.04 → 06.05` e `07.05 → 07.06`.
- `10.03 → 10.04` e `11.04 → 11.05`.

Separar ordem editorial, dependência obrigatória e recomendação. Se uma competência é de fato indispensável, recolocar seu conteúdo no percurso essencial ou fornecer uma prática equivalente. Validar que o percurso essencial chega ao P12, que nenhuma extensão bloqueia o aluno e que todas as extensões têm um ponto de entrada. Recalcular as estimativas depois da revisão.

**Operação do projeto.** Usar os indicadores agregados já disponíveis nos consoles, os resultados dos testes e a saúde do site. Consultas futuras de matrícula usam agregações autorizadas no PostgreSQL, sem misturar inscrições com conclusão. O Firestore não será varrido para gerar dashboards. Power BI Pro poderá ler um arquivo agregado, preparado manualmente sem UID, IP, e-mail, código ou grupos identificáveis. A primeira edição não mede abandono, retenção nem tempo real de estudo da população. Identificar essas lacunas em vez de estimá-las a partir de leituras do banco.

### Alternativas avaliadas

- **Somente local** permanece a base e o mecanismo de contingência. Mantém as aulas abertas a visitantes. A transferência de marcações entre aparelhos requer uma conta.
- **Somente Firestore** atende ao resumo e tem operação simples. Relações acadêmicas e cruzamentos entre turmas precisariam de desenho adicional.
- **Somente PostgreSQL com JSONB** concentra permissões e simplifica exclusão. Uma pausa no serviço afetaria matrícula e progresso remoto simultaneamente. É a alternativa se a operação de dois provedores se mostrar desproporcional.
- **PostgreSQL e Firestore** é o desenho escolhido. Isola a matrícula do progresso, ao custo de duas políticas de acesso, duas franquias e exclusão coordenada. Se o piloto não demonstrar utilidade da matrícula ou segurança do login único, deixar o adaptador relacional desligado.
- **Eventos completos, backend próprio ou plano pago** ficam fora desta edição. Reavaliar somente com requisito novo e decisão explícita sobre custos.

## 11. Estudo de caso da área 11

**“Minha matrícula sumiu ou o serviço parou?”** Uma aluna confirma a inscrição às 09h00. A resposta não chega ao navegador. Às 09h05 ela salva o laboratório 07.03. Às 09h10, a área pessoal tem o progresso atualizado, mas o serviço de matrículas está pausado. Outro dispositivo exibe uma cópia de ontem.

1. Em [11.02](docs/grade/11-arch.js), dimensionar os dois serviços com as hipóteses do guia de operação. Dobrar aparelhos e manter o número de contas. Explicar qual recurso cresce.
2. Em 11.04 e 11.05, identificar o responsável por cada fato, desenhar a tela durante a falha e explicar por que uma nova inscrição automática seria arriscada.
3. Em 11.06, simular a volta do serviço, conferir a chave da matrícula antes de repetir a operação e demonstrar que apagar o progresso não cancela a inscrição. Registrar o que ainda precisa de conferência humana.

**Critério de correção.** A resposta identifica matrícula a confirmar, progresso confirmado e cache antigo. Depois da recuperação há no máximo uma matrícula por chave. A retomada preserva as ações dos dois dispositivos. Uma resposta que transforma indisponibilidade em cancelamento ou concede certificado pelo avanço declarado precisa de revisão. Usar perfis fictícios e simulação local. O [exercício interativo](framework/engineering/outage.mjs) está no final da aula 11.05 nos dois idiomas. As perguntas de 11.02, 11.04 e 11.06 acima complementam a discussão em aula.

Os [limites, procedimentos de contingência e testes de aceite](OPERACAO.md) completam este contrato. O [roadmap](ROADMAP.md) registra o que já existe, o que está apenas planejado e como aprovar cada entrega.
