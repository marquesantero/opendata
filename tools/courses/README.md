# Criar uma prática interativa

Use Node 22 e Python 3 na raiz do repositório. O compilador usa apenas a biblioteca padrão. Os ambientes Python e SQL já estão no projeto. Consulte o [plano de migração](../../MOTOR.md) e a [primeira prática](../../courses/data-engineering/2026.12/01.01/pt.md).

- `make course-preview` compila em uma pasta temporária e abre um servidor restrito a [este computador](http://127.0.0.1:19487/). Abra o endereço, edite os arquivos e reinicie o comando para recompilar. Ctrl+C encerra a prévia.
- `node tools/courses/check.mjs` testa o compilador sem navegador. `make course-check` inclui Chromium, Playwright e axe. Para um ambiente novo, use a preparação de navegador descrita em [Operação](../../OPERACAO.md).
- A prévia local disponibiliza apenas o motor atual. Os testes percorrem o conteúdo compilado e usam os dados dos exercícios para conferir as respostas. O [piloto de contas](../architecture/sql-connect/README.md) carrega o mesmo motor em uma pasta temporária. O site público recebe os módulos do motor e o conteúdo compilado, sem a galeria de autoria ou os perfis de teste. Não inclua credenciais, dados de alunos ou provas sigilosas. A política de licença é a do [repositório](../../LICENSE).

## Incluir um curso no catálogo

Siga o [exemplo de Lógica](../../courses/logic/2026.12/course.json). Cada curso aparece uma vez na página Cursos, com a edição mais recente disponível. O aluno encontra as outras edições na página do curso.

O campo opcional `listing` ajuda o aluno a encontrar o curso.

- Use `order` para indicar a ordem sugerida de estudo. Números inteiros positivos menores vêm primeiro. Deixe intervalos para futuros cursos.
- Em `level`, indique o que o aluno já precisa saber. Em `topics`, inclua os assuntos que ele vai praticar. Consulte os [identificadores e rótulos](listings.mjs) e, se faltar um assunto, inclua o nome nos dois idiomas.
- Escreva `situation` em primeira pessoa, em `pt` e `en`. Pense no que um aluno diria ao pedir uma indicação. Confira se a descrição e os pré-requisitos respondem a essa dúvida. Use `keywords` para termos de busca que faltam no título e na descrição, também nos dois idiomas.

Sem `listing`, o curso continua disponível pelo nome, descrição e duração. Para estimativas com intervalo, vale o tempo mínimo. O compilador gera `browse.json` por idioma. A página lê esses dados ao abrir o catálogo e exibe até seis cursos por vez. Para testar, procure um assunto, combine filtros e compare dois cursos antes de abrir uma aula.

## Conferir Lógica

Abra a [travessia em português](http://127.0.0.1:19487/#/pt/logic/2026.12/01.01/step-2), o [projeto em inglês](http://127.0.0.1:19487/#/en/logic/2026.12/P02/step-2) ou a [grade](http://127.0.0.1:19487/#/pt/courses/logic/2026.12). Veja [o primeiro exemplo guiado](../../courses/logic/2026.12/01.01/blocks.json) e [um exercício com correção](../../courses/logic/2026.12/03.03/blocks.json).

- O bloco `logic` usa `trace` para acompanhar a execução e `edit` para testar uma lista de até seis regras. Cada regra contém condição e ação. A primeira condição verdadeira decide. Sem correspondência, o grupo espera.
- Em `sample` e `cases`, use `capacity` de 1 a 8 e `groups` com até oito pares de tamanho (1 a 9) e bilhete (booleano). A fila vazia é válida. Em edição, forneça ao menos dois casos além da amostra. Inclua um cenário que exponha o erro inicial.
- As políticas são `space` (capacidade, todos com bilhete), `tickets` (exigir bilhete e espaço) e `queue` (encerrar no primeiro grupo com bilhete que não couber). Consulte as [condições e ações](../../framework/components/logic-model.mjs). A interface só oferece as condições aplicáveis à política.
- Rode `node tools/courses/check-logic.mjs` para conferir saldos, soluções alternativas e dados inválidos. O teste [course-logic](../sql-web/course-logic.mjs) usa a prévia temporária de `make course-check`. Para uma nova política, inclua uma segunda solução correta, um caso de fronteira e uma divergência observável.

### Editor visual de algoritmos

Abra a [aula de contagem](http://127.0.0.1:19487/#/pt/logic/2026.12/05.03/step-2), o [projeto vazio em inglês](http://127.0.0.1:19487/#/en/logic/2026.12/P05/step-2) ou a [galeria](http://127.0.0.1:19487/#/pt/@blocks/algorithm). O bloco `algorithm` recebe `title`, `hint` e `feedback` bilíngues, além dos campos abaixo.

- `task` pode ser `inspect` (primeira porta livre vale 1, ocupada vale 0), `first` (primeira vaga), `count` (total livre) ou `group` (primeiro trecho contíguo). As buscas devolvem a posição inicial a partir de 1 ou zero quando não há solução.
- `row` representa de uma a oito portas. Cada ponto indica uma porta livre e cada # indica uma ocupada. `need` é o pedido de um a quatro armários para `group`. Nas demais tarefas use 1.
- `program` é uma lista. Use uma lista vazia para começar em branco. Veja a [busca com falha de avanço](../../courses/logic/2026.12/05.02/blocks.json) e o [exemplo com duas condições](../../courses/logic/2026.12/05.04/blocks.json). O editor recebe até 24 instruções e três níveis de estruturas aninhadas.
- Uma atribuição tem o formato `["set","pos","one"]`. A variável é `pos` ou `run`. Uma resposta usa `["return","pos"]`. As duas operações aceitam as expressões `zero`, `one`, `pos`, `next`, `run`, `more` e `start`. Use `next` para posição mais um, `more` para contagem mais um e `start` para posição menos contagem mais um.
- A decisão `["if","free",[],[]]` recebe os caminhos sim e não. A repetição `["while","inside",[]]` testa antes de cada passagem. As condições são `inside`, `free`, `taken` e `enough`. As duas condições sobre a porta exigem posição válida. A última compara contagem e pedido.
- Rode `node tools/courses/check-algorithm.mjs` e `make course-check`. Toda solução de referência deve resolver o domínio completo. Verifique ao menos uma solução com os caminhos invertidos e um exemplo que falhe apenas fora da entrada inicial.

### Coleções e conferência

Use a [estante](http://127.0.0.1:19487/#/pt/@blocks/collection) para acompanhar leituras e o [balcão](http://127.0.0.1:19487/#/en/@blocks/desk) para revisar entregas. Ambos usam `title`, `hint` e `feedback` em português e inglês. Os códigos são inteiros de 10 a 99. Cada chegada é identificada pela posição inicial, a partir de 1.

- **collection** · Em `codes`, inclua até oito registros, admitindo a lista vazia. Para `mode` igual a `find`, informe um pedido em `queries`. Para `compare`, use de um a cinco pedidos. Para `tally` ou `order`, use `queries` vazio. Confira a [comparação de estratégias](../../courses/logic/2026.12/06.03/blocks.json). A previsão sempre usa os dados do autor. As variações do aluno só alteram a simulação.
- **desk** · A lista `roster` contém códigos únicos. Os campos `arrivals` e `other` contêm as mesmas ocorrências em duas ordens distintas. Use listas não vazias de até oito códigos. Em `audit`, inclua um código ausente, um registro de fora e repetições com primeiro alerta diferente nas duas ordens. Em `transfer`, inclua pelo menos três pessoas autorizadas que tenham enviado pedidos e faça o resultado das duas vagas mudar. Consulte o [projeto](../../courses/logic/2026.12/P06/blocks.json).
- **Verificação** · Rode `node tools/courses/check-collections.mjs` para testar o modelo. Em `make course-check`, o [teste do navegador](../sql-web/course-collections.mjs) compara leituras, fichas, previsões, downloads e separação entre perfis. Ao mudar um exemplo, reveja também a pergunta, a resposta comentada, as duas traduções e as referências nos testes.

## Conferir Python — Fundamentos da linguagem

Comece pelo [diagnóstico](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/01.01), reproduza o [laço sem avanço](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/03.03/step-2) e siga para o [projeto vazio](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P03/step-2). O [manifesto](../../courses/python-foundations/2026.12/course.json) declara capítulos opcionais em `chapters`. Cada capítulo começa em `start` e vai até a unidade anterior ao próximo capítulo.

O [exemplo da bilheteria](../../courses/python-foundations/2026.12/02.04/blocks.json) usa um bloco Python com `scenarios`. Declare os nomes de entrada em `inputs` nas duas línguas, na mesma ordem. Cada caso define valores, saída, título e pista. O editor recebe apenas o programa do aluno. O download inclui a entrada selecionada. O campo opcional `from` inicia um editor vazio com uma cópia do rascunho de uma atividade anterior da mesma unidade e idioma. Um rascunho próprio tem prioridade.

O interpretador roda em um worker local. A reprodução registra o início da execução, até 60 eventos e no máximo dez nomes por escopo. O painel identifica listas, dicionários e conjuntos por número dentro de cada execução. O mesmo número indica o mesmo objeto. Um número novo pode aparecer mesmo quando o conteúdo parece igual. Tipos e valores são prévias. O painel limita o histórico total a 90.000 bytes e avisa quando exibe apenas o começo.

Use os controles de linha para localizar a próxima ocorrência gravada, com retorno à primeira quando necessário. O painel também mostra o escopo de quem chamou uma função, os argumentos locais, o retorno e as exceções. Uma exceção capturada pode aparecer na reprodução de um programa correto. Os limites são 1.500 eventos de linha e 2.048 caracteres de saída por caso, além do tempo máximo do worker.

**Como conferir as funções**

- O campo opcional `probe` deve corresponder ao identificador da atividade e a uma entrada em [probes.mjs](../../framework/components/probes.mjs). As chamadas são parte do motor. O aluno pode lê-las no painel e o download inclui as chamadas e a entrada selecionada. Os testes comparam a saída dessas chamadas e não exigem uma implementação específica.
- Use `preserve: true` quando os dados recebidos devem continuar iguais no fim. A comparação cobre o estado final dos dados de entrada, inclusive listas internas. Para verificar identidade ou efeitos entre chamadas, use uma chamada que observe essas propriedades, como no [registro de turnos](../../courses/python-foundations/2026.12/05.03/blocks.json).
- Em [P05](../../courses/python-foundations/2026.12/P05/blocks.json), `reserve` testa três políticas e repete a primeira. A etapa `limited` copia o rascunho inicial e testa uma quarta política com uma fila e um grupo isolado. Os casos usam apenas valores fictícios. O painel mostra entradas e erros a quem está praticando. Não use dados pessoais.
- Execute `node tools/courses/check-foundations.mjs` e `node tools/sql-web/course-foundations.mjs http://127.0.0.1:19487/` com a prévia aberta. O primeiro teste recalcula as saídas. O segundo executa os programas no Chromium. As [soluções de referência](foundation-solutions.json) ficam fora do pacote do aluno.

**Arquivos, fluxo de leitura e terminal**

- As atividades de F07 recebem texto sintético. As [chamadas do painel](../../framework/components/probes.mjs) gravam os bytes em uma pasta temporária do Python e conferem a saída da função. O [visor](../../framework/components/stream-view.mjs) apresenta a mesma entrada como texto, quebras ou bytes. Não use arquivos pessoais.
- No [projeto P08](../../courses/python-foundations/2026.12/P08/pt.md), a origem conta os registros entregues e sinaliza ReadAhead quando há outro pedido depois de atingir a meta. O caso com limite zero deve encerrar antes do primeiro pedido. A régua reconstitui o consumo da origem. A lista sintética do painel serve para visualização. Para comparar a memória usada na leitura de arquivos maiores, use memory.py no kit.
- O [gerador](terminal.py) reúne as instruções em [português](terminal-pt.md) e [inglês](terminal-en.md), o projeto, a licença e uma dependência própria em formato wheel. O build usa a biblioteca padrão. O instalador do exercício só consulta a pasta wheels. Execute `python3 -B tools/courses/check-terminal.py` para testar os comandos do guia do sistema atual em duas pastas temporárias por idioma. Isso requer Python 3.10 ou superior com venv e pip.
- Para testar apenas as aulas desta etapa, use `node tools/sql-web/course-foundations.mjs http://127.0.0.1:19487/ F07`. Os argumentos F01, F04, F07 e F10 selecionam grupos de três capítulos. Sem argumento extra o teste percorre o curso inteiro.

**Modelagem, testes e projeto final**

O [livro de empréstimos](../../framework/components/loan-desk.mjs) simula a regra do balcão. Para conferir a sequência, selecione a quarta ficha e troque o limite de 1 para 2. Compare com as chamadas de P12 e verifique os dois ZIPs. A atividade 12.04 testa uma situação nova e encaminha o aluno para revisão quando a saída diverge.

- `python3 -B tools/courses/check-loans.py` monta uma entrega com a solução de referência em pasta temporária, roda os testes, muda só a política, confere o relatório e introduz um defeito para verificar se o teste o detecta.
- Para conferir também os downloads, crie uma pasta temporária vazia. Informe o caminho absoluto em `OD_TEST_KITS` ao executar `node tools/sql-web/course-foundations.mjs http://127.0.0.1:19487/ F10`. Passe o mesmo diretório como último argumento de `python3 -B tools/courses/check-loans.py`. O teste compara os arquivos com os modelos locais e só executa o código de referência do repositório.
- Confira os guias em [português](loans-pt.md) e [inglês](loans-en.md) e o [roteiro de entrega independente](../../PILOTO.md#python--fundamentos-da-linguagem--f10-a-f12).

## Conferir Primeiros passos com Python

A [edição em português](http://127.0.0.1:19487/#/pt/courses/python-for-data/2026.12) e a [edição em inglês](http://127.0.0.1:19487/#/en/courses/python-for-data/2026.12) usam o mesmo [manifesto](../../courses/python-for-data/2026.12/course.json). Para criar uma aula sem adaptar uma oficina antiga, veja [o primeiro programa](../../courses/python-for-data/2026.12/01.01/pt.md) e os [blocos correspondentes](../../courses/python-for-data/2026.12/01.01/blocks.json). No [projeto de rotas](../../courses/python-for-data/2026.12/P02/blocks.json), a função recebe entradas alternativas.

Ao trocar um exemplo, confira também a [solução que o teste digita no editor](python-solutions.json). Cada chave identifica a unidade e a atividade. O primeiro texto é o trecho original e o segundo é a correção. Quando os dois são iguais, a tarefa ensina a executar e interpretar o exemplo sem alterar o código. Esses arquivos de teste ficam fora do pacote de visitante.

## Conferir a edição de Engenharia de Dados

Abra a [grade de 12 áreas](http://127.0.0.1:19487/#/pt/courses/data-engineering/2026.12). Comece pela [aula 01.02](http://127.0.0.1:19487/#/pt/data-engineering/2026.12/01.02), altere o limite de tentativas em [07.03](http://127.0.0.1:19487/#/pt/data-engineering/2026.12/07.03) ou baixe o kit da [entrega final](http://127.0.0.1:19487/#/pt/data-engineering/2026.12/P12).

Para criar uma atividade sobre proporções, consulte o bloco `ratio` em [01.04](../../courses/data-engineering/2026.12/01.04/blocks.json). O campo `initial` indica o índice da primeira opção, a partir de zero. A [aula 01.05](../../courses/data-engineering/2026.12/01.05/blocks.json) usa `waits` para ordenar, variar a última espera e destacar o P90. Em ambos os casos, confira se cada explicação acompanha os valores escolhidos.

O bloco `orders` usa os oito pedidos da Farol. Para editar o [P01](../../courses/data-engineering/2026.12/P01/blocks.json), mantenha os identificadores `sort`, `before`, `after` e `delivery`. A ficha final consulta as respostas anteriores com essas chaves. Rode `node tools/courses/check-orders.mjs` para conferir o cálculo e `make course-check` para testar também a experiência no navegador.

Em [02.02](../../courses/data-engineering/2026.12/02.02/blocks.json), o bloco `git` tem quatro fases. A primeira permite selecionar arquivos. As outras usam `frames` com uma mensagem e uma ação por estado. O último estado tem apenas a mensagem. O simulador não executa comandos na máquina de quem estuda.

Nas aulas 02.03 a 02.06 e no [P02](../../courses/data-engineering/2026.12/P02/blocks.json), use `file-program` para associar o código inicial e a dica à verificação indicada por `test`. Por exemplo, `02.05-3` inclui a experiência com preços. A solução é opcional. O [compilador](programming.mjs) resolve os dados de teste, argumentos e arquivos durante a compilação. O campo `test` só aceita identificadores conhecidos.

No P02, `validator` guarda o programa. Mantenha `"shared": "validator"` em `replay` e `handoff` para editar a mesma versão nas três etapas. Cada etapa executa sua própria verificação. Os blocos `batch-note` guardam a análise em `inspect` e a decisão em `notes`. O aluno pode preencher os dois campos em qualquer ordem. O sistema confere se há texto em ambos. A qualidade da justificativa exige leitura humana. Rode `node tools/courses/check-programming.mjs` para conferir o conteúdo e `python3 tools/courses/serve.py --check --shard 0` para executar os programas e verificar os arquivos no navegador.

Nas aulas 03.02 a 03.08, cada bloco `query` associa uma consulta inicial (`starter`) e uma dica (`hint`) a um teste. Em [03.04](../../courses/data-engineering/2026.12/03.04/blocks.json), por exemplo, `03.04-1` identifica a demonstração do JOIN. O [compilador de SQL](queries.mjs) busca os dados, os resultados esperados e as ações de cada sessão em fontes conhecidas. Se houver uma solução ou uma consulta alternativa, confira também `answer` e `moreSQL` nos dois idiomas.

No [P03](../../courses/data-engineering/2026.12/P03/blocks.json), mantenha `"shared": "sales"` no bloco `stress`. Assim, o aluno usa a mesma consulta nas etapas 1 e 3. Os blocos `query-note` registram a estratégia e a justificativa final. Quando os dois campos têm texto, o motor registra a entrega das anotações. A revisão da decisão cabe a quem lê o relato. Confira o conteúdo com `node tools/courses/check-queries.mjs`. Para testar no navegador, use `python3 tools/courses/serve.py --check --shard 4` para as aulas e o projeto e `--shard 1` para os laboratórios.

Nas aulas 04.01 a 04.06, use `model` para combinar uma consulta com a base de Modelagem. O campo `test` identifica a etapa. Em [04.04](../../courses/data-engineering/2026.12/04.04/blocks.json), o bloco `intervals` compara a vigência correta com uma sobreposição e uma lacuna. A primeira opção usa o SQL inicial do bloco. Cada uma das seguintes tem seu próprio `starter`. Os rascunhos alternativos permanecem na aba durante a prática. O [compilador](modeling.mjs) associa cada opção aos dados e à resposta correspondente.

No [P04](../../courses/data-engineering/2026.12/P04/blocks.json), mantenha os blocos `model-note` de chaves e de contrato com os mesmos identificadores da [aula 04.01](../../courses/data-engineering/2026.12/04.01/blocks.json). O projeto aproveita o que já foi preenchido no mesmo perfil e idioma. As edições feitas no P04 deixam a aula intacta. A entrega reúne as quatro consultas na ordem das etapas. O bloco `delivery` verifica os rascunhos e o preenchimento dos campos, registra a conclusão e gera o SQL, o relatório Markdown com diagrama Mermaid e os três CSVs. A qualidade das notas e a decisão sobre o fechamento ficam para revisão humana. Rode `node tools/courses/check-modeling.mjs` para comparar com a referência e `python3 tools/courses/serve.py --check --shard 2` para testar no navegador.

Nas aulas 05.01 a 05.06, o bloco `ingest` associa a atividade ao verificador pelo campo `test`. Em [05.03](../../courses/data-engineering/2026.12/05.03/blocks.json), por exemplo, `05.03-3` combina a simulação de HTTP 429 com um programa em Python. Mantenha o enunciado e a explicação nos arquivos Markdown. Edite a dica, o código inicial e a solução, quando houver, em `blocks.json` nos dois idiomas. Os arquivos, o endereço da API, os limites e os resultados de referência vêm do [compilador](ingestion.mjs).

Use `ingest-note` para registrar uma reflexão sem atribuir um acerto. Veja o exemplo do [conflito em 05.05](../../courses/data-engineering/2026.12/05.05/blocks.json). Confira os blocos com `node tools/courses/check-ingestion.mjs`. Para testar a atividade com dados públicos sem acessar a API, abra [05.03](http://127.0.0.1:19487/#/pt/data-engineering/2026.12/05.03/api), escolha a cópia local antes de buscar a primeira página e conclua a coleta antes de executar o SQL.

Nas áreas 06 a 12, abra uma unidade como [07.01](../../courses/data-engineering/2026.12/07.01). Em cada idioma, a pergunta vem antes do simulador e a explicação vem logo depois. Em `blocks.json`, cada bloco `engineering` indica um caso registrado por meio de `test`, como `07.01-1`. Preserve a ordem das etapas nos dois idiomas. O [compilador](engineering.mjs) fornece os dados, os testes de código e as condições de entrega. Confira o resultado com `node tools/courses/check-engineering.mjs` e `make course-check`.

## Testar o catálogo

Abra [Cursos](http://127.0.0.1:19487/?etapa=14#/pt/courses) ou [Courses](http://127.0.0.1:19487/?etapa=14#/en/courses). O parâmetro `etapa=14` inclui duas amostras fictícias para ensaiar o uso de cursos e edições diferentes. A [prévia padrão](http://127.0.0.1:19487/#/pt/courses) usa só o catálogo compilado. Nenhuma dessas páginas ativa contas reais.

1. Clique em **Visitante** e escolha **Lia**. Abra uma ficha, escolha a edição e responda a uma questão. Repita em outro curso.
2. Use o logotipo para ver a última prática e **Meu aprendizado** para retomar a menos recente. Troque para **Rui** e confira o histórico separado.
3. Pressione `/` para buscar. Filtre por curso e tipo. Teste SQL ou Python no **Laboratório** e confira que a atividade avulsa preservou o histórico.
4. Na **Biblioteca**, filtre por formato e confira a pasta do curso no GitHub. Veja [como publicar materiais](../../library/README.md). O plano semanal de Engenharia de Dados usa a grade completa do portal de referência.

O comando `make course-check` inclui as [medições de abertura](../../MOTOR.md#medição-da-etapa-13) com uma, duas e 16 ofertas. Consulte também o [roteiro do piloto](../../PILOTO.md#descoberta-e-retomada-em-mais-de-um-curso).

## Criar um rascunho a partir de um exemplo

**Pelo navegador.** Com a prévia aberta, escolha [Componentes](http://127.0.0.1:19487/#/pt/@blocks/chart). Busque, por exemplo, “Conciliação”. Experimente o desafio, abra **Como usar na aula** para consultar o código ou **Criar prática com este exemplo** para baixar um ZIP. A exportação contém os dois arquivos Markdown, as atividades com os blocos necessários e um trecho de manifesto em `unit.json`. As respostas digitadas no exercício não entram no arquivo. Baixe antes de mudar de exemplo ou idioma.

Escolha um código livre, extraia a pasta da unidade dentro da edição e transfira a entrada de `unit.json` para `units` no manifesto. Atualize os minutos do curso. Revise os enunciados, os casos e o critério. O ZIP contém uma cópia dos exemplos, inclusive as bases usadas pelo exercício. Para compartilhar a base canônica da edição, substitua a cópia pela referência versionada.

**Pelo terminal.** O criador local faz a inclusão na edição e soma cinco minutos provisórios ao total. Troque o código e o tipo de bloco conforme necessário. Ele só usa exemplos presentes na edição e recusa IDs já existentes, caminhos inválidos e edições publicadas.

```sh
node tools/courses/new.mjs courses/data-engineering/2026.12 13.01 compare
```

A nova unidade nasce no estado `draft`. O comando confere o curso antes de substituir o manifesto e conserva as referências às bases compartilhadas. Revise os títulos, a duração, os pré-requisitos e a atividade. O [guia de revisão](REVIEW.md) indica o que conferir.

## Uma aula em quatro passos

1. Consulte o [manifesto](../../courses/data-engineering/2026.12/course.json). Para ensaiar um curso, crie uma pasta em `courses/<id>/<AAAA.MM>/` com `course.json`. O id começa com letra minúscula e admite letras minúsculas, números e hífen. Use schema 2 e status preview. Declare título, objetivo, pré-requisitos em PT e EN e duração estimada em minutos. A lista units determina a ordem. Cada unidade tem um id como 01.01 ou P01, título e lista requires com os ids dos pré-requisitos anteriores.
2. Crie a pasta da unidade com `pt.md`, `en.md` e `blocks.json`. Mantenha os títulos de seção, os trechos de explicação e as referências às atividades na mesma ordem nos dois idiomas. Cada trecho de explicação pode ter quantidades diferentes de parágrafos em português e inglês. Consulte o [guia editorial](../../docs/guia-editorial.md#uma-aula-duas-línguas). Separe os blocos por uma linha em branco. O título da aula vem do manifesto. O formato inicial suporta parágrafos com negrito e código em linha, títulos de seção com dois sinais de cerquilha e referências a componentes. HTML é texto literal.
3. Escreva uma pergunta e dê uma pista útil para quem erra. A referência a seguir usa três sinais de dois-pontos e o id da atividade em uma linha própria.

```md
Uma loja entregou **dois pedidos**. O primeiro tinha três itens e o segundo tinha um.

:::items
```

4. Defina o bloco em `blocks.json`. Use a mesma referência na tradução. Mantenha o id estável ao revisar a redação.

```json
{
  "items": {
    "type": "number",
    "title": {"pt":"Quantos itens foram entregues?", "en":"How many items were delivered?"},
    "expected": 4,
    "hint": {"pt":"Some os itens dos dois pedidos.", "en":"Add the items from both orders."},
    "feedback": {"pt":"Foram três mais um.", "en":"Three plus one makes four."}
  }
}
```

## Escolher um componente

- [Leitura](../../framework/components/reading.mjs) · text e heading vêm do Markdown. Use note para uma observação e reveal para uma explicação que o aluno pode abrir.
- [Prática](../../framework/components/practice.mjs) · choice inclui feedback por alternativa e posição correta a partir de zero. number aceita decimal com ponto ou vírgula. order recebe passos na ordem esperada e os desloca ao abrir. O aluno pode mover os passos com botões acessíveis pelo teclado.
- [Dados](../../framework/components/data.mjs) · receipt recebe pedidos com valores inteiros na moeda da aula e itens nomeados. A exibição por item repete de propósito o preço da compra. dataset oferece busca e ordenação sobre linhas sintéticas. O filtro de visualização não altera a tabela SQL.
- [Código](../../framework/components/code.mjs) · python compara a saída sem espaços nas extremidades. sql usa o id de um dataset da aula, com nomes simples de colunas, e compara linhas e ordem. Não compara nomes de colunas ou o código-fonte. As correções são formativas. Veja [Python](../../courses/data-engineering/2026.12/02.01/blocks.json) e [SQL](../../courses/data-engineering/2026.12/03.01/blocks.json).

- [Fechamento de caixa](../../courses/data-engineering/2026.12/X01/blocks.json) · chart cruza dois valores inteiros por código, agrupa por loja e permite filtrar a tabela pelo gráfico ou pelo número do pedido. compare aponta para esse bloco por `ledger` e valida a seleção de chaves divergentes. threshold usa as mesmas linhas, permite corrigir e desfazer ajustes na simulação e bloqueia apenas quando a taxa ultrapassa a tolerância. No exemplo, dois erros em oito pedidos dão 25%. A regra bloqueia com 24% e libera com 25%.
- **Casos alternativos.** Python testa a saída do exemplo e chama a função indicada em `function` com as listas numéricas de `cases`. SQL recria a tabela para cada caso e compara as linhas em ordem. Cada entrada tem um rótulo e uma dica em PT e EN. A execução para no primeiro erro. Os testes são públicos e formativos. No editor com realce, use Ctrl+Enter ou Cmd+Enter para executar. Para sair do editor pelo teclado, pressione Escape e depois Tab. A opção de editor simples usa um campo de texto.

## Componentes de leitura e experimentação

Para experimentar, abra a [galeria local](http://127.0.0.1:19487/#/pt/@blocks/join). Escolha um componente e abra **Como usar na aula**. Copie a referência para os dois arquivos Markdown e o objeto para `blocks.json`. No ZIP, confira se os destinos dos links também existem na edição que vai receber o exemplo.

### Da pergunta ao experimento

A [aula sobre tarifas](../../courses/applied-python-data/2026.12/04.02/pt.md) mostra uma forma de combinar recursos. Primeiro, pergunte se uma viagem gratuita deve aparecer. Em seguida ofereça três viagens e cobranças. Peça ao aluno que mude uma relação antes de testar a consulta. Por fim, compare duas soluções sobre os mesmos dados. Os testes do editor e a experimentação livre têm papéis distintos. Os dez blocos abaixo não alteram as notas nem os critérios de conclusão.

Exemplo completo para inserir em `blocks.json`. Use `:::fares` em uma linha isolada de cada Markdown.

```json
{
  "fares": {
    "type": "join",
    "title": {
      "pt": "Três viagens, quantas linhas?",
      "en": "Three trips, how many rows?"
    },
    "keys": ["1", "2", "3"],
    "charges": [["1", 80], ["1", 20], ["2", 50]]
  }
}
```

Uma cobrança de 80 e outra de 20 apontam para a viagem 1. Mantendo `LEFT JOIN`, compare quatro linhas antes do agrupamento com três depois dele. A soma permanece em 150 centavos. Se alguém concluir que toda consulta com três linhas está correta, mude para `INNER JOIN` sem agrupar. A viagem 1 aparece duas vezes e a 3 desaparece. Peça que a pessoa confira as chaves.

### Para facilitar a leitura

Cada bloco recebe um `title` com `pt` e `en`. Os textos são exibidos literalmente, inclusive quando contêm sinais de HTML. Use o campo adequado para cada informação.

- [Lista](http://127.0.0.1:19487/#/pt/@blocks/list) · `list` recebe `ordered` e até 12 textos bilíngues em `items`. Use números quando a ordem importar.
- [Trecho de código](http://127.0.0.1:19487/#/pt/@blocks/snippet) · `snippet` preserva quebras de linha e recuo do campo bilíngue `code`. Escolha `python`, `sql` ou `text` em `language`. O trecho serve para leitura.
- [Comparação](http://127.0.0.1:19487/#/pt/@blocks/contrast) · `contrast` usa dois objetos em `sides`, cada um com `label` e `body` bilíngues. Use o mesmo dado para explicar duas perguntas diferentes.
- [Tabela](http://127.0.0.1:19487/#/pt/@blocks/table) · `table` recebe até oito cabeçalhos bilíngues distintos em `headers` e 60 linhas em `rows`. Aceita números finitos, códigos curtos, `null` e textos bilíngues. O título funciona como legenda e o teclado permite rolar a tabela.
- [Outra aula](http://127.0.0.1:19487/#/pt/@blocks/related) · `related` recebe o ID em `unit` e o número da etapa em `step`, a partir de 1. A compilação resolve o destino entre unidades nativas da mesma edição. Para leitura contínua, use 1. O link acompanha o idioma do leitor.

### Para investigar uma mudança

Os controles permitem restaurar o exemplo. O estado é temporário na aba. Os painéis têm descrição textual e anunciam alterações. Os modelos usam pequenas amostras didáticas.

- [Filtros e colunas](http://127.0.0.1:19487/#/pt/@blocks/lens) · `lens` usa os mesmos campos de `table`. Os filtros de igualdade são combinados com E. Oculte uma coluna usada pelo filtro e observe o que permanece. Deixe ao menos uma coluna visível.
- [JOIN](http://127.0.0.1:19487/#/pt/@blocks/join) · `join` representa viagens e cobranças. Use até oito códigos únicos em `keys` e 12 pares de código e centavos em `charges`. Os códigos precisam existir na origem. O aluno decide como associar cada cobrança, se mantém viagens sem tarifa e em que momento soma os valores.
- [Memória](http://127.0.0.1:19487/#/pt/@blocks/memory) · `memory` recebe até seis bilhetes em `values` e seis opções em `additions`. O painel mostra a atribuição e a cópia rasa de uma lista de códigos. Os números identificam objetos no desenho. Não representam endereços físicos.
- [Fluxo](http://127.0.0.1:19487/#/pt/@blocks/flow) · `flow` recebe até oito inteiros não negativos em `pages`. A queda descarta a memória e mantém o que foi salvo. A simulação permite voltar um passo. Trocar a forma de gravação começa uma nova execução.
- [Comparar soluções](http://127.0.0.1:19487/#/pt/@blocks/sandbox) · `sandbox` usa `language` com `python` ou `sql`, uma pergunta bilíngue em `prompt` e dois programas bilíngues em `versions`. Cada programa deve trazer seus próprios dados e pode ter até 12 mil caracteres. Coloque o comparador em uma etapa própria. O ambiente só é carregado ao executar. A edição é temporária e separada por idioma. **Copiar para B** substitui o texto de B.

O [exemplo de Python](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/09.01/step-3) compara o texto impresso, inclusive espaços e quebras de linha. O [exemplo SQL](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/04.02/step-3) usa DuckDB e compara os nomes das colunas e as linhas na ordem retornada. Use `ORDER BY` quando a ordem fizer parte da pergunta. Com mais de 50 linhas, o painel mostra uma amostra e pede uma entrada menor. Cada execução começa em um ambiente limpo. Resultados iguais em uma entrada não provam equivalência geral.

Confira o [contrato dos blocos](learning.mjs) e execute `node tools/courses/check-learning.mjs`. Com a prévia aberta e Chromium configurado, rode `node tools/sql-web/course-learning.mjs http://127.0.0.1:19487/` para conferir teclado, temas, idiomas, filtros, falhas, comparação e restauração.

## Aulas com várias etapas

Defina `"guided": true` na entrada da unidade em `course.json`. Abra cada etapa com `## ` e um título. Escreva ao menos um parágrafo ou atividade antes do próximo título. Mantenha a sequência e os IDs nas duas línguas. Cada etapa pode ter um editor. A troca de etapa encerra a execução em andamento. Aulas sem esse campo mantêm a leitura contínua. Para compartilhar uma etapa, acrescente `/step-3` ao endereço da unidade, por exemplo [a comparação das somas](http://127.0.0.1:19487/#/pt/data-engineering/2026.12/01.01/step-3). A galeria abre a etapa que contém o exemplo.

Na [aula sobre pedidos](../../courses/data-engineering/2026.12/01.01/pt.md), `:::basket` aponta para `{"type":"lab","preset":"basket"}` em `blocks.json`. Use a galeria para copiar o exemplo. O [catálogo de oficinas](labs.mjs) só aceita atividades revisadas. Para criar exercícios com outros dados, prefira os blocos de Python e SQL com casos próprios.

- **Pedidos** · `basket`, `rows`, `amounts`, `tickets` e `downloads`. As perguntas usam o bloco de escolha comentada.
- **Python** · de `python-warm-1` a `python-warm-6` e de `python-1` a `python-4`. Para testar o terminal, mantenha os caminhos e os nomes do arquivo consistentes em cada idioma.
- **SQL** · de `sql-warm-1` a `sql-warm-4` e de `sql-1` a `sql-4`. Os exercícios de escrita conferem a tabela gravada na mesma sessão do banco.
- **Ingestão** · copie a sequência do [P05](../../courses/data-engineering/2026.12/P05/pt.md). Mantenha os IDs `incident`, `replay`, `audit` e `handoff` para o relatório passar entre as etapas. O SQL indica se recebeu o relatório do aluno ou a referência. O arquivo de plantão reúne código, consulta, evidências disponíveis e anotações. Uma pessoa precisa avaliar a justificativa.

Como visitante, você mantém a etapa atual e as respostas até recarregar ou fechar a aba. Os editores separam o código por idioma. Ao mudar o material compartilhado, rode `make course-check` para conferir os percursos e executar as soluções nos dois idiomas.

## Experimentar o progresso de duas pessoas

Com `make course-preview` em execução, abra a [prévia de progresso](http://127.0.0.1:19487/?etapa=12#/pt/data-engineering/2026.12/01.01). O parâmetro `etapa=12` acrescenta duas amostras para teste ao seletor de cursos. Elas reutilizam as mesmas duas aulas de propósito. Só o servidor local de autoria gera esse catálogo.

1. No topo, abra **Visitante** e escolha **Lia**. Responda à primeira pergunta. Abra Python e altere um exemplo. Aguarde a indicação de que foi salvo.
2. Escolha a outra edição ou Análise de Dados. A aula 01.01 tem o mesmo código e começa sem os acertos da Lia no curso anterior. Abra o perfil e procure **Continuar em outros cursos e edições**.
3. Troque para **Rui**. Volte para **Lia** e use **Continuar**. O editor recupera o rascunho do idioma escolhido. Para testar um conflito, use o mesmo perfil em duas abas antes de alterar as respostas.
4. Baixe o backup antes de testar a exclusão. O arquivo inclui código e anotações. A restauração substitui apenas o histórico do curso e da edição selecionados no perfil ativo.

Lia e Rui são perfis locais fictícios, sem senha. Use somente dados de teste. A página abre como visitante após uma recarga. Para testar o armazenamento em emuladores, consulte o [ensaio de contas](../../MOTOR.md#ensaio-local-de-progresso).

## Edições, dados e publicação

O manifesto guarda autoria e licença do curso e de cada recurso compartilhado. Em cada unidade, `minutes` informa a estimativa e `criteria` descreve a evidência de aprendizagem nos dois idiomas. A soma das durações deve coincidir com a do curso. Ao trocar o conteúdo de uma base, crie outra versão, como `orders@2`, dentro de `shared`. Atualize `resources` e as referências em `blocks.json` apenas após revisar quem usa a versão anterior. O [exemplo de SQL](../../courses/data-engineering/2026.12/03.01/blocks.json) usa [orders@1](../../courses/data-engineering/2026.12/shared/orders@1.json).

O comando `node tools/courses/build.mjs --public` somente valida o conjunto inteiro. Para montar um pacote estático local, informe também uma pasta de saída nova. O compilador exige `published` na edição, nas unidades e nos recursos. Uma edição em prévia ou uma unidade em revisão bloqueia o pacote. A validação ocorre antes da escrita. O empacotador gera índices explícitos por idioma e omite exemplos de autoria. Nenhum desses comandos envia o conteúdo para um servidor. Não inclua segredos ou material confidencial no Git, mesmo em rascunhos.

## Para quem mantém a biblioteca

Declare o tipo no [registro](../../framework/registry.mjs), os campos e validações no [compilador](build.mjs), uma amostra bilíngue e os testes. O módulo exporta `mount(block, context)` e devolve um elemento DOM. Use `context.t(pt, en)`, `context.state` para estado efêmero do bloco, `context.report(boolean)` para o resultado local de um desafio e `context.signal` para cancelar recursos. O estado é separado por curso, edição, unidade e atividade. Nos blocos simples de Python e SQL, use o mesmo código inicial nos dois idiomas. Os blocos Python com cenários aceitam nomes e programas iniciais traduzidos. Nas oficinas, traduza os nomes de arquivos e caminhos junto com os testes e preserve a regra de negócio. Não leia dados da conta dentro de componentes.

Use nós de texto para material do autor. Não aceite caminhos de módulos ou código de interface no manifesto. Teste a navegação durante uma tarefa, indisponibilidade do recurso, reabertura, contraste, teclado, largura pequena, tradução e ausência de tráfego externo. Novas famílias não devem acrescentar arquivos ao carregamento de uma prática que não as utiliza.

## Conferir Python para dados

- Abra a [prévia em português](http://127.0.0.1:19487/#/pt/courses/applied-python-data/2026.12) ou [em inglês](http://127.0.0.1:19487/#/en/courses/applied-python-data/2026.12). O curso tem 25 editores com 80 casos em cada idioma. A oficina Primeiros passos com Python continua independente.
- `python3 -B tools/courses/bikes.py` executa as respostas de referência em CPython, verifica a reprodução dos ZIPs e roda a coleta e o ensaio de escala com a biblioteca padrão. O teste não lê nem executa downloads externos. As respostas do editor ficam fora do site.
- Para o teste estendido, prepare um ambiente virtual novo com Python 3.14 e execute `python -m pip install --only-binary=:all: -r tools/courses/bikes/requirements.txt`. Rode `python -B tools/courses/bikes.py --extended`. O comando também executa os exemplos com as bibliotecas reais, a interrupção, o replay e a comparação dos relatórios em pastas limpas. A instalação requer internet uma vez. Os exemplos não acessam a rede.
- Para testar a prévia já aberta com Chromium, execute `node tools/sql-web/course-bikes.mjs http://127.0.0.1:19487/` com o mesmo CHROMIUM dos testes do portal. O teste percorre todos os casos em PT/EN, os três temas nos controles de cobertura, as simulações, o download e o isolamento de rascunhos. O conjunto integra `make course-check`. A validação estendida de bibliotecas permanece opcional.
- Na verificação local de 29/12/2026, CPython 3.14.6 em Linux x86-64, o worker carregou sqlite3, csv e json. Os quatro pacotes de análise não estavam nesse runtime. Os ZIPs de cerca de 12 KiB contêm os exemplos e a lista de dependências, sem redistribuir wheels. A instalação inicial pode transferir mais de 100 MB. NumPy e pandas utilizam licenças BSD, PyArrow Apache 2.0 e Polars MIT. Consulte os avisos dos pacotes para componentes de terceiros.
- Para repetir o ensaio limitado em Linux, escolha um núcleo permitido e ative o ambiente do kit. O teste abaixo limita o espaço de endereçamento por processo. A referência local passou com um núcleo, 2 GiB por processo e lotes de 17 e 1.024 linhas em entradas de 10.003 e 100.003 linhas. Em uma repetição sob esse teto, o Polars falhou ao criar uma thread. Com as configurações de alocação abaixo, o laboratório de armazenamento passou cinco vezes consecutivas. A máquina real do aluno continua no [piloto](../../PILOTO.md#python-para-dados--rede-de-bicicletas).

```sh
MALLOC_ARENA_MAX=2 ARROW_DEFAULT_MEMORY_POOL=system OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 POLARS_MAX_THREADS=1 taskset -c 0 prlimit --as=2147483648:2147483648 -- python -B tools/courses/bikes.py --extended
```
