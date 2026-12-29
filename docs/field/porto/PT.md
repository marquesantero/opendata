# Giro · do Kafka à publicação

Às 18h, o Financeiro precisa saber quanto cobrar pelas viagens de bicicleta. Um servidor caiu, uma tarefa foi interrompida e o extrato soma R$ 24,00. O fechamento anterior, de R$ 18,00, ainda está disponível. Quando é seguro trocá-lo?

Abra primeiro `trips.csv`. Cubra as últimas três linhas e anote quanto cobraria de A7. Agora leia o restante. Qual viagem deixou de valer? Qual linha já tinha chegado? Guarde sua hipótese antes de rodar o laboratório.

**Para acompanhar a retomada**, anote o último evento lido, o que ficou gravado e o lote que o financeiro ainda vê. Preencha esses três campos antes e depois da falha. Em que momento a cobrança muda para quem consulta o relatório?

## Escolha como investigar

- **Só pelo navegador.** No portal, abra o projeto P07, procure **Giro · do Kafka à publicação** e compare os exemplos. Selecione uma etapa para ver a evidência. Decida qual lote manter em cada cenário. São relatórios de execuções gravadas. O navegador não inicia um cluster.
- **Na sua máquina.** Descompacte o ZIP em uma pasta nova. Abra o terminal onde estão este README, os dois CSVs e a pasta `porto`. No repositório, entre em `docs/field` ou use os alvos do Makefile na raiz. Familiaridade com terminal, SQL e funções em Python ajuda a acompanhar o código.

### E se o computador não comportar os serviços?

Abra **Laboratório → No navegador** para simular a correção em quatro passos. Para executar transações de verdade no SQLite, baixe o kit separado em **Com Python**. As partições do Porto são simuladas nesse roteiro. Outra opção é interpretar os relatórios do P07, que registram uma execução com os serviços ligados.

- **Sem KVM**, use `setup-data` e depois `data`, `mismatch`, `incident`, `continuous` ou `recovery`. O preparo baixa cerca de 618 MiB de artefatos mais os pacotes Python. Ainda são necessários os serviços de dados em Linux.
- **Com KVM e QEMU**, use `setup-kube` para `kube` ou `setup` para `all` e `identity`. Só esses três modos de execução iniciam a VM. Para `identity`, o ambiente Python do preparo completo também é necessário.

### Antes de instalar

Use Linux x86-64, com usuário comum e suporte a namespaces de usuário, rede, montagem, processos e hostname. O roteiro usa Python 3.11 atualizado ou superior (com o filtro `data` de tarfile), curl, unshare, ip e hostname. Para os dados, tenha uv, JDK 17 em `/usr/lib/jvm/java-17-openjdk-amd64` e binários de servidor PostgreSQL 16, 17 ou 18 em `/usr/lib/postgresql/<versão>/bin`. Nenhum banco precisa estar em execução.

Para o Kubernetes, confira se tem leitura e escrita em `/dev/kvm` e se dispõe de qemu-system-x86_64, qemu-img e genisoimage. Como referência para o fluxo completo, reserve 4 núcleos, 16 GiB de RAM disponível e 8 GiB de espaço livre entre a pasta e /tmp. A VM usa 4 GiB e 3 CPUs virtuais. O tempo varia com a máquina.

```sh
python3 porto/lab.py setup
python3 porto/lab.py all
python3 porto/lab.py mismatch
```

Só a preparação usa internet. Ela baixa cerca de 1,3 GB de artefatos públicos mais as dependências Python. Confira os endereços e hashes em `porto/artifacts.json` e as versões Python em `porto/requirements.lock`. O uv cria um ambiente Python 3.12. Os arquivos ficam em `.venv/porto` na pasta de trabalho. Sem KVM, use apenas o primeiro par de comandos abaixo. Para estudar exclusivamente os Jobs, use o segundo.

```sh
python3 porto/lab.py setup-data
python3 porto/lab.py data
# Com esses mesmos componentes também é possível rodar mismatch.

python3 porto/lab.py setup-kube
python3 porto/lab.py kube
```

Cada execução começa do zero. Os serviços recebem um diretório temporário, uma rede só com loopback e credenciais locais descartáveis. Os processos e a VM terminam ao final. O laboratório não precisa de conta de nuvem, Docker, kubeconfig ou servidor externo. O isolamento de rede não torna seguro executar código de terceiros. Use apenas os scripts revisados.

Procure a última linha **Evidence** e abra o arquivo indicado em **Abrir meu JSON**. A pasta oculta `.venv/porto` guarda o último sucesso de cada modo em `evidence-<modo>.json`. Se uma execução falhar, um arquivo anterior pode continuar lá. Verifique o horário. Para liberar o espaço, depois que todas as execuções terminarem, guarde os relatórios que quiser e remova somente a pasta `.venv/porto` criada pelo kit.

## Investigue uma decisão por vez

### P05 · Quem confirmou o quarto evento?

Em `sandbox.py`, veja como `brokers()` cria três processos Kafka em KRaft. O tópico rides tem duas partições e três réplicas de cada uma. B8 segue pela partição 1. A7 e C9 seguem pela 0. É uma escolha explícita para este exercício.

O produtor pede confirmação de todas as réplicas em dia (`acks=all`). Após três confirmações, o laboratório encerra o líder da partição 0. Compare `kafka.initial` e `replacement`. A ISR é o grupo de réplicas em dia. Ela cai de três para duas, o mínimo configurado, e volta a três após o reinício. O número do novo líder pode variar.

**Sua vez.** Desenhe duas filas com os pares de `kafka.offsets`. Por que há dois eventos com offset zero? O que aconteceria com uma nova gravação se sobrasse apenas uma réplica em dia? Separe o requisito de escrita do quórum dos controladores.

### P07 · A tarefa caiu. O arquivo ficou?

Leia `flow.py`. O scheduler do Airflow dispara uma execução com quatro tarefas. O PostgreSQL temporário registra as tentativas. A primeira tentativa de bronze grava `bronze/p0.jsonl` pela API S3 do SeaweedFS e falha de propósito antes de confirmar o consumo no Kafka. Procure `failed`, `up_for_retry` e a tentativa 2. A consulta de estado pode pular estados muito breves.

Em `stages.py`, a segunda tentativa relê as mensagens desde zero, compara os bytes de p0, grava p1 e confirma os próximos offsets, 4 e 2. A tarefa reaproveitou um objeto. O grupo de consumo ainda não tinha avançado. Esse exemplo usa um lote fixo e atribuição manual de partições.

**Sua vez.** Em uma cópia do kit, mude `retries=1` para `retries=0` em `flow.py`. Rode `data`. Preveja qual tarefa ficará sem iniciar e explique por que o comando termina com erro. Restaure a linha antes de prosseguir. A repetição segura depende da comparação de conteúdo e do identificador do lote. O commit de offsets e a gravação S3 são operações separadas.

### P06 · O que os dois executores fizeram?

Em `transform.py`, cada executor Spark lê um objeto S3. Nos modos data, all e mismatch, o estágio de barreira espera pelos dois ao mesmo tempo e o teste exige dois endereços distintos. O driver verifica as seis posições. A consulta descarta repetições idênticas, escolhe a maior versão por viagem e só então mantém CLOSED. Se a mesma versão trouxer dados incompatíveis, o processamento para.

**Sua vez.** Calcule o efeito de filtrar CLOSED antes de ordenar as versões. C9 reapareceria com R$ 5,50. A versão antiga de A7 chegou por último e vale R$ 9,00. Explique por que isso não altera os R$ 12,00 devidos. B8 repetida também rende uma única cobrança. São seis mensagens, cinco versões e duas cobranças.

O Spark grava e relê o pequeno Parquet em disco compartilhado na máquina. O driver o envia ao S3 em `staging/batch.parquet`. O uso de `collect()` e de um único arquivo facilita a inspeção dos seis eventos. Em escala, mantenha a validação distribuída e dimensione os arquivos pela carga.

### P10 · Como verificar o arquivo em outro ambiente?

No modo `all`, a tarefa verify lê o Parquet do S3 e inicia uma VM Debian descartável com K3s de um nó. Os componentes e a imagem Alpine chegam por uma mídia local. O arquivo pequeno viaja em um ConfigMap limitado pelo kit a 512 KiB. O modo `kube` faz a mesma verificação com `bank.csv`, sem Spark.

Abra `job.yaml` e `guest.sh`. O Job test-bad recebe um SHA-256 incorreto e termina com código 17. O test-good aceita o mesmo arquivo com o hash certo. Ambos rodam sem root, sem token montado e com limites de recursos. O roteiro também confirma que a conta padrão do namespace não pode ler Secrets.

**Sua vez.** Compare `silver.sha256` com `verify.kubernetes.sha256`. Uma cópia intacta pode conter uma cobrança errada? Para arquivos grandes, proponha uma referência de objeto e uma política de leitura mínima em lugar do ConfigMap.

### P11 e P12 · Quem pode ver o resultado?

Compare `example.json` e `mismatch.json` na pasta porto. Em `all`, o banco confirma A7 e B8 a R$ 12,00 cada. O processo grava uma cópia identificada pelo hash, troca `current.json` e relê o arquivo apontado. Em `mismatch`, o banco informa R$ 13,00 e R$ 11,00. A soma fecha, mas duas pessoas seriam cobradas incorretamente. O ponteiro continua no lote anterior de R$ 18,00. Um DAG bem-sucedido pode ter a decisão `hold`.

**Entrega.** Escreva a passagem de turno em cinco linhas. Registre o líder substituído, a posição de retomada por partição, a evidência do replay, a diferença por viagem e a decisão para o Financeiro. Anexe os dois JSONs. Para revisar, peça a um colega que identifique o incidente sem abrir seu código.

**Limites.** Os processos compartilham um computador e a instância S3 é única. O Spark usa Standalone fora da VM. O modo `data` publica sem a etapa K3s, e `mismatch` treina só o bloqueio financeiro. Estes dois cenários usam um único escritor. A próxima prática introduz a concorrência. A perda do computador inteiro continua fora do laboratório.

## Incidente · um worker cai e dois processos tentam publicar

O turno está acabando. O operador inicia uma nova publicação porque a tela ainda mostra o lote de ontem. Enquanto isso, a execução original continua ativa. Há dois problemas diferentes aqui. O processamento pode repetir trabalho e a publicação pode perder uma atualização.

Rode o comando abaixo depois de `setup-data` ou `setup`. Ele usa o cluster, o scheduler e o S3 local. A VM fica desligada. No portal, escolha **Queda de um worker** ou abra o seu `evidence-incident.json`.

```sh
python3 porto/lab.py incident
```

### 1. Qual foi o custo da recuperação?

Abra `transform.py` na função `record_read`. Cada tarefa registra que leu seu arquivo do S3 antes de entregar os eventos ao Spark. Quando as duas leituras aparecem, o supervisor em `sandbox.py` encerra o primeiro worker e seu executor. Em seguida inicia outro worker. O Spark escolhe onde repetir a tarefa perdida.

O laboratório segura a tarefa sobrevivente até a nova leitura começar. Assim fica fácil observar a substituição. As tarefas são independentes neste modo. O estágio de barreira usado em `all` poderia exigir que o grupo inteiro recomeçasse.

- Em `silver.recovery.reads`, o primeiro número conta leituras de P0 e o segundo, de P1. Uma leitura de P0 traz quatro eventos. Uma de P1 traz dois.
- Calcule `4 × reads[0] + 2 × reads[1]`. Compare com `events_read`. O resultado pode ser 10 ou 8. É uma contagem de eventos lidos nos arquivos de entrada, sem incluir tráfego de rede, bytes ou tempo de CPU.
- Compare com `silver.input` e `airflow.silver`. Chegaram seis posições ao cálculo e o Airflow executou silver uma vez. O Spark recuperou uma tarefa dentro dessa execução. Já a segunda tentativa de bronze foi decidida pelo Airflow.

**Experimento.** Repita o comando e compare os relatórios. Copie o primeiro antes da segunda execução. A partição perdida pode mudar. Uma diferença de custo entre as execuções deveria alterar a cobrança?

### 2. Qual publicação vale?

Veja `compete` em `stages.py`. Dois processos independentes, A e B, leem o lote 0 e o mesmo ETag de `current.json`. Pense no ETag como uma etiqueta que o serviço devolve ao ler o objeto. Os processos esperam um pelo outro antes de escrever. Cada um tenta apontar para o mesmo Parquet já conferido, identificando quem fez a troca.

A condição `If-Match` exige que a etiqueta ainda seja a mesma. Em `release.race.status`, HTTP 200 identifica a escrita aceita. O outro processo recebe HTTP 412 porque o ponteiro mudou. O laboratório relê o ponteiro, confere o vencedor e verifica os bytes do Parquet publicado. O ETag serve para a condição de escrita. A conferência do arquivo usa SHA-256.

**Decisão de plantão.** Se o lote visível já contém o mesmo arquivo, registre a confirmação e encerre. Se o conteúdo for diferente, preserve a publicação visível e investigue qual versão tem prioridade. Reenviar sem condição poderia desfazer a publicação de outra pessoa. Essa proteção depende de todos os escritores respeitarem a condição. Ela protege a troca de um objeto e não cria uma transação entre Kafka, S3 e Airflow.

**Entrega extra.** Anexe o relatório e registre a partição perdida, o número de eventos relidos, quem repetiu cada tarefa, qual processo publicou e como você verificou o resultado. Uma resposta completa explica como podem coexistir uma releitura, duas tentativas de publicação e apenas duas cobranças.

## P07 · Três ciclos do Airflow

O painel ficou em R$ 24,00 por dois ciclos. O agendador parou? Antes de reiniciar o serviço, procure evidências de três coisas. A execução terminou? Havia mensagens novas? O consumidor mudou o estado que alimenta o painel?

No portal, escolha **Três ciclos**. Na sua máquina, use `setup-data` ou `setup` e rode o comando abaixo. Ele usa Kafka, Airflow, PostgreSQL e o S3 local. Os valores são uma prévia operacional, sem publicação para o banco.

```sh
python3 porto/lab.py continuous
```

1. Abra `flow.py` e localize `porto_watch`. Com `@continuous`, o Airflow agenda a próxima execução assim que a anterior termina. `max_active_runs=1` evita duas execuções ativas do mesmo DAG. Isso não define um intervalo fixo de tempo.
2. Confira `airflow.cycles` em `evidence-continuous.json`. O primeiro par de offsets pertence a P0 e P1, nessa ordem. Cada ciclo lê de `start` até antes de `next`. O primeiro lê seis eventos, registra três viagens no estado e mantém duas cobranças. A lista `kafka.offsets` cobre esse lote inicial.
3. No segundo ciclo, o início e o fim são iguais, 4 e 2. A tarefa conclui com zero eventos. O ETag de `projection.json` continua igual, pois o consumidor não regravou o objeto. Apagar o resultado ou zerar o painel daria uma informação falsa.
4. Só depois desse ciclo o supervisor envia `corrections.csv`. B8 chega na versão 2 por R$ 9,50 e depois na versão 1 por R$ 12,00. P1 avança de 2 para 4 e P0 permanece em 4. Duas mensagens mudaram uma viagem. Some A7 e B8 à mão.

**Sua vez.** Explique por que o segundo ciclo pode estar saudável mesmo sem mudança de valor. Uma fonte parada também pode produzir zero eventos. Qual sinal da estação de bicicletas ajudaria a distinguir as duas situações? Na revisão, compare o horário do último envio confirmado pela estação com a janela normal de operação.

Em `cycle.py`, o consumidor compara o checkpoint salvo no S3 com os offsets do grupo watch. Ele para se houver divergência. A gravação condicional no S3 e o commit no Kafka são separados. Antes de reprocessar uma falha entre essas etapas, reconcilie as posições e as versões das viagens. O laboratório observa as três primeiras execuções agendadas, confere os horários no PostgreSQL e encerra os serviços. Um ciclo adicional que entre na fila não altera dados. Não há serviço permanente nem cobrança de nuvem.

## P07 · Retomar após a falha

No exercício **Três ciclos**, a correção da viagem B8 chegou no terceiro ciclo. Desta vez, o processo cai logo depois de salvar a nova prévia e antes de avisar o Kafka. Na volta, a tarefa encontra dois registros diferentes de onde deveria continuar.

Abra **Retomar após a falha** no portal. Para reproduzir o incidente no terminal depois de `setup-data` ou `setup`, rode o comando abaixo. Você não precisa de KVM para esta prática.

```sh
python3 porto/lab.py recovery
```

### Onde a tarefa parou?

Um checkpoint guarda o estado calculado e a próxima posição de leitura por partição. O grupo de consumo do Kafka também registra essas posições quando recebe o commit. O par de números segue a ordem P0, P1.

- **Kafka [4, 2]**. O grupo watch ainda retomaria a leitura no offset 2 de P1.
- **S3 [4, 4]**. O arquivo `projection.json` já inclui as mensagens de P1 nos offsets 2 e 3. O offset 4 indica a próxima leitura.
- **Airflow**. A primeira tentativa da tarefa do terceiro ciclo termina com erro. O scheduler executa o retry no mesmo ciclo.

Antes de olhar a solução, escolha uma ação no portal. Qual seria o risco de repetir o desconto? E se alguém avançasse o offset sem conferir o arquivo?

### Verifique antes de confirmar

1. Em `cycle.py`, procure `os._exit(17)`. O processo da tarefa termina depois de gravar e reler o objeto. Os serviços continuam ativos para o retry.
2. Em `recovery.py`, acompanhe `repair`. A tarefa exige o intervalo esperado e o histórico completo. Ela relê os oito eventos do Kafka em memória, partindo de um estado vazio. Apenas duas mensagens chegaram no terceiro ciclo. As oito leituras pertencem à conferência.
3. Compare cada viagem, inclusive a cancelada, com sua versão, estado e valor. O teste cria uma cópia em memória com A7 por R$ 11,00 e B8 por R$ 10,50. A soma de R$ 21,50 parece certa. O replay encontra R$ 12,00 e R$ 9,50, respectivamente. A cópia adulterada é descartada.
4. A tarefa confere novamente o grupo e o objeto real. Só então confirma a próxima posição de P1, que passa de 2 para 4. P0 permanece em 4. A tarefa relê o que ficou salvo nos dois sistemas.

Em `evidence-recovery.json`, procure `airflow.recovery`. O campo `attempts` mostra a falha e o sucesso registrados pelo Airflow. Em `writes`, os números [1, 0] contam as chamadas de gravação do checkpoint aceitas pelo S3 em cada tentativa do terceiro ciclo. A segunda tentativa preservou o ETag e a versão 2 de B8. Aplicar novamente a diferença de R$ 2,50 reduziria a prévia para R$ 19,00.

**Passagem de turno.** Registre os offsets antes e depois, a divergência que o teste encontrou e a evidência de que o checkpoint não foi regravado. Explique por que o fechamento ainda deve esperar. Compare B8 com o extrato original em `bank.csv`.

**Limites.** O laboratório tem um único escritor, duas partições e um histórico pequeno e estável. Sem os eventos retidos ou com mudança de grupo ou de arquivo durante a conferência, a tarefa deve parar para investigação. A checagem do ETag e o commit são operações separadas. Em produção, seria preciso coordenar escritores e definir como recuperar uma base confiável sem reler todo o histórico.

## P09 · Acesso ao extrato no Kubernetes

O Financeiro abriu o extrato, mas recebeu uma negativa ao tentar listar os objetos. É preciso aumentar a permissão? Primeiro identifique quem fez o pedido, qual era a operação e a qual aplicativo o token se destinava.

No portal, escolha **Acesso ao extrato**. Para repetir na máquina, use `setup` completo, com uv e KVM. O modo `setup-kube` sozinho não instala as bibliotecas Python que geram as identidades. A prática usa apenas a VM e o ambiente Python, sem iniciar Kafka ou Airflow.

```sh
python3 porto/lab.py identity
```

O OpenID Connect (OIDC) permite que a API confie nas identidades de um emissor. Neste exercício, `identity.py` prepara identidades fictícias e tokens de curta duração. Dentro da VM, `issuer.py` disponibiliza por HTTPS os metadados e a chave pública do emissor de teste. O K3s verifica a assinatura, o emissor e a audiência, que identifica para qual aplicativo o token foi emitido. Depois o controle de acesso por papéis (RBAC) decide se a operação é permitida.

Abra `access.yaml`. A Role concede apenas `get` no ConfigMap chamado `batch` dentro do namespace `porto`. O RoleBinding associa essa regra ao grupo `oidc:finance`. Compare os quatro pedidos em `kubernetes.access` no relatório.

- **200** · A pessoa do Financeiro pode abrir o objeto pelo nome.
- **403** · Com a mesma identidade, listar a coleção é negado. Isso evita revelar os demais objetos.
- **403** · A identidade de visitante é válida, mas o grupo não tem a regra de leitura.
- **401** · O token destinado ao painel é recusado pela API. Alterar a Role não corrige a audiência.

**Entrega.** Escreva uma resposta ao chamado sem conceder acesso adicional. Diga como consultar o objeto permitido e o que revisar no aplicativo que recebeu 401. Não anexe tokens, chaves ou configurações de administrador. Em um sistema real, o próprio acesso a dados financeiros exige autorização específica. Aqui o conteúdo é sintético.

O emissor de teste reproduz a descoberta de chaves e o uso de tokens já emitidos. O laboratório não cria usuários externos nem implementa uma tela de login, renovação de sessão ou rotação de chaves. A VM e os arquivos de identidade são descartados. O relatório registra os códigos HTTP, as verificações do arquivo e seu hash.

## Se travar

- Se `unshare` for bloqueado, use os relatórios no portal. Mantenha as proteções do sistema.
- Em erro de download, repita a preparação. Se a verificação de integridade continuar falhando, confira o endereço com o mantenedor. Preserve o hash esperado.
- Se faltar memória, rode `data` e `kube` separadamente. A integração via Parquet só é comprovada por `all`.

## Referências

[Kafka](https://kafka.apache.org/43/getting-started/quickstart/) · [Apache Airflow](https://airflow.apache.org/docs/apache-airflow/stable/) · [Spark Standalone](https://spark.apache.org/docs/4.1.1/spark-standalone.html) · [SeaweedFS S3 API](https://github.com/seaweedfs/seaweedfs/wiki/Amazon-S3-API) · [K3s](https://docs.k3s.io/installation/airgap) · [Kubernetes Jobs](https://kubernetes.io/docs/concepts/workloads/controllers/job/) · [S3 If-Match](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html) · [Spark TaskContext](https://spark.apache.org/docs/latest/api/python/reference/api/pyspark.TaskContext.attemptNumber.html) · [Airflow timetables](https://airflow.apache.org/docs/apache-airflow/stable/authoring-and-scheduling/timetable.html) · [Kubernetes OIDC](https://kubernetes.io/docs/reference/access-authn-authz/authentication/#openid-connect-tokens) · [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/)
