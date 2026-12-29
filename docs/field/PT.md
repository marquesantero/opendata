# Giro · o fechamento das bicicletas

Edição de 27/12/2026. Use Python 3.10+ em uma pasta nova. Não há dependências externas no desafio. O roteiro de Spark é opcional.

**Comece com uma viagem.** Abra `trips.csv` e procure A7. Leia as versões na ordem do arquivo. Qual delas define a cobrança? Só depois abra `bank.csv` e confira a mesma viagem no extrato.

## Antes de começar

Se quiser testar a lógica sem instalar nada, abra **Laboratório → No navegador** no Open Data. Para rodar um exemplo pronto em Python, escolha **Com Python → Baixar kit leve**. É um ZIP separado com duas práticas em memória. A atividade de programação do P12 continua neste kit.

O cluster de três servidores é opcional. Ele exige Linux x86-64 com namespaces, sem KVM. No ensaio local, o diretório de ferramentas da Giro ocupou cerca de 140 MiB. Python, PostgreSQL e caches do instalador podem ocupar espaço adicional.

## Entrega individual · P12

A Giro aluga bicicletas. As estações trabalham sem conexão e enviam correções fora de ordem. O Financeiro quer liberar o fechamento só se cada viagem ativa bater com o banco.

1. Leia trips.csv e bank.csv. Os valores são centavos inteiros. Uma viagem tem várias versões. CLOSED é uma cobrança e VOID retira a viagem. Uma versão mais alta pode reabrir a viagem.
2. Implemente reconcile em submission.py. As entradas são listas de tuplas (trip, version, state, cents) e (trip, cents). As chaves e os estados são texto. Versões positivas e valores não negativos são inteiros. Para cada viagem, use a maior versão. Ignore reenvios idênticos. Interrompa com ValueError se a mesma chave e versão tiverem conteúdos diferentes, mesmo no histórico, se um estado for desconhecido ou se houver chave repetida no extrato.
3. Devolva uma tupla (decisão, total ativo em centavos, lista ordenada de chaves divergentes). Compare inclusive ausências de qualquer lado. A decisão é "publish" se não houver divergência e "hold" nos demais casos. Não grave alterações nos arquivos de entrada.
4. Execute `python acceptance.py`. Guarde a primeira falha e a saída corrigida. Escreva dois testes seus, um com novas chaves e outro com o total correto e as cobranças trocadas. Troque os valores novamente antes de concluir.
5. Às 17h40 o fornecedor envia uma substituição sem informar se o arquivo é completo. Faltam dez minutos. Registre em DECISAO.md o que continuará visível, qual confirmação falta, quem será avisado e quando você revisará a decisão. Desenhe a passagem da origem até o painel. Identifique a chave, o contrato, um indicador de atraso, custo de reprocessamento, permissão mínima e procedimento de recuperação.
6. Entregue código, entradas sintéticas, testes, comandos, saídas e a decisão. Peça a outra pessoa que execute em uma pasta vazia. Se trabalhar sozinho, registre a reprodução independente como pendente. Dez testes verdes cobrem o contrato básico. A defesa e a autoria exigem revisão.

## Prática opcional · áreas 05 a 11

Use uma cópia nova do kit para cada experiência. O pequeno job demonstra persistência, não implementa a reconciliação do P12.

- **05 e 07.** Execute `python warehouse.py --fail`. Espere código de saída 1 e ROLLED BACK 0. Rode `python warehouse.py` duas vezes. Cinco versões entram na primeira carga e nenhuma na segunda. O total continua em 2400. A chave composta registra as versões já processadas. Interromper depois de uma gravação testa se a transação é atômica.
- **06.** Se já tem Spark local, execute `spark-submit --master 'local[2]' spark_lab.py`. Localize a redistribuição e a janela no plano. Compare ACTIVE CENTS 2400 com o SQLite. Rode novamente. A proteção contra sobrescrita deve rejeitar o diretório existente. Mova o diretório para outro nome antes de repetir.
- **08.** Acrescente B8,1,CLOSED,1250 ao CSV. O job deve recusar o conflito. Retire a linha, reexecute e verifique o saldo e a contagem. Guarde as mensagens de erro e o horário.
- **09.** No script, localize a consulta parametrizada. Substitua uma chave no arquivo de teste por O'Neil e execute em outra pasta. Confira que o nome é tratado como dado. Produza uma visão que mostre somente o total. Uma visão no arquivo local não isola quem tem acesso ao arquivo inteiro.
- **10.** Compare o tamanho de trips.sqlite com o dos arquivos de active_trips. Separe o custo fixo de abrir a sessão do custo de processar as linhas. Meça três vezes. Esta amostra não prevê o preço em produção.
- **11.** Feche o job. Em outra pasta, reconstrua o banco só com os originais. Cronometre e compare chaves e valores, além da soma. Explique qual falha um backup do banco, sem os originais, não resolveria.

## Um teste antes da publicação · dbt e DuckDB

Em uma cópia nova, crie e ative um ambiente Python 3.11. Instale com `python -m pip install dbt-duckdb==1.12.0`. Execute `dbt build --profiles-dir .` na pasta do kit. O perfil local escreve giro.duckdb nessa pasta. Os dois modelos e os dois testes devem passar.

Leia models/stg_events.sql. O DISTINCT remove reenvios idênticos. Ele não resolve versões que discordam. Acrescente a linha B8,1,CLOSED,1250 ao final de trips.csv e rode o build de novo. O teste conflict deve retornar uma chave e impedir a atualização do modelo dependente. Uma visão já existente pode continuar lendo o CSV alterado. Para garantir uma publicação atômica, valide em uma cópia isolada antes de trocar a versão consultada.

Restaure o CSV, repita o build e leia target/run_results.json. Registre tempo, status e o identificador de cada passo. Agora troque 100 centavos de uma viagem para outra. O teste do total consegue descobrir? Escreva um teste adicional por chave, sem alterar o extrato. Guarde o SQL e o resultado na sua entrega.

## O banco gravou. A estação recebeu a confirmação?

Uma estação envia seis mensagens. A auditoria quer registrar todas as entregas. O financeiro só quer cobrar a versão mais recente de cada viagem. Se a estação reenviar um lote, esses dois números deveriam crescer juntos?

Abra um terminal na pasta descompactada. Use Python 3.11 ou mais recente e uma cópia nova do kit. O exercício usa a biblioteca padrão e cria `dispatch.sqlite` na mesma pasta. Execute um comando por vez.

1. Rode `python dispatch.py load`. O log recebe seis mensagens, na ordem do CSV. O número de posição no log é o **offset**. A versão no CSV indica qual atualização da viagem vale. Observe que a primeira mensagem de A7 é a versão 2.
2. Rode `python dispatch.py crash`. A saída com erro é intencional. O processo para depois de gravar A7, antes de confirmar o recebimento. Consulte `python dispatch.py status`. A auditoria chegou à posição 6. O financeiro ainda não confirmou nenhuma posição, embora já exista uma versão no banco. Nenhum valor foi publicado.
3. Antes de continuar, aposte em quantas mensagens o financeiro vai receber de novo. Rode `python dispatch.py run` e depois `python dispatch.py status`. Chegam seis ao financeiro e zero à auditoria. Sobram cinco versões distintas porque B8 chegou duas vezes. C9 foi anulada. A7 e B8 somam 2.400 centavos. O passo de publicação só roda depois dos dois consumidores e compara cada chave com o extrato.
4. Repita `run` sem carregar o lote. Depois repita `load` e `run`. Agora o log tem doze mensagens. Por que o total publicado ficou igual? Mostre as duas posições e a quantidade de versões como evidência.
5. Rode `python dispatch.py read`. A conexão de leitura consulta o total publicado. As duas tentativas de ler as tabelas internas devem falhar. Encontre a regra em `reader()` que permite o acesso pela visão e recusa a mesma coluna diretamente.
6. Em uma cópia de trabalho, acrescente `B8,1,CLOSED,1250` ao CSV. Repita `load` e `run`. A mesma versão agora tem dois valores. Confira no `status` que a última publicação continua disponível e os consumidores pararam em posições diferentes. Corrigir só o CSV apaga a mensagem que já entrou no log? Descreva como trataria o conflito preservando o histórico.

**Para entregar**, registre o status após a falha, após a repetição e após o conflito. Inclua a ordem das tarefas, o que você divulgaria ao financeiro e um caso em que a soma sozinha esconderia uma cobrança errada.

O SQLite faz o papel de log durável nesta simulação, com um único processo por vez. A ordem das tarefas vem do grafo em `run()`. A autorização vale apenas para a conexão criada por `reader()`. Quem controla o arquivo pode abri-lo por outra conexão. Um broker distribuído, um agendador de produção e a gestão de identidades da infraestrutura exigem controles adicionais.

## Plantão na Giro · quando um servidor cai

**Desafio opcional das áreas 07, 09, 11 e 12.** Reserve de 45 a 75 minutos. Antes de começar, faça o exercício com `dispatch.py`, leia o CSV linha por linha e identifique a chave de uma viagem e a chave de uma versão. Você precisa distinguir uma transação de banco de uma confirmação de mensagem.

A estação enviou três eventos. O servidor que confirmou o terceiro caiu. O Financeiro pode receber o quarto? E se o banco já tiver gravado a cobrança, mas o consumidor cair antes de confirmar a mensagem?

### Se quiser começar pelo navegador

No projeto, abra **Plantão na Giro** e escolha **Ver execução de exemplo**. O relatório veio de uma execução do laboratório. Compare os cenários e responda às perguntas. O navegador lê as evidências. Os servidores rodam no computador que executa o kit.

### Preparação no computador

Use Linux x86-64, um usuário comum, Python 3.11 ou superior, [uv](https://docs.astral.sh/uv/getting-started/installation/), os comandos `unshare` e `ip` e os binários do servidor PostgreSQL 16, 17 ou 18 em `/usr/lib/postgresql/<versão>/bin`. O kernel precisa permitir namespaces de usuário e de rede sem privilégios administrativos. O roteiro foi testado em Ubuntu com PostgreSQL 18. Não precisa de Docker, conta em nuvem nem instância de banco já iniciada.

Extraia o ZIP em uma pasta nova. Abra o terminal na pasta que contém `trips.csv`. Mantenha os arquivos originais para comparar com os resultados de referência.

```bash
python3 cluster/lab.py setup
python3 cluster/lab.py normal
```

A instalação usa a internet para baixar o NATS Server 2.15.4 e as dependências Python verificadas por hash. O uv pode baixar o Python 3.14 do ambiente isolado. A pasta `.venv/giro` guarda as ferramentas e os relatórios. Cada execução cria uma rede com apenas a interface local, três servidores JetStream com armazenamento independente e um PostgreSQL descartável em um socket privado. O coordenador Dagster inicia dois processos consumidores em sequência. Cada um recebe as credenciais do próprio papel. Ao final, os processos e dados temporários são removidos.

Se aparecer `Operation not permitted`, confira os requisitos de isolamento. Não use sudo nem desligue proteções do computador. Use o exemplo no portal se o ambiente não oferecer suporte. Se faltar o PostgreSQL, confira a pasta acima. Não informe a conexão de um banco existente.

### Siga uma mensagem

1. A estação publica no assunto `giro.trips`. O [JetStream](https://docs.nats.io/learn/topologies/jetstream-in-a-cluster) mantém três réplicas do stream `TRIPS`. O ACK do produtor confirma o recebimento pelo stream.
2. Dois [consumidores duráveis](https://docs.nats.io/nats-concepts/jetstream/consumers) mantêm posições independentes. A Auditoria registra cada posição. O Financeiro registra cada par de viagem e versão. O ACK do consumidor só sai depois do commit no PostgreSQL.
3. O [Dagster](https://dagster.io/docs/api/dagster/ops) aguarda as duas tarefas. A reconciliação compara viagens ativas e extrato por chave. Se houver conflito, a etapa final mantém a publicação anterior, de 1.800 centavos.
4. O analista consulta uma view. Confira `cluster/access.sql` para descobrir por que ele enxerga o total sem consultar as tabelas de origem.

### Cinco experimentos

Rode um cenário por vez ou execute `python3 cluster/lab.py all`. Com `all`, cada cenário começa com uma base nova. O nome do líder é eleito durante o teste e pode variar.

- **normal** · Seis posições, cinco versões e duas viagens cobradas. Confira por que as posições 2 e 5 têm o mesmo efeito financeiro. O analista deve ver 2.400 centavos.
- **failure** · Rode `python3 cluster/lab.py failure`. O líder cai após o terceiro ACK. Dois nós elegem outro líder e recebem o restante. O terceiro volta e recupera os dados. Depois, o consumidor financeiro termina abruptamente após o primeiro commit. O Dagster repete só essa tarefa. Procure `delivery = 2` na primeira posição do Financeiro e compare com a Auditoria. Por que o valor não dobrou?
- **quorum** · Rode `python3 cluster/lab.py quorum`. Dois nós caem. O sobrevivente aceita conexão, mas não confirma o evento 4. A maioria necessária é dois de três. Com dois servidores de volta ao trabalho, o produtor repete o evento com o mesmo `Nats-Msg-Id`. A proteção do broker tem uma janela limitada. Explique por que ainda precisamos da chave no banco.
- **conflict** · Rode `python3 cluster/lab.py conflict`. A sétima mensagem altera B8 sem aumentar a versão. Compare a linha em quarentena com a repetição idêntica da posição 5. Por que o Financeiro continua vendo 1.800 centavos?
- **mismatch** · Rode `python3 cluster/lab.py mismatch`. O extrato tem 1.300 centavos para A7 e 1.100 para B8. O total fecha. A publicação é retida. Mostre qual cliente pagaria a mais se a validação usasse apenas o total.

### Permissões e evidências

O laboratório verifica [permissões por assunto no NATS](https://docs.nats.io/running-a-nats-service/configuration/securing_nats/authorization) e [privilégios no PostgreSQL](https://www.postgresql.org/docs/18/sql-grant.html). A estação não pode assinar o assunto de viagens. A Auditoria não pode publicar nele. No banco, o analista não lê as tabelas de versões e de publicações. A Auditoria não lê versões, o Financeiro não lê a tabela de chegadas e o publicador não pode excluir versões. A saída `blocked PG/NATS 5 2` significa que as sete proibições funcionaram.

Abra **Abrir meu relatório JSON** no portal e selecione `.venv/giro/evidence-all.json` ou o arquivo do cenário. No Linux, Ctrl+H costuma exibir a pasta oculta. O relatório é lido localmente e contém as posições, tentativas, decisões e contagens. Cada execução bem-sucedida substitui o relatório do mesmo cenário. Se o comando falhar, o arquivo anterior não representa a tentativa atual.

**Para entregar**, compare queda do líder e perda de maioria. Anote o que o produtor sabe, o que o banco já gravou e quando a publicação pode mudar. Depois explique por que um retry técnico não resolve uma divergência contábil. Aponte uma permissão que você manteria separada em produção.

**Limites do laboratório.** Os processos e os controles de acesso são reais. Todos os nós compartilham a máquina e o disco físico. O banco tem uma instância. O Dagster executa um job local sob demanda. O exercício não mede tolerância à perda de uma máquina inteira, autenticação corporativa, alta disponibilidade do banco ou desempenho em produção.
