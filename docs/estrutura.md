# Open Data · Como o aluno encontra seu caminho

[Abrir o portal](https://opendata.intentus.dev/#/pt/home) · [Mapa da formação](https://opendata.intentus.dev/#/pt/courses/data-engineering/2026.12) · [Guia de linguagem](guia-editorial.md) · [Pesquisa e decisões](referencias.md) · [Acervo de notebooks](modulos.md)

Este guia registra as decisões de navegação do curso de Engenharia de Dados. Para criar ou revisar uma aula no motor atual, consulte o [guia de autoria](../tools/courses/README.md). A grade de cada área define objetivos e pré-requisitos. Os arquivos de aulas descrevem o que acontece na tela. O README indica os endereços públicos. O roadmap registra o que falta entregar, a arquitetura especifica o formato dos dados e o guia de operação explica como testar cada ambiente.

## Como planejar a semana

Abra o [planejador semanal](https://opendata.intentus.dev/#/pt/courses/plan). O percurso até o primeiro relatório SQL segue os pré-requisitos de P03. Inclui a primeira área e a parte essencial de SQL. A formação essencial passa pelas 12 áreas e a completa acrescenta as oito aulas opcionais.

Escolha quantas horas você tem. O plano usa a estimativa mais longa de cada atividade, respeita a ordem da grade e divide projetos maiores em partes. Algumas semanas têm tempo livre para revisar. Os atalhos de P03, P06, P09 e P12 levam à semana de conclusão prevista de cada projeto incluído. Você pode baixar o plano em Markdown e marcar as tarefas no seu próprio arquivo. O plano não contém dados de conta nem acompanha o progresso automaticamente.

## Como praticar com outros dados

Antes de avançar para a próxima aula, abra **Outro cenário** ou **Revisão do bloco** no projeto. Veja o que mudou na regra, faça a conta e escolha uma ação. Escreva uma frase que ajude outra pessoa a conferir a decisão. Use **Baixar CSV** para refazer a conta em uma planilha ou em código. Um campo vazio no arquivo corresponde ao traço da tabela.

Há 12 amostras por projeto. **Outra amostra** troca os dados e a situação. Se estiver estudando em dupla, anote o projeto e o número da amostra para reproduzir o caso. Nos projetos de processamento e de segurança, vale comparar dois resultados iguais.

- Em [P06](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P06), compare as amostras 3 e 4. Nas duas, o saldo é zero. Em qual delas faltam informações para encerrar a análise?
- Em [P09](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P09), compare as amostras 2 e 3. O extrato confere nas duas. O parceiro pode receber o mesmo relatório?

O portal verifica o valor e a ação. Quando ambos conferem, compare sua resposta com os exemplos **Parcial** e **Demonstrado**. Uma resposta completa aponta a evidência, explica a regra e mostra a próxima ação. O texto livre não recebe nota automática. Há sugestões de correção no guia **Para quem vai conduzir uma turma**, na grade.

### Bibliotecas · quatro perguntas sobre o mesmo arquivo

Em cada revisão do bloco, selecione **Bibliotecas · 261 linhas**. O CSV tem eventos de seis unidades fictícias. A tabela na tela mostra as seis primeiras linhas. Abra **Consultar as 261 linhas em SQL** para executar uma consulta na tabela `loans`. A edição do código é livre. Cada execução começa com os mesmos dados. A tela exibe até 20 linhas do resultado.

1. [P03](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P03) · Descubra por que uma retirada pode gerar três linhas.
2. [P06](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P06) · Reconstrua os empréstimos ativos após devoluções e reenvios fora de ordem.
3. [P09](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P09) · Aplique o threshold de leitores distintos por unidade antes de compartilhar as contagens.
4. [P12](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P12) · Confira se o painel pode ser publicado mesmo quando o total geral bate.

Os rascunhos ficam na aba. Para guardar seu SQL, copie a consulta antes de fechar a sessão. Com uma conta, acertar a revisão de um desses quatro projetos agenda uma nova tentativa para três dias depois em **Meu aprendizado**. O backup da conta inclui a data da revisão. As consultas e justificativas ficam de fora. Visitantes podem fazer os mesmos desafios e recebem uma sugestão de quando repetir a atividade.

Na [aula 09.05](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.05), avalie um pedido de exclusão em duas etapas. Aplique a política fictícia à campanha, à fatura e à base de testes. Depois simule o fim da disputa e identifique o que precisa mudar.

## Idiomas, moedas e datas

Use [CaseFormat](locale.js) nas telas. Na Farol, `amount` indica o preço na moeda da edição e `amount_cents` indica centavos. Consulte o [guia editorial](guia-editorial.md) para dados de fontes externas. Mantenha os campos dos arquivos e do código iguais nos dois idiomas.

Para testar os cinco cursos em português e inglês, rode `make browser` na raiz do projeto. O [percurso de leitura](../tools/sql-web/course-survey.mjs) abre cada etapa com a configuração regional oposta ao idioma escolhido. Ele confere a navegação, o espaço em tela e termos que possam ter ficado sem tradução.

Para executar as soluções de Python e SQL, rode `make course-check`. Os testes usam dados locais e simulam falhas de conexão. Os dois comandos preparam o servidor e encerram a prévia ao terminar.

Depois de regenerar qualquer kit de P07 a P12, rode `python3 tools/dados_zips_en.py --write`. O kit em inglês usa os mesmos dados e programas e inclui só a seção em inglês do README. Essa seção começa no segundo título de nível 1 e deve conter todos os comandos necessários.

## Uma entrada para cada intenção

Quem precisa entender por que a receita dobrou pode desconhecer a palavra *fanout*. Quem pesquisa *fanout* talvez já conheça SQL e queira apenas um contraexemplo. Os dois precisam chegar à mesma situação com o menor número possível de desvios.

- **Quero aprender com orientação → [Trilhas](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/01.01).** Mapa da formação, conhecimentos prévios, sequência sugerida e resultado a demonstrar. Quem está começando pode entrar direto em [Da linha ao indicador](https://opendata.intentus.dev/#/pt/courses).
- **Quero tentar resolver → [Laboratório](https://opendata.intentus.dev/#/pt/lab).** A atividade começa por uma situação. O aluno testa uma hipótese e recebe uma explicação que muda de acordo com a resposta.
- **Quero consultar ou estudar a fundo → [Biblioteca](https://opendata.intentus.dev/#/pt/library).** Conceitos para consulta rápida e cursos para estudo longo. A entrada de um curso mostra nível, ambiente, como começar e módulos. Seus arquivos ficam na fonte de origem.
- **Quero implementar → [Tecnologias](https://opendata.intentus.dev/#/pt/library).** Abre um guia da ferramenta ou plataforma. Cada exemplo aponta para o conceito que explica seu comportamento.

A marca volta ao início. A busca e o idioma ficam sempre acessíveis. O rodapé dá acesso à contribuição e ao repositório. Sobre, política editorial e relato de erros devem ganhar páginas próprias quando houver operação pública.

## Leitura de dia e à noite

O seletor entre a busca e os idiomas mostra uma paisagem para cada tema. Escolha Claro, Escuro ou Rosa. Na primeira visita, o portal segue a preferência do sistema. Ao escolher um tema, o navegador guarda a opção em `open-data.theme` quando o armazenamento local está disponível. A mudança preserva o exercício e a posição na aula.

As cores dos três temas ficam em [temas.css](temas.css). Nas próximas aulas, use as variáveis das superfícies, do texto, das seleções e dos avisos. Mantenha os rótulos de acerto e erro legíveis mesmo sem cor. A [ilustração da costa](assets/farol.js) é vetorial e funciona offline.

## Primeiros passos com dados

[A primeira aula](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/01.01) começa com duas compras na loja Farol. As seis aulas e o projeto têm quatro partes cada. As escolhas da primeira área ficam na aba durante a sessão. Para guardar o que fez, baixe a ficha de respostas. Ela pode estar incompleta.

No portal público, você estuda como visitante. Guarde o link da aula para abri-la depois. Antes de fechar a aba, baixe os arquivos de que vai precisar. Se o navegador bloquear o armazenamento da sessão, baixe também antes de recarregar. A preferência de tema é independente do progresso.

Os exemplos estão em [aulas](aulas/). Os pedidos vêm dos dois CSVs do caso. Se os dados mudarem, execute `python3 tools/dados_aula.py --write` e revise os enunciados. Para conferir a sincronização, use `python3 tools/dados_aula.py`. Execute `node tools/conferir_aulas.cjs` para validar as 28 partes nos dois idiomas, inclusive os cálculos, a classificação dos pedidos e a ficha do projeto.

## Programação e ferramentas

A [oficina de Python](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/02.01) vai do caixa da loja a [um validador](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P02). A primeira aula funciona no navegador. Você também pode repetir a prática no terminal do computador. Os rascunhos ficam na aba. No projeto, as três últimas etapas compartilham o mesmo programa. A revisão da mensagem para a equipe é humana.

Em Python e [SQL](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/03.01), **Começar do zero** abre um roteiro de seis e quatro exercícios, respectivamente. **Testar o que já sei** leva direto ao desafio final. A verificação orienta a escolha de onde começar. É possível ir direto à aula. O desafio inicial não substitui as verificações da aula.

O [editor CodeMirror](https://codemirror.net/) é carregado ao abrir a primeira atividade de programação. A primeira execução carrega o [Pyodide](https://pyodide.org/en/stable/usage/webworker.html) local, cerca de 17 MB. Um worker executa o código em um iframe com origem isolada, sem acesso de rede para os programas. O interpretador recebe cópias dos arquivos da aula. A saída exibida tem limite de 16 mil caracteres e o tempo de execução é de sete segundos após o carregamento. Depois de cada tentativa, um novo interpretador pode ficar preparado por até 90 segundos. Evite colar informações pessoais ou código desconhecido. Os testes são formativos e não constituem um sistema antifraude.

Para reproduzir os exemplos no computador, baixe os arquivos do projeto na mesma pasta e execute `python programa.py lote.csv` e `python teste.py`. Na edição em inglês, use `python program.py batch.csv` e `python test.py`. O projeto verifica IDs presentes, a data de compra, o formato do preço e a primeira ocorrência válida por ID. É um exercício com arquivos locais. Não cobre publicação atômica nem todo o contrato de um serviço real.

### Manutenção da área 02

- Edite os [exemplos e verificações](python/lessons.js), o [simulador Git](python/git.js) e a [interface](../framework/components/program.mjs). Os dados de exercício derivam de [pedidos](caso/orders.csv) e [itens](caso/items.csv).
- Para recriar os pacotes do editor e do interpretador, entre em `tools/python-web`, execute `npm ci` e depois `node build.mjs`. As versões estão fixadas no lockfile. Preserve [os avisos das dependências](python/NOTICE.txt). Não é preciso instalar Node para estudar.
- Na raiz, `node tools/conferir_python.cjs` executa as soluções em Python local, os testes do projeto e as duas versões do lote. Confira também no navegador a execução sem internet, a interrupção de laços, o download e a troca de tema durante uma edição.

## SQL, bancos e armazenamento

A [primeira consulta](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/03.01) usa as mesmas compras da área 01. A oficina tem oito aulas de quatro etapas e um [projeto](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P03) em quatro partes. A conferência compara os resultados na ordem solicitada e aceita consultas diferentes. Na janela com empate, também procura o código do evento na ordenação da janela. Nos planos de consulta, a escolha do índice e a interpretação ficam para o aluno justificar.

O [laboratório livre](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/03.01/lab) mantém duas conexões abertas no mesmo banco enquanto a página está ativa. Os três CSVs da Farol vêm carregados. Um arquivo CSV, JSON ou Parquet de até 16 MB pode substituir a tabela `imported`. O leitor infere tipos. Para preservar códigos em CSV, experimente `SELECT * FROM read_csv('input.csv', all_varchar=true)`. O editor guarda o texto SQL neste navegador. Evite dados confidenciais. Os arquivos pessoais ficam na memória da sessão.

Em [Localidades do IBGE](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/03.01/ibge), o aluno conta UFs e municípios, investiga a multiplicação de linhas e compara as três maiores listas. Em [População do Banco Mundial](https://opendata.intentus.dev/#/en/data-engineering/2026.12/03.01/world), compara o indicador de 2023 ao cadastro de economias, identifica agregados e mede a diferença para o valor mundial publicado. Os dois casos têm quatro etapas e estão nos dois idiomas. A primeira execução consulta as APIs diretamente. Os testes usam a mesma coleta das consultas e calculam a referência em JavaScript. Uma nova visita pode receber números revisados. A publicação do portal precisa permitir conexões HTTPS a `servicodados.ibge.gov.br` e `api.worldbank.org`.

### Manutenção da área 03

- Edite [aulas](sql/lessons.js), [fontes públicas](sql/lab.js) e [interface](../framework/components/query.mjs). A execução usa [DuckDB-Wasm](https://duckdb.org/docs/stable/clients/wasm/overview) e CodeMirror. O portal carrega o motor sob demanda. A consulta do aluno roda em um worker isolado. As APIs são lidas pela página. Apenas as listas de registros chegam ao banco.
- Na raiz, rode `python3 tools/dados_sql.py`. Para recriar os dados a partir dos CSVs, adicione `--write` com PyArrow instalado. Em `tools/sql-web`, rode `npm ci` e `node build.mjs` para empacotar o motor. Preserve [as licenças](sql/NOTICE.txt). Ao atualizar o DuckDB, confira a versão do motor, a arquitetura e as extensões assinadas de JSON e Parquet em `https://extensions.duckdb.org/v1.4.3/wasm_eh/`.
- Abra a prévia com `make course-preview`. Para testar sem depender das APIs públicas, use `make course-check`. Para conferir também as consultas ao IBGE e ao Banco Mundial, rode `make online` separadamente.


## Modelagem e métricas

A [área 04](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/04.01) retoma o projeto P03. Em seis aulas, o aluno define vendas e caixa, verifica a granularidade dos fatos, compara cortes e testa versões da dimensão de loja. Depois recalcula indicadores e reproduz publicações. A chegada do estorno E09 em 9 de fevereiro, a troca de região e os incidentes de cobertura são cenários didáticos. O arquivo original de pagamentos informa a data do lançamento.

O [projeto P04](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P04) reúne quatro consultas, o modelo e a justificativa de negócio. A conferência executa os rascunhos separadamente e verifica o preenchimento dos campos. A justificativa é avaliada por uma pessoa. O arquivo SQL exportado inclui a carga dos três CSVs em uma base DuckDB nova. O relatório Markdown traz o diagrama em Mermaid. O [laboratório da área](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/04.01/lab) inclui os fatos, as dimensões e as edições da publicação.

Os [exercícios](model/lessons.js) e [controles](../framework/components/model.mjs) compartilham o editor e o motor da área 03. O [teste de Modelagem](../tools/sql-web/course-modeling.mjs) cobre as soluções, os cenários alternativos e a navegação nos dois idiomas.

## Ingestão e integração

A [área 05](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/05.01) vem depois de P02 e P03. Os eventos são atualizações de saldo de uma fonte sintética independente dos pagamentos da área 04. Cada arquivo representa a sequência física da entrega. No laboratório, os valores são reais inteiros, com zero permitido. Uma exclusão deixa gravada a versão da chave. O conteúdo de negócio inclui operação, valor e hora do evento. O horário de entrega e o lote fazem parte do transporte.

- A [bancada de arquivos](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/05.02/files) usa a aba para visitantes e o IndexedDB por conta para quem entrou. Uma gravação confirma estado, decisões, quarentena e posição. Uma escrita abortada não muda o checkpoint. O navegador mantém uma base de teste por origem até sua remoção ou limpeza do armazenamento. Use apenas dados sintéticos. A bancada aceita JSONL UTF-8 de até 256 KiB e 1.000 linhas, com dez passagens por arquivo. O exercício de quarentena inclui um campo objeto, um zero válido e uma linha truncada.
- A [coleta pública](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/05.03/api) lê o [cadastro do Banco Mundial](https://datahelpdesk.worldbank.org/knowledgebase/articles/898590-country-api-queries) em páginas de cem registros. A página mantém o cursor em memória. A simulação separada da Farol permite repetir erros de entrega e [HTTP 429](https://www.rfc-editor.org/rfc/rfc6585#section-4) sem sobrecarregar o serviço público.
- No [projeto P05](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P05), o script Python interrompe uma passagem depois da linha 5 e faz dois replays completos em memória. A execução aprovada fornece os dados da auditoria DuckDB. Se não existir um resultado do aluno, o painel identifica o exemplo de referência. O relatório inclui as 21 decisões, duas chaves ativas, um marcador de exclusão e uma rejeição única. O procedimento de plantão requer revisão humana.

Para atualizar o pacote após mudar o arquivo de eventos ou [o script de referência](ingest/pipeline.py), rode `python3 tools/dados_ingestao.py --write`. Sem a opção de escrita, o comando verifica se o pacote está atualizado. Rode `make course-check` para testar os dados locais e `make online` para consultar as APIs públicas. Os [exercícios](ingest/lessons.js) usam os mesmos ambientes de Python e SQL das áreas anteriores.

## Processamento e sistemas distribuídos

A [área 06](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/06.01) começa com o arquivo de pedidos. A medição em Python usa o sistema de arquivos em memória. O cronômetro dos Web Workers inclui inicialização, cópia e retorno dos dados. Só o cálculo interno se repete. A fila, o tráfego de shuffle e broadcast e a concentração de carga são simulações locais com hipóteses explícitas.

O [projeto P06](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P06) usa as mensagens da área 05. Cada posição do arquivo conta uma vez, inclusive reenvios físicos. Os horários pertencem à mesma hora. Um watermark global segue a ordem do arquivo. Uma janela fecha quando seu fim é menor ou igual ao maior horário de evento menos a tolerância. O encerramento manual só existe porque o arquivo é finito. A atualização provisória a cada cinco minutos independe desse fechamento.

Os dois checkpoints ficam no armazenamento local do navegador. O teste reabre cada estado após a posição 5 e compara a sequência completa com o replay. Até os dois fechamentos, o SQL usa dados de referência identificados na tela. Para reproduzir a entrega, mantenha os seis downloads na mesma pasta. Rode `python3 stream.py` e execute `audit.sql` em DuckDB com suporte a JSON. Consulte `profile.json` para os tempos e as decisões por posição. A interpretação escrita pede revisão humana.

O [teste no navegador](../tools/sql-web/course-engineering.mjs) cobre a entrega, o código e a apresentação nos dois idiomas. Ele faz parte de `make course-check`.

## Orquestração e entrega de software

A [área 07](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/07.01) retoma [P05](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P05). O mapa recomenda concluir os projetos de Python e SQL antes da ingestão. A navegação é livre. Quem nunca programou pode começar pela [primeira conta da área 02](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/02.01). Antes dos exercícios com código, o aluno encontra uma revisão curta e links para as aulas de apoio. A oficina de programação aborda também Git, arquivos e testes. Uma formação introdutória de Python para dados merece um percurso próprio.

O diagrama calcula os tempos com duas vagas e simula a perda da última mensagem. O relógio do job dispara às 7h de 4 de fevereiro de 2026, em UTC−03. A janela de chegada dos dados vai das 10h às 10h30 do dia anterior, com fim exclusivo. A demonstração de concorrência compara duas escritas baseadas na mesma versão. O job Python usa um escritor local por vez. A infraestrutura e os ambientes na página são simulações.

No [plantão P07](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P07), o histórico temporário da aba permite retomar uma ocorrência após recarregar a página. O aluno consulta o recibo, recupera a execução e reconcilia o backfill. O kit tem uma cópia do [processador de ingestão](ingest/pipeline.py), os dados, o DAG, os testes e as definições de Docker e Terraform. O [guia de reprodução](delivery/README.md) explica como rodar o [kit](delivery/P07.zip) localmente. Python e DuckDB também executam no navegador. Os testes automáticos não avaliam a interpretação escrita.

Para atualizar os arquivos após alterações, execute `python3 tools/dados_ingestao.py --write` e `python3 tools/dados_entrega.py --write`. Execute os mesmos comandos sem `--write` para conferir se os dados e o pacote estão sincronizados. Rode `make course-check` para conferir as entregas nos dois idiomas.

## Qualidade e observabilidade

A [área 08](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/08.01) compara o extrato de [P04](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P04) com cópias sintéticas preparadas para o exercício. O fluxo de [P05](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P05) é independente. Mesmo quando os IDs coincidem, não há chave comum entre os dois produtos.

- A [bancada de conciliação](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/08.03) aceita uma cópia CSV de até 128 KiB em UTF-8. Escolha a etapa Bancada. A verificação usa Python no navegador. O conteúdo enviado à bancada não entra no armazenamento de rascunhos e se perde ao recarregar a página. A referência permanece intacta.
- O [threshold](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/08.04) compara o número de linhas não críticas afetadas com o total recebido antes de isolar. O simulador de [Data Quality Tax](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/08.05) usa custos mensais hipotéticos, perdas por defeito e revisões de falsos positivos. O painel de [SLO](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/08.06) usa as janelas previstas no denominador, inclusive quando a entrega ainda não ocorreu.
- No [projeto P08](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P08), o aluno verifica seis cópias com DuckDB, dez cenários com Python e toma oito decisões. A publicação simulada de v2 exige as duas verificações e todas as decisões. Alterar o código invalida a liberação. A justificativa e o comunicado pedem revisão humana. A entrega inclui os rascunhos aprovados e as hipóteses de custo. O [kit de referência](trust/P08.zip) inclui a solução e o [guia de reprodução](trust/README.md).

Para regenerar a suíte do navegador e o kit, execute `python3 tools/dados_qualidade.py --write` na raiz com Node instalado. Sem `--write`, o comando compara os arquivos publicados com as fontes. Para conferir o fluxo de entrega, upload e os dois idiomas, execute `make course-check`.

## Segurança, privacidade e governança

A [área 09](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.01) retoma os pedidos da Farol após o [P01](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P01). As seis aulas e o projeto têm quatro etapas cada. Os exercícios com código são opcionais. Há exemplos executáveis em Python e DuckDB. As identidades, permissões, sessões e referências de segredos são simuladas. Use apenas dados fictícios e mantenha as notas internas fora do arquivo do parceiro.

- [Finalidade e classificação](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.01) separa os campos necessários para calcular entregas no prazo dos campos que o destinatário pode ver. A [matriz de acesso](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.02) testa o papel de cada identidade, o recorte por loja e a validade do acesso.
- Em [Segredos e ambientes](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.03), simule uma troca de credencial com falha e revise o que fica no log. Em [Catálogo e lineage](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.04), acompanhe os efeitos de renomear uma coluna.
- Em [Privacidade e retenção](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.05), restaure um backup após o descarte e confira o que ainda está acessível. Na [auditoria](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/09.06), investigue por que uma leitura foi concluída depois do vencimento.
- Para concluir o [P09](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P09), teste dois históricos de envio, confira três tentativas de leitura e registre a decisão de descarte. O último cenário aprovado determina o CSV externo. O JSON interno inclui a justificativa para revisão humana. Não há envio automático. O threshold de cinco pedidos e os prazos são regras deste cenário.

O [kit interno](security/P09.zip) contém os dados, quatro consultas, dois exemplos de saída e um verificador em Python. Veja o [guia de reprodução](security/README.md). Para reconstruir o ZIP, use `python3 tools/dados_seguranca.py --write` com Node instalado. Sem `--write`, o comando verifica a sincronização. Para testar a interação, os downloads e a renderização em português e inglês, use `make course-check`.

## Nuvem, desempenho e FinOps

A [área 10](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.01) retoma [processamento](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P06) e [acesso mínimo](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P09). As seis aulas e o projeto usam dados sintéticos. A rede, as faturas e o cache no navegador são simulações. Os exercícios de Python e SQL são opcionais e executáveis.

- Na [rede privada](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.01), verifique resolução de nome, rota e autorização. Em [consumo](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.02), use [runs.csv](caso/runs.csv) para comparar gasto e linhas entregues. O [benchmark](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.03) usa outra amostra para demonstrar diferenças de conteúdo com totais idênticos.
- Compare [layouts e cache](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.04) e reproduza as leituras com [files_lab.py](infra/files_lab.py) no computador. O experimento local mede bytes de aplicação e preserva o cache do sistema operacional. Na [linha do tempo](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.05), separe espera, inicialização e execução. No [rateio](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/10.06), concilie uma fatura independente do benchmark.
- No [P10](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P10), escolha uma configuração para cada equipe com e sem inicialização. Os downloads incluem doze registros no CSV e quatro decisões no JSON. A justificativa pede revisão humana. O [kit](infra/P10.zip) inclui um [guia de reprodução](infra/README.md), os CSVs, três consultas e dois scripts Python.

Execute `python3 tools/dados_infra.py --write` na raiz para sincronizar os dados e o kit com Node instalado. Sem `--write`, o comando compara as fontes e testa a conferência dos arquivos do projeto. Para validar os laboratórios no navegador, use `make course-check`.

## Arquitetura de dados e system design

A [área 11](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.01) retoma [orquestração](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P07), [qualidade](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P08) e [custos](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P10). Os casos são fictícios e os códigos em Python e SQL são opcionais.

- Em [Requisitos](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.01), transforme uma solicitação de atualização em um prazo. O [simulador de filas](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.02) separa espera de um evento e tempo para drenar a fila. Em [Armazenamento](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.03), leia durante uma publicação parcial e compare com um snapshot.
- Pratique [contratos](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.04) com uma migração para centavos, [consistência](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.05) com uma resposta de cobrança perdida e [recuperação](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/11.06) com dois limites de tempo e um registro de decisão.
- No [P11](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P11), configure dois desenhos, escolha um que atenda à meta com o link ativo e simule a interrupção. Alterar a capacidade ou a frequência invalida o ensaio anterior. A entrega inclui diagramas em SVG, curvas de fila em CSV e decisões em JSON. O registro de justificativa pede revisão humana. Os eventos de replay são independentes do extrato financeiro e do modelo de volume.
- O [kit de estudo](arch/P11.zip) traz [instruções](arch/README.md), um [ensaio SQLite](arch/recovery_lab.py), quatro consultas (incluindo os contratos BRL e USD), três entradas e um verificador. Execute `python3 tools/dados_arquitetura.py --write` na raiz para gerar o kit com Node instalado. Sem `--write`, o comando confere o ZIP, cruza 54 cenários de capacidade com uma segunda implementação e testa cinco interrupções de transação. Execute `make course-check` para testar o portal.

## Produto, comunicação e projeto final

A [área 12](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.01) acompanha um plantão da Rede Farol. Operações precisa acompanhar os pedidos e o Financeiro precisa conferir o caixa. Um mesmo painel atende aos dois times, mas cada um tem seu próprio prazo e sua própria decisão.

- Comece pelas [entrevistas](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.01). Leve os compromissos para o [plano de testes](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.02). Na [entrega de ponta a ponta](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.03), use SQL para explicar por que sete vendas somam R$ 650 e o caixa registra R$ 630.
- Faça uma [revisão independente](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.04) com um arquivo ausente. Em [Comunicação de incidente](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.05), descubra como duas cobranças erradas passam pela conferência do total. Prepare a [defesa](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/12.06) e estime o que muda se o pico dobrar.
- No [P12](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P12), investigue o reenvio, recupere uma publicação interrompida e confira o histórico depois de perder a resposta. Repita a decisão com o prazo antecipado e sem confirmação do fornecedor. Os dados são fictícios. Os avisos ficam no navegador e a aprovação do fechamento cabe ao Financeiro.
- Extraia o [kit de referência](product/P12.zip) e siga o [roteiro](product/README.md) para reproduzir o caso com Python 3.10 ou posterior. O ZIP gerado pelo aluno acrescenta `P12.json` e `P12.txt` aos 13 arquivos do kit. O verificador confere os números e a sequência de eventos. As justificativas e a autoavaliação precisam de revisão humana.
- Para atualizar o kit, execute `python3 tools/dados_produto.py --write` na raiz. Sem `--write`, o script verifica os arquivos e testa a detecção de uma entrega inválida. Rode `make course-check` para testar o portal.

## Grade detalhada

A [grade curricular](https://opendata.intentus.dev/#/pt/courses/data-engineering/2026.12) apresenta 74 aulas interativas, 148 exercícios e 12 projetos. Consulte também as edições em [português](grade-curricular.md) e [inglês](curriculum.md). O material de referência é independente dos notebooks. A sequência pedagógica e os exercícios são novos. Os 61 módulos dos cursos existentes permanecem no índice da Biblioteca.

O conteúdo de cada aula fica na [pasta da edição](../courses/data-engineering/2026.12). Os documentos da grade são gerados a partir dos [dados curriculares](grade/). Primeiro ajuste os dois idiomas, depois execute `node tools/grade.cjs --write` na raiz para gerar os documentos. Para validar, use `node tools/grade.cjs`, `node tools/conferir_mapa.cjs` e `python3 tools/conferir_caso.py`. O primeiro comando confere a ordem e as dependências, o segundo verifica o catálogo e o terceiro recalcula resultados da Rede Farol.

## O que já existe e o que o mapa propõe

A formação completa tem quatro etapas e doze áreas. O [mapa interativo](https://opendata.intentus.dev/#/pt/courses/data-engineering/2026.12) lista temas previstos, pré-requisitos recomendados, uma tarefa que demonstra a competência e os materiais já disponíveis. Um exemplo de Python cobre apenas parte de programação. O sistema não pode marcar a área inteira como concluída por causa desse exemplo.

Além das aulas, o portal tem seis percursos curtos, dez explicações, nove atividades com resposta comentada e quatro páginas de tecnologias. São amostras para validar a navegação e o tom. As fichas dos cursos apontam para notebooks externos. Os 61 módulos formam um índice de consulta, sem equivalência automática com os tópicos do currículo.

### Etapa 1 · Ler e transformar dados

**Dados e raciocínio quantitativo.** Começar com uma lista de pedidos. Descobrir o que identifica cada linha. Diferenciar ausência, zero e valor desconhecido. Aprender a ler frequências, distribuições e amostras. O primeiro produto é uma métrica com denominador justificável.

**Programação e ferramentas.** Partir de um arquivo pequeno, construir uma transformação, testá-la, versioná-la e entregá-la para outra pessoa executar. Python é uma aplicação inicial. Lógica, complexidade, estruturas de dados, terminal, Git e testes continuam úteis em outras linguagens.

**SQL, bancos e armazenamento.** Relacionar dados, prever a cardinalidade de um JOIN e trabalhar com transações. Comparar plano, índice, banco relacional, armazenamento de objetos e formatos conforme o padrão de leitura. SQL básico deve vir antes de qualquer material avançado.

### Etapa 2 · Construir produtos de dados

**Modelagem e métricas.** Descobrir o que a área usuária quer medir. Construir fatos, dimensões, calendários e regras de agregação. A evidência de aprendizagem é explicar a diferença entre vendas e caixa com eventos e datas.

**Ingestão e integração.** Tratar arquivos, APIs, bancos e eventos como fontes com contratos distintos. Definir identidade, paginação, tratamento de exclusões, mudanças de schema, CDC e replay. Demonstrar o que acontece ao repetir uma entrega.

**Processamento e sistemas distribuídos.** Relacionar memória, CPU, disco e rede com o trabalho observado. Investigar partições, shuffle e skew. Comparar batch e streaming sob o mesmo prazo. Tratar chegada tardia e estado em janelas.

### Etapa 3 · Operar com confiança

**Orquestração e entrega de software.** Transformar uma execução manual numa rotina reproduzível. Introduzir dependências, parâmetros, retries, testes de integração, CI/CD, infraestrutura, backfill e rollback. O aluno precisa saber onde retomar após uma falha.

**Qualidade e observabilidade.** Definir critérios de publicação, reconciliar fontes, calibrar thresholds e planejar a resposta a alertas. Medir tanto o custo de um defeito que escapou quanto o de bloquear dados corretos.

**Segurança, privacidade e governança.** Praticar classificação, acesso mínimo, gestão de segredos, lineage, catálogo, retenção e auditoria. Os cuidados começam no primeiro arquivo de exemplo. Esta área aprofunda como operar e demonstrar os controles.

### Etapa 4 · Projetar e justificar soluções

**Nuvem, desempenho e FinOps.** Medir custo por execução e por consumidor. Comparar recursos, redes, cache e armazenamento com a mesma carga. Registrar onde a conclusão deixa de valer.

**Arquitetura e system design.** Comparar warehouse, lake, lakehouse e outras alternativas com requisitos explícitos de latência, custo, disponibilidade e recuperação. A decisão deve dizer quando valeria rever a escolha.

**Produto, comunicação e projeto final.** Negociar critérios de aceite, explicar impacto a públicos distintos e entregar documentação operacional. Outra pessoa precisa conseguir reproduzir, questionar e recuperar a solução.

A ordem é uma recomendação. Por exemplo, programação e bancos podem ser estudados em paralelo depois que o aluno entende o que uma linha representa. A equipe não precisa concluir o bloco de nuvem para discutir uma decisão simples sobre latência.

## Onde publicar um conteúdo novo

Cada material tem um endereço principal. Trilhas e índices apontam para ele. A escolha depende do que a pessoa faz ao abrir a página.

- **Aprender um mecanismo** → Biblioteca / Conceitos. Inclui fundamentos, glossário, padrões, comparações e explicações de falhas. O glossário é um índice de termos para essas páginas.
- **Estudar uma sequência com começo e fim** → Biblioteca / Cursos. Um curso contém módulos e aulas. Pode usar vários formatos e ambientes. Não precisa ter um notebook.
- **Decidir, testar ou construir** → Laboratório. Usar experimento para variar uma condição, incidente para diagnosticar, simulado para verificar várias competências e projeto para integrar decisões. Se a pessoa precisa produzir algo, oferecer critérios de aceite.
- **Executar em uma tecnologia** → Tecnologias / ferramenta / tarefa. Se o material exigir uma versão ou uma permissão, registrar no guia. O conceito independente fica na Biblioteca.
- **Organizar a sequência para um objetivo** → Trilhas. Reutilizar conceitos, atividades, módulos e guias. Indicar pré-requisitos, primeira etapa, próximo passo e evidência final. A trilha não precisa repetir a teoria.
- **Orientar sobre a comunidade ou manutenção** → Rodapé. Guias de contribuição, licenças, política editorial, acessibilidade e registro de correções.

### Teste de classificação com um assunto inédito

Se amanhã alguém trouxer conteúdo de Kafka, comece pelo que o aluno quer entender. A diferença entre tempo do evento e tempo de processamento fica no conceito de janelas. A chegada fora de ordem vira um experimento. A configuração específica do consumidor fica no guia de Kafka. A trilha de eventos aponta para os três. Um curso de streaming só se justifica quando houver uma sequência com objetivo próprio e entrega final.

Um material pode atender mais de uma área. O custo de falsos positivos pertence a qualidade e também pode aparecer em FinOps. O texto tem uma fonte editorial e dois caminhos de descoberta.

## Como navegar quando o acervo crescer

- **No início**, manter um caso em destaque, um convite para iniciantes, o mapa e um atalho por problema. Alternar o destaque entre áreas, inclusive longe de SQL. Não presumir que a simulação principal seja a primeira aula obrigatória.
- **Na trilha**, mostrar as etapas e uma orientação para quem ainda não domina os pré-requisitos. Permitir abrir uma aula isolada e voltar ao percurso. Os links atuais registram a trilha na URL.
- **Na busca**, ordenar primeiro títulos e termos exatos, depois sinônimos e descrições. Distinguir conceito, prática, curso, módulo e tópico previsto. Uma busca como “a receita duplicou” precisa alcançar JOIN, cardinalidade e granularidade. Hoje há correspondência textual e aliases, sem interpretação semântica.
- **Nos índices**, filtrar por área, nível, formato, ambiente e idioma quando houver opções suficientes. Mostrar títulos reais e contagem de resultados. Uma opção sem conteúdo entra no mapa editorial, nunca numa lista de atividades executáveis.
- **Em Tecnologias**, distinguir linguagem, banco, mecanismo de processamento, ferramenta de orquestração e plataforma. Não multiplicar tópicos por fornecedor. Criar uma comparação apenas se houver entradas e critérios equivalentes.
- **Em Meu aprendizado**, o visitante encontra a grade e o aviso de que seu progresso não fica salvo. Na prévia de contas, a leitura inicia o acompanhamento e as atividades registram a prática. As verificações indicam o que o aluno já conseguiu resolver. A capacidade de aplicar a ideia a outro problema precisa de uma avaliação separada.

## Contrato editorial e organização técnica

Separar ID estável, versão, tipo, área principal, áreas relacionadas, resultado esperado, pré-requisitos, estimativa testada, formato, ambiente, idiomas, autores, fontes, revisão técnica e estado editorial. IDs relacionam os itens. Títulos e slugs são próprios de cada idioma. Uma trilha registra uma sequência de IDs, sem duplicar as páginas.

A [navegação das 12 áreas](../framework/app.mjs) segue a ordem da [grade](../tools/courses/syllabus.mjs). O último passo do projeto leva à área seguinte. P12 volta à grade. Essa ordem serve para quem prefere percorrer tudo. Os pré-requisitos continuam definindo os caminhos mais curtos, como o plano para chegar ao P03 sem precisar concluir Python.

A grade oferece o percurso completo. A biblioteca serve para consultar um assunto. O [mapa de vínculos](grade/study.js) liga cada módulo de notebook a uma aula ou projeto. O caminho de volta usa o mesmo mapa e preserva o número original do módulo. Por exemplo, abra a [aula 02.01](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/02.01), procure os notebooks abaixo dos botões de navegação e siga o link para o [módulo 00 de ingestão](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/05.01). O índice destaca o módulo e oferece um link para rever a aula.

**Links diretos e descoberta.** O [teste do pacote público](../tools/sql-web/course-public.mjs) percorre os 211 destinos dos cinco cursos em cada idioma. Os links usam fragmentos do mesmo endereço HTTP. O navegador ajusta título e descrição ao abrir a aula. Sem JavaScript, o HTML inicial tem um único título e uma prévia geral. A candidata continua fora dos índices de busca. Ainda falta medir como as pessoas reencontram e compartilham o material. Se a descoberta externa por aula se tornar prioridade, testar páginas estáticas bilíngues em uma área e preservar os links atuais.

**Texto e marcação.** Na busca, no índice de módulos, nos links de retorno e no plano semanal, insira títulos e respostas com `textContent` ou nós do DOM. O SVG fixo da seta e os modelos de página são mantidos no código. Os modelos de navegação escapam os rótulos. Ao incluir uma nova fonte de dados, teste caracteres de marcação como texto nos dois idiomas.

- [Mapa curricular](mapa.js) contém os 12 domínios e suas dependências. Uma relação de pré-requisito não deve criar ciclos.
- [Percursos e exemplos](curriculo.js) reúne as sequências bilíngues, parte dos conceitos, exercícios e guias. O [protótipo](https://opendata.intentus.dev/#/pt/home) conserva o exemplo visual e os primeiros casos.
- [Índice dos módulos](modulos.md) documenta os notebooks e revisões usadas. O índice em JavaScript é gerado pelo mesmo [script](../tools/indexar_modulos.py). Verificar o mapeamento quando a sequência ou o significado de um módulo mudar.
- Na futura implementação, extrair os conteúdos restantes do HTML, validar o esquema de cada tipo no build e gerar as páginas a partir do catálogo. Manter os dois idiomas ligados pelos IDs. O fluxo deve rejeitar IDs repetidos, referências inexistentes, dependências circulares e exercícios sem explicação para cada opção.

## Prioridade para a próxima rodada

1. **Testar a passagem entre áreas.** Observe se um aluno consegue recuperar uma decisão de um projeto anterior e explicar como ela afeta a entrega do P12.
2. **Testar a passagem de plantão.** Peça a outra pessoa que reproduza o caso apenas com o ZIP do aluno. Registre em qual etapa ela precisou de ajuda.
3. **Diversificar implementações.** Usar uma mesma entrada para comparar duas ferramentas. Documentar o resultado equivalente e as diferenças de operação. Só então ampliar o catálogo de plataformas.

Antes de avançar, pedir a um iniciante que encontre a primeira atividade, a um profissional que investigue “receita duplicada” e a alguém que use outra stack que encontre uma prática sem Databricks. Observar o primeiro clique, onde houve dúvida e se conseguem justificar uma decisão nova. São testes propostos. A validação em navegador não substitui essas sessões.

### Praticar com pouco espaço ou memória

No [Laboratório](https://opendata.intentus.dev/#/pt/lab) e nos projetos P05 a P12, use **Uma bicicleta, duas cobranças?**. Dá para alternar entre os percursos durante a atividade sem perder a pergunta atual.

- **No navegador** · A simulação lê quatro CSVs pequenos. Compare a viagem repetida, os dois extratos, o ciclo sem dados e uma correção atrasada. Você pode refazer a atividade e voltar uma etapa. O exercício não precisa carregar os motores de SQL ou de Python.
- **Investigar uma execução gravada** · Abra o [projeto 07](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P07/labs) para examinar a queda do líder da Giro ou a retomada do Porto. Os botões abrem os registros correspondentes.
- **Com Python** · O [kit leve](field/light/PT.md) inclui as entradas e o código para refazer a comparação. A escrita, o rollback e a consulta usam SQLite em memória. As filas e o agendamento são simulados.
- **Com servidores** · Veja os [requisitos](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P07/servers) antes do download. O tamanho do ZIP representa o material de aula. A preparação dos serviços baixa os componentes à parte.

A simulação é um treino. Para demonstrar execução local, guarde os comandos e a saída. Para demonstrar operação de um cluster, gere seu próprio relatório com o roteiro completo da etapa escolhida.

### Plantão na Giro · laboratório distribuído opcional

O mesmo conjunto de seis mensagens acompanha quatro projetos. Em [P07](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P07), compare o retry do Dagster com a nova entrega do JetStream. Em [P09](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P09), explique as sete recusas de acesso. Em [P11](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P11), compare a troca de líder com a perda de maioria. Em [P12](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P12), justifique a decisão de manter o valor anterior quando o extrato fecha só na soma.

O [roteiro local](field/PT.md#plantão-na-giro--quando-um-servidor-cai) é opcional. Quem não pode executar o cluster usa a mesma interface com um [relatório de exemplo](field/cluster/example.json). A leitura do arquivo de até 64 KiB ocorre no navegador, sem envio ou registro no histórico da conta. O leitor confere o formato e as invariantes desta edição. Ele não autentica a origem do arquivo nem comprova a autoria de uma entrega.

### Giro · do Kafka à publicação

A questão em [P07](https://opendata.intentus.dev/#/pt/data-engineering/2026.12/P07) é se o Financeiro pode trocar o lote mesmo depois de uma falha. Em P05, comece pelas réplicas e pelos offsets. Em P06, acompanhe duas partições até o Parquet. P07 abre na segunda tentativa de gravação, P10 na verificação do arquivo no Kubernetes. P11 e P12 pedem uma decisão por viagem e uma passagem de turno. A mesma atividade permite comparar o que se aprende com o [primeiro cluster](field/PT.md) e com o [kit Porto](field/porto/PT.md).

A terceira investigação acompanha uma tarefa Spark perdida e dois processos que disputam a publicação. O aluno conta os eventos relidos e explica a resposta HTTP 412 antes de propor uma nova tentativa.

Em P07, **Três ciclos** mostra o que acontece entre duas chegadas de dados. Os alunos conferem offsets e valores de cada ciclo. Em P09, **Acesso ao extrato** apresenta quatro requisições à API do K3s. O aluno explica a diferença entre 401 e 403 antes de sugerir uma mudança de permissão.

Em **Retomar após a falha**, a primeira decisão é como investigar a diferença entre as posições do Kafka e do S3. A segunda exige comparar as viagens mesmo quando o total bate. A prévia corrigida ainda precisa ser conciliada com o extrato.

O portal lê seis relatórios gravados ou o JSON escolhido pelo aluno. A validação confere a coerência do exercício, sem certificar autoria ou execução. O navegador não controla serviços locais. Os binários são baixados à parte, apenas na preparação solicitada pelo aluno. Na raiz do repositório, use `make porto-setup` uma vez e `make porto-check` para os seis cenários. O CI comum valida os exemplos, o ZIP e a interface sem subir infraestrutura.
