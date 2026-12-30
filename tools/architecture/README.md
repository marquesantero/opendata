# Laboratório local de continuidade

O objetivo é responder a três perguntas. Quem guarda a matrícula? Qual aparelho ainda tem progresso por enviar? O que o aluno pode fazer se uma escrita foi confirmada pelo banco e a resposta se perdeu?

## Prévia integrada com contas fictícias

O [guia de matrículas e progresso](sql-connect/README.md) explica como abrir a prévia na porta 19376, simular a troca de aparelho e conferir o que fica em cada perfil. Ela usa Auth, Firestore e SQL Connect emulados com PostgreSQL descartável. A demonstração abaixo permanece disponível sem esses serviços.

## Para experimentar no navegador

Na raiz do repositório, execute `make preview` com Python 3.10 ou posterior. O servidor escuta somente em `127.0.0.1:19375`. Pare com Ctrl+C.

- [Meu aprendizado](http://127.0.0.1:19375/index.html#/pt/learning) · [My learning](http://127.0.0.1:19375/index.html#/en/learning) — acesso de visitante. Abra uma aula e pratique sem criar histórico. Para testar o perfil e o progresso, use a [prévia com contas fictícias](http://127.0.0.1:19376/index.html#/pt/learning).
- [Caso de indisponibilidade](http://127.0.0.1:19375/index.html#/pt/data-engineering/2026.12/11.05) — abra o caso extra ao final da aula. Compare os dois volumes de gravação.
- [Dois aparelhos](http://127.0.0.1:19375/) · [Two devices](http://127.0.0.1:19375/#en) — laboratório separado da área pessoal. Use exclusivamente A e B. Os estados dos dois aparelhos e dos serviços são simulados em memória. Recarregar reinicia o cenário. O cabeçalho HTTP proíbe conexões de dados nessa página. A simulação não integra as credenciais nem os arquivos do visitante.

### Roteiro de falhas

1. Entre como A nos dois aparelhos. No primeiro, conclua 01.01 e sincronize. No segundo, pratique 01.02 e sincronize. Avance 15 minutos e sincronize o primeiro de novo. Confira `3200000` nas duas telas, três leituras e duas gravações.
2. Marque “Perder resposta da matrícula”. Matricule A. Desmarque a falha e consulte a matrícula antes de repetir. O vínculo foi criado.
3. Pause as matrículas e consulte a conta. O estado fica a confirmar. Ainda é possível avançar nas aulas. Agora inverta os serviços e confira a matrícula com o progresso pausado.
4. Entre como B. O resumo deve começar vazio. Volte para A no mesmo aparelho. O estado local de A permanece separado.
5. Pause o progresso e confirme a exclusão fictícia. Retome o serviço e conclua a exclusão. Nenhuma operação aqui afeta usuários reais.

## Verificações automatizadas

O teste `node tools/architecture/check-continuity.mjs` faz parte de `bash tools/check.sh`. Exercita as transições em memória, as cotas, os conflitos e a recuperação. O [teste do progresso](../sql-web/course-progress.mjs) usa o servidor temporário de `make course-check`. A prévia de contas carrega o mesmo motor com um [adaptador privado](sql-connect/driver.mjs). O pacote de visitantes é gerado pelo [empacotador](../pages.py) e não inclui o piloto.

O ensaio SQL isolado usa `python3 tools/architecture/check_rls.py`, sem Docker. É possível indicar os binários com `--bindir /usr/lib/postgresql/17/bin`. A instância tem socket privado, sem TCP, e termina após rollback. O arquivo SQL contém usuários e funções simulados. **Nunca o aplique como migração.**

## Emuladores e API local

A verificação completa é opcional para estudar. Use Linux x86-64, usuário comum, namespaces de usuário e rede habilitados, `unshare` com `--keep-caps`, `ip`, PostgreSQL instalado em `/usr/lib/postgresql`, Java, Firebase CLI e Python com PyJWT. Os executáveis de sistema precisam estar em `/usr/local/bin`, `/usr/bin` ou `/bin`. O Python é reaberto com `-I`. A execução de referência usou CLI 15.17.0, Java 25, PostgreSQL 18, Python 3.13 e PyJWT 2.13.0.

Separe a obtenção das ferramentas públicas da execução. Guarde os binários fora do repositório. Não é necessário executar login ou selecionar um projeto.

```sh
mkdir -p /tmp/oda-tools
curl -qfsSL https://storage.googleapis.com/firebase-preview-drop/emulator/cloud-firestore-emulator-v1.21.0.jar -o /tmp/oda-tools/firestore.jar
curl -qfsSL https://github.com/PostgREST/postgrest/releases/download/v18.0/postgrest-v18.0-linux-static-x86-64.tar.xz -o /tmp/oda-tools/rest.tar.xz
echo '28729c0247706677e65ceeeea73f39601eddcd86006721593c888dc031e93776  /tmp/oda-tools/rest.tar.xz' | sha256sum -c - && tar -xf /tmp/oda-tools/rest.tar.xz -C /tmp/oda-tools postgrest
make continuity EMULATORS=/tmp/oda-tools
```

O [executor](check_stack.py) confere os hashes do JAR e do executável. Cria uma pasta temporária, descarta as variáveis do ambiente de nuvem e inicia um namespace com apenas loopback. Se o isolamento falhar, interrompa o teste. Não retire essa restrição. Os processos são encerrados ao fim.

- O emulador de Auth usa o projeto fixo `demo-opendataacademy` com três identidades Google fictícias. Os ID tokens desse ambiente chegam ao emulador Firestore. As [regras locais](firestore.rules) aceitam dois perfis de teste e verificam os contratos de progresso 1 e 2. Testam-se os modos de piloto, suspensão, bloqueio, convite expirado e o arquivo de bloqueio usado na nuvem. A geração das regras locais substitui dois UIDs sintéticos e aplica validade de 24 horas. As regras do emulador não são publicadas.
- PostgREST usa um emissor local de teste com os mesmos identificadores fictícios e uma chave efêmera. Ele exercita o papel de banco `anon`, a projeção explícita das colunas permitidas, RLS, repetição, cancelamento antigo e proteção de uma coluna adicionada depois da concessão.
- O login real, a verificação de tokens de terceiros pelo gateway hospedado do Supabase, a identidade em celulares e os números reais de franquia ficam para V11. Não há chave administrativa, projeto real, provedor ativado nem publicação nessa rotina.
