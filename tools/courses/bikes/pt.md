# De onde saiu a bicicleta?

Às 9h você precisa entregar o relatório de um turno da rede. O arquivo tem uma estação silenciosa e uma correção que só chegou no dia seguinte. Primeiro, leia os sete registros de history.csv. Circule o zero que pode mudar. Guarde sua previsão até D12.

**Como conferir uma correção.** Anote o código da estação, o horário e a revisão ao lado da sua previsão. Se o saldo mudar, você vai conseguir localizar a leitura substituída e explicar por que o relatório mudou.

## Preparação

Extraia o ZIP numa pasta nova e abra o terminal nela. Use Python 3.14 de 64 bits. Conferimos o kit em Linux x86-64. Em outro sistema, se não houver uma distribuição compatível, continue no navegador e use collect.py e scale.py com a biblioteca padrão. A instalação baixa pacotes públicos. As práticas seguintes usam apenas arquivos locais.

No Linux ou macOS, execute uma linha de cada vez.

    python3.14 -m venv .venv
    source .venv/bin/activate

No Windows PowerShell, crie o ambiente e use o executável dele.

    py -3.14 -m venv .venv
    .\.venv\Scripts\Activate.ps1

Se a ativação estiver bloqueada, substitua python por .\.venv\Scripts\python.exe nos comandos. Mantenha os arquivos do kit juntos.

    python -V
    python collect.py
    python -m pip install --only-binary=:all: -r requirements.txt

O coletor funciona mesmo antes da instalação. Os números em requirements.txt fixam as versões. O ZIP contém o material do curso e o código dos exemplos. As bibliotecas mantêm suas próprias licenças.

Em Linux com memória limitada, reduza o número de threads antes de rodar os exemplos. Se o sistema impedir a criação de threads, use as versões do navegador enquanto ajusta o ambiente.

    export MALLOC_ARENA_MAX=2 ARROW_DEFAULT_MEMORY_POOL=system
    export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 POLARS_MAX_THREADS=1

## D01 a D04 · Confira a origem

1. Leia stations.sql e history.csv. 007 é texto. O turno da amostra usa UTC−3. Cada posição representa uma leitura prevista às 08h, 08h15, 08h30 ou 08h45. Desenhe uma grade com as três estações e quatro posições. Não preencha lacunas com zero.
2. Em uma cópia de history.csv crie uma linha com bikes vazio. Separe essa linha antes da carga. Escreva um JSON Lines de rejeições com arquivo, linha e motivo. Confira recebidas = aceitas + rejeitadas. Restaure o arquivo para os testes de referência.
3. P03 usa páginas de viagens para praticar a retomada. Em collect.py troque o segundo argumento de collect(saved, 2) por 1. Preveja a primeira asserção que falha. Restaure 2 e confira cursores 2, 3 e 4 com três, quatro e quatro IDs distintos. O arquivo temporário é trocado junto com o cursor. pages.json traz outras páginas, agora de leituras, para D12.
4. Em audit.sql, COUNT(*) conta linhas diárias. Antes de somar leituras, verifique se a chave dia e estação é única. Em network.py, procure a restrição PRIMARY KEY. Compare com a tarifa duplicada de D04.

## D05 a D08 · Troque a ferramenta, preserve a pergunta

    python tables.py
    python storage.py

- Em occupancy, np.divide escreve apenas onde mask é verdadeira. Tire out e observe por que não dá para confiar nas posições sem escrita. Volte ao vetor inicializado com NaN. Confira a primeira razão de 0,5, o zero válido e as duas ausências.
- Em tables.py, compare as duas linhas de 01h30 pelo deslocamento. O último horário fica três horas depois. A janela de duas linhas termina em 3 e a de duas horas em 5. Mova a última leitura para perto da anterior e refaça a previsão.
- P06 começa na função reconcile. Esconda a implementação e escreva a sua. Entregue 007 sem fechamento e A com resíduo +1. Compare uma estação sem viagens com uma viagem órfã. Só a segunda situação deve impedir o relatório. A entrada fornecida já contém B sem viagens.
- Em storage.py, normalize recusa a terceira linha de junho. Confira a diferença entre o campo bikes nulo e um texto inválido. Compare bytes, dois grupos de linhas e contagem de arquivos em dois diretórios temporários. Para inspecioná-los, coloque um breakpoint dentro de run.
- Procure SCAN, PROJECT e SELECTION no plano do Polars. Compare a estação B em pandas e Polars. Repita com mês 05 nos dois filtros e atualize a previsão. A ordenação por trip alinha a comparação numérica. A tolerância absoluta de 1e−9 vale para razões, nunca para IDs.

## D09 e D10 · Meça antes de decidir

    python scale.py --rows 10003
    python scale.py --rows 100003
    python scale.py --rows 10003 --budget 1

O último comando deve parar com MemoryError. É um alarme após o lote. O programa mede alocações rastreadas pelo Python, não impõe uma cota ao sistema operacional. Registre máquina, versões, bytes de entrada, tempo e pico para cada lote. As médias de 17 e 1024 linhas por lote precisam coincidir na mesma entrada. Reduza o volume se necessário. A avaliação não depende da velocidade.

Simule thresholds de 0%, 75% e 100% no portal. Registre um alerta que poderia esperar e uma estação silenciosa que passaria despercebida. Qual ação você recomenda em cada caso?

## D11 e D12 · Entrega independente

Em uma segunda pasta, mantenha os dados, os dois SQLs e verify.py. Escreva seu próprio network.py antes de consultar a versão de referência. Use apply para comparar revisões, gaps para juntar lacunas, publish para gravar, read para recuperar o relatório confirmado e audit para consultar as linhas. Veja as chamadas em verify.py. O laboratório assume um escritor local, cadastro fixo, histórico inicial imutável e páginas anexadas em ordem. O índice stop limita quantas páginas já chegaram. A chave da leitura é dia local, estação e posição. O saldo deve ser inteiro não negativo. Revisões iguais com saldos conflitantes interrompem a carga.

Rode os comandos na ordem, em uma pasta sem report. Para repetir do começo, extraia outra cópia.

    python network.py 2
    python network.py 3 --interrupt
    python network.py 3
    python network.py 4
    python verify.py

1. Abra report/current.json. A página com código 7 foi registrada com uma rejeição. A estação 007 permanece distinta. Há três estações por dia. Em 1º de maio, cinco leituras e três zeros.
2. A interrupção deixa pending.json e um Parquet fora do manifesto confirmado. O relatório continua com cinco leituras. Liste os arquivos para investigar. Leia somente os apontados por current.json.
3. A correção de 1º de maio substitui o zero das 08h de 007 por 2 e preenche 08h45. Agora são seis leituras e dois zeros na rede nesse dia. O arquivo de 2 de maio permanece o mesmo.
4. O replay não cria outra partição. Confira as lacunas de B entre 08h15 e 08h45 do primeiro dia. C não respondeu em nenhum dos dias. O threshold de 75% é aplicado por estação. O status descreve cobertura, não disponibilidade.
5. verify.py usa pastas temporárias novas para comparar carga completa e incremental. Repita com uma quinta página de sua autoria, incluindo uma estação sem leitura anterior. Atualize os resultados esperados antes de executar. Uma troca de arquivo local não garante atomicidade em armazenamento distribuído.

Entregue contrato, código, dados, testes, consulta, relatório diário com lacunas, limitações e roteiro de recuperação. Peça a outra pessoa que reproduza e indique quais horários realmente tiveram estoque zero. Registre onde ela precisou de ajuda. A execução do exemplo sozinha não demonstra domínio.
