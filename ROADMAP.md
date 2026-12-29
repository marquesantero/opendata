# Roadmap do Open Data

[Plano e critérios](PLANO.md) · [Formação em programação](FORMACAO.md) · [Arquitetura proposta](ARQUITETURA.md) · [Operação e testes de aceite](OPERACAO.md)

Atualize este arquivo no mesmo commit da entrega. Ao fechar um item, registre a evidência de teste e o que ficou de fora. Uma tarefa parcial permanece aberta.

**Em andamento** · [Ciclo de qualidade e expansão, etapas 19 a 30](#ciclo-de-qualidade-e-expansão--etapas-19-a-30).

## Ordem de desenvolvimento · 29/12/2026

As etapas 1 a 18 registram a construção da plataforma e dos primeiros cursos. O ciclo atual começa na etapa 19. Os registros F–H detalham a evolução técnica. Aplicar as mudanças primeiro em português e inglês, com dados fictícios, emuladores e recursos locais, sem faturamento ou acesso ao projeto mobile. A versão para visitantes continua disponível sem cadastro e sem histórico permanente de estudo.

### 1 · Contas, perfil e progresso entre aparelhos

- [x] 1.1 · Na prévia local com provedores fictícios, retomar a última aula em andamento com as verificações já concluídas e as datas de revisão. Combinar avanços em dois navegadores, sem enviar respostas, código, arquivos ou dados do perfil no resumo. O [teste com emuladores](tools/architecture/sql-connect/auth-browser.mjs) recuperou duas aulas em andamento, preservou a última escolha e uma data de revisão e conferiu o documento enviado. Entrar em outro navegador não produziu gravação extra. A ampliação para contas reais continua em 1.4.
- [x] 1.2 · Backup da conta com acertos e agenda. O [teste de aprendizagem](tools/sql-web/check-learning.mjs) verificou arquivo anterior, rejeição de campos indevidos, troca de origem, edição durante envio e o atalho para a próxima verificação pendente. Rascunhos continuam fora do arquivo.
- [x] 1.3 · O [teste de salvamento automático](tools/architecture/sql-connect/check-autosave.mjs) integra `make check`. Rodamos `make auth-check` e `make enrollment-check` localmente, em redes isoladas e com usuários fictícios.
- [ ] 1.3a · Antes de levar os emuladores ao CI, confirmar suporte a namespace de rede, binários de versão fixa e duração dos testes num executor gratuito. Falha na preparação deve interromper o teste sem usar serviços remotos.
- [ ] 1.4 · Concluir H2–H4 antes da abertura. Validar consentimento, métodos de entrada e recuperação, conflitos em aparelhos físicos, encerramento de conta, privacidade, suporte e restauração. Conferir a continuidade do PostgreSQL antes do fim estimado do teste em 27/03/2027. Não habilitar cobrança automática.

### 2 · Primeiros passos em Python e SQL

- [x] O aluno pode começar do zero ou ir direto ao desafio de Python e SQL. O [teste de estudo](tools/sql-web/check-study.mjs) abre as duas opções e executa os dez exercícios em PT e EN. Não há bloqueio para avançar à aula.
- [ ] Observar no piloto se um iniciante consegue concluir 02.01 no navegador e filtrar vendas antes de estudar tipos e chaves em 03.01.

### 3 · Coerência entre grade, aulas e documentação

- [x] Alinhar 02.01 e 03.01 ao navegador, com prática opcional no terminal. As grades foram regeneradas nos dois idiomas com `node tools/grade.cjs --write`. README, estrutura, arquitetura e operação distinguem a raiz anterior do GitHub, a candidata, a Intentus e as duas prévias de conta.
- [ ] Conferir os objetivos das outras aulas e projetos contra as práticas, registrar divergências e automatizar as comparações possíveis. Revisar referências cruzadas a cada edição.

### 4 · Planos de estudo

- [x] A [grade](docs/grade/study.js) monta um plano para o primeiro relatório SQL, a formação essencial ou a completa. O aluno escolhe 2, 4, 6 ou 8 horas por semana, consulta os marcos de projeto e baixa uma lista de tarefas em Markdown. O [validador](tools/grade.cjs) conferiu dependências e duração das 12 combinações. Foram verificados os 24 downloads em PT e EN e o contraste do planejador nos três temas a 320 px. Os tempos são estimativas até a etapa 8.

### 5 · Avaliação e transferência

- [x] 5.1 · Os [12 projetos](docs/grade/cases.js) têm quatro situações por área, cada uma com três conjuntos de valores. São 144 amostras curtas em PT e EN, com tabela, CSV, decisão e justificativa. O [verificador](tools/check-review.cjs) reconstrói as respostas a partir dos CSVs e exige que cada alternativa seja correta em pelo menos um caso do projeto.
- [x] 5.2 · O caso [Bibliotecas](docs/estrutura.md#bibliotecas--quatro-perguntas-sobre-o-mesmo-arquivo) usa um arquivo sintético com 261 eventos, 180 empréstimos e seis unidades. P03, P06, P09 e P12 reutilizam o arquivo para avaliar granularidade, versões, privacidade e publicação. O [teste no navegador](tools/sql-web/check-study.mjs) roda as quatro consultas de referência nos dois idiomas e confere os resultados, inclusive os grupos no threshold.
- [x] 5.3 · As [revisões](docs/grade/review.js) distinguem erro de cálculo e de decisão. O [guia docente](docs/grade/teacher.js) propõe comparar casos com a mesma resposta numérica. O portal mostra exemplos parciais e demonstrados após o acerto. O [teste de conta local](tools/sql-web/check-learning.mjs) verifica a agenda de três dias e a ausência da justificativa no backup.
- [x] 5.4 · A [aula 09.05](docs/grade/field.js) trata de exclusão por finalidade, cópia do parceiro, dados de testes, guarda restrita e restauração. O [teste](tools/sql-web/check-field.mjs) simula o fim da disputa em PT e EN e verifica se a decisão anterior deixa de ser aceita.

**Limites da validação local.** Os testes cobrem as respostas objetivas e as interações. As justificativas exigem leitura humana. A dificuldade, o tempo e a transferência para situações novas ainda serão avaliados com participantes na etapa 8. Os exercícios usam o navegador e dados sintéticos, sem novos serviços.

### 6 · Acesso aos laboratórios

- [x] 6.1 · O [Laboratório](docs/navegacao.html#/pt/lab) e os projetos P05–P12 apresentam a simulação, os relatórios de execuções gravadas, o Python local e os serviços em Linux. Os kits informam tamanho, requisitos e alternativas. O [teste do navegador](tools/sql-web/check-light.mjs) cobre oito projetos, PT e EN, três temas, recuperação após falha de leitura e os dois ZIPs leves.
- [x] 6.2 · O [kit leve](docs/field/light/PT.md) executa transações SQLite em memória e simula partições e ciclos do Porto. O [verificador](tools/check_light.py) confere rollback, replay, extratos com o mesmo total, intervalo vazio, correção atrasada e conflito. A prática funciona sem pacotes externos. A simulação no navegador lê quatro CSVs sem baixar os runtimes.
- [x] 6.3 · O [ensaio dos serviços](OPERACAO.md#repetir-os-fluxos-distribuídos) passou com e sem a VM, em rede local isolada. O modo semanal evita repetir uma execução recente. No Porto, apenas `all`, `kube` e `identity` exigem KVM. A Giro funciona sem KVM. Nenhum serviço periódico foi instalado.
- [ ] 6.4 · Repetir o [teste de compatibilidade](OPERACAO.md#laboratórios-leves-e-ensaio-local-dos-serviços) em Windows e macOS nativos. Os ZIPs em PT e EN passaram em Linux com PowerShell, zsh, LF, CRLF e caminhos com espaços e acentos. A execução Python isolada passou com 128 MiB de memória virtual. Falta testar os sistemas nativos.

### 7 · Manutenção e automação

- [x] 7.1 · [Lint incremental](tools/lint/run.py) com Ruff e ESLint. O CI verifica o conjunto completo. Passaram 73 arquivos Python e 164 JavaScript. Em uma cópia de teste, o lint detectou nome indefinido, chave duplicada e uso de HTML dinâmico em código protegido, sem acusar um erro antigo fora das alterações. Os editores e runtimes gerados passaram por `make reproduce`.
- [x] 7.2 · Os [contratos da grade](tools/grade.cjs) cobrem seis trilhas e 61 módulos dos quatro cursos. A [navegação comum](docs/grade/navigation.js) segue as 12 áreas nos dois sentidos, inclusive nas transições P02–03.01, P04–05.01 e P06–07.01. A grade e a biblioteca têm links recíprocos. Cada aula relacionada permite voltar ao módulo exato.
- [x] 7.3 · A busca, o índice de módulos, os links de retorno, o plano semanal e as respostas do teste inicial inserem texto com APIs do DOM. O [teste do catálogo](tools/sql-web/check-catalog.mjs) verifica o percurso em PT e EN e usa um título com marcação literal. Os modelos gerais de página continuam em HTML. As 22 suítes de navegador passaram em cinco grupos locais.
- [x] 7.4 · A [preparação do Chromium](OPERACAO.md#preparação-do-navegador-no-ci) registra duração e resultado no resumo de cada job. A comparação local mediu 18,84 s na primeira instalação e 0,44 s com os arquivos presentes. A decisão sobre cache remoto fica para depois de medir a transferência e o custo no CI.
- [x] 7.5 · O [teste da candidata](tools/sql-web/check-catalog.mjs) verificou 172 links, um único endereço HTTP e um único título antes de executar o JavaScript. O portal ajusta o título e a descrição ao abrir a aula. A candidata mantém `noindex` e os links existentes.
- [ ] 7.6 · Medir no [piloto](PILOTO.md#como-a-pessoa-encontra-uma-aula) se os participantes conseguem reencontrar e compartilhar aulas. Decidir se a descoberta externa justifica páginas estáticas por idioma. Os testes de rota não medem essa demanda.

### 8 · Aprendizagem com participantes

- [x] 8.1 · [Protocolo de observação](PILOTO.md) com convite em PT e EN, consentimento em cada encontro, três perfis, critérios para dois avaliadores e roteiro em papel para as revisões dos 12 projetos. A versão em teste fica vinculada ao commit.
- [x] 8.2 · [Ensaio local](tools/pilot/serve.py) com `make pilot`. O portal de visitantes e a ficha do observador usam portas separadas em loopback. A primeira tarefa usa 02.01, 03.01 ou a Giro em P07. As outras duas usam [casos novos](tools/pilot/task.js) em português e inglês. O aluno pode executar Python e SQL no navegador.
- [x] 8.3 · [Ficha e resumo](tools/pilot/records.js) com tempo de trabalho e espera, ajuda, rubrica, navegação e pares do mesmo participante. O [teste de regras](tools/pilot/check.cjs) cobre fichas inválidas, duplicidade, mistura de ensaios e observações, retorno ausente ou tardio e falhas técnicas. O [ensaio no Chromium](tools/sql-web/pilot.mjs) passou com seis sessões fictícias e seus retornos simulados, sem requisições externas.
- [ ] 8.4 · Observar participantes com consentimento. Conferir as primeiras tarefas em Python e SQL da etapa 2, a navegação assistida e os caminhos da etapa 7.6. Medir desempenho sem ajuda no mesmo dia e no retorno real após três dias.
- [ ] 8.5 · Revisar duração e ordem das aulas com evidência agregada. Repetir as tarefas após os ajustes e decidir sobre a promoção da candidata. Manter as fichas fora do Git e excluir manualmente as cópias no prazo combinado.

**Limite da preparação.** Nenhuma pessoa foi convidada ou observada. Dados de ensaio verificam o funcionamento dos instrumentos. Ainda faltam observações de compreensão, dificuldade e retenção. O piloto pedagógico funciona sem conta e não abre o piloto de autenticação.

## Reestruturação para vários cursos interativos

O [plano do motor de cursos](MOTOR.md) detalha a arquitetura, as famílias de componentes, a migração e o retorno à versão anterior. Essa frente avança em paralelo aos testes com participantes da etapa 8. A prévia funciona em loopback, com dados sintéticos, sem autenticação, serviços remotos ou faturamento. Cada etapa abaixo requer evidência antes de fechar.

### 9 · Framework e prévia de autoria

- [x] 9.1 · Comparar [dez plataformas](docs/oferta-de-cursos.md) e definir os limites entre curso, trilha, prática, biblioteca e progresso por conta. Preservar as 12 áreas de Engenharia de Dados.
- [x] 9.2 · [Compilador](tools/courses/build.mjs) e [manifesto de amostra](courses/data-engineering/2026.12/course.json). O teste de contratos cobre tradução, ordem, pré-requisitos, dados inválidos e reutilização de 01.01 em dois cursos. A saída separa catálogo, índice e unidades por idioma.
- [x] 9.3 · [Registro com 11 tipos de bloco](framework/registry.mjs) e [guia para autores](tools/courses/README.md). O comando `make course-preview` apresenta três recortes didáticos em PT e EN. A amostra fica fora do site publicado e não altera o histórico do aluno.
- [x] 9.4 · `make course-check` passou no Chromium local. O [ensaio](tools/sql-web/engine.mjs) executou Python e SQL, testou recuperação após falha, navegação por teclado na ordenação, três temas, larguras 320, 768 e 1180 px e regras selecionadas de acessibilidade. A primeira prática requisitou catálogo, índice e apenas a sua unidade. Os interpretadores só foram baixados ao executar. A troca de idioma manteve a tentativa, enquanto a troca de curso ou edição isolou a resposta em memória. Sem tráfego externo no teste. O CI foi configurado para repetir o ensaio, ainda sem execução remota.

### 10 · Autoria, revisão e componentes reutilizáveis

- [x] 10.1 · A [galeria](framework/gallery.mjs) reúne 14 tipos de bloco com amostras funcionais e fontes. O [criador pelo navegador](framework/draft.mjs) exporta Markdown PT e EN, atividades e entrada de manifesto. O [criador pelo terminal](tools/courses/new.mjs) inclui uma unidade em rascunho na edição local. O teste recompilou ZIPs de SQL e conciliação, criou os 14 modelos em pasta temporária e rejeitou sobrescrita. O compilador aponta arquivo, atividade e campo ou linha. Ver [autoria](tools/courses/README.md) e [revisão](tools/courses/REVIEW.md).
- [x] 10.2 · O [manifesto v2](courses/data-engineering/2026.12/course.json) define autoria, licença, requisitos, minutos, critérios e referências versionadas a bases compartilhadas. O [teste do pacote](tools/courses/check.mjs) bloqueia unidade ou recurso em rascunho antes da escrita e confere catálogo, índice, busca e ausência da galeria em uma edição fictícia aprovada. A amostra permanece em prévia. O empacotador público é local e não está conectado à publicação do site.
- [x] 10.3 · [Conciliação da Farol](courses/data-engineering/2026.12/X01/pt.md) com oito pedidos, quatro lojas, gráfico ligado à tabela, comparação por código, threshold e correções reversíveis. Os [editores de Python e SQL](framework/components/code.mjs) têm realce, modo simples, interrupção, casos alternativos e comparação de saída com dica por falha. O [ensaio no Chromium](tools/sql-web/engine.mjs) percorreu os exemplos nos dois idiomas, rejeitou respostas fixas, testou mudança de rota durante execução, teclado, três temas e larguras de 320 a 1180 px. A amostra usa o ID P01 apenas na prévia. Não substitui o projeto da grade.
- [ ] 10.3a · Completar a revisão manual com leitor de tela e zoom nativo. Houve inspeção visual, conferência da árvore de acessibilidade do simulador, saída do editor por Escape e Tab, simulação de zoom por CSS e regras selecionadas de axe. Não houve sessão de usuário com leitor de tela ou observação pedagógica nesta etapa.

### 11 · Migração gradual das aulas

- [x] 11.1 · A [01.01](courses/data-engineering/2026.12/01.01/pt.md) reúne os recibos, a leitura de linhas e colunas, as duas somas e a bilheteria. Quatro perguntas do percurso e duas da prática extra. O [teste de equivalência](tools/sql-web/equivalence.mjs) abre as duas versões locais. O [teste de migração](tools/sql-web/migration.mjs) confere os CSVs byte a byte, as respostas e a retomada na aba.
- [x] 11.2 · [02.01](courses/data-engineering/2026.12/02.01/pt.md) e [03.01](courses/data-engineering/2026.12/03.01/pt.md) com dez aquecimentos, oito desafios e duas práticas extras. Execução real de Python e SQL nos dois idiomas, entradas alternativas, respostas fixas, erro de caminho, tipos e chaves. As tentativas dos editores das oficinas ficam separadas por idioma.
- [x] 11.3 · [P05](courses/data-engineering/2026.12/P05/pt.md) com simulação sem interpretador, [kit leve](docs/field/light/PT.md), histórico por evento, conferência do relatório Python, auditoria SQL e registro de plantão. Nove pontos de interrupção. No caso de referência, 21 tentativas, saldo 140 e um conflito. A justificativa exige revisão humana.

A etapa 11 cobre a prévia local. O portal continua atendendo pelas rotas atuais. A comparação automática cobre os códigos iniciais e comportamentos testados. A revisão com alunos e a promoção seguem nas etapas 8 e 14. O [plano de lotes](MOTOR.md#conversão-das-12-áreas) mantém os pré-requisitos da grade completa.

### 12 · Progresso independente e contas

- [x] 12.1 · [Caderno por perfil, curso e edição](framework/progress.mjs) com posição por atividade, acertos cumulativos, revisão, rascunhos PT/EN e backup por edição. O [adaptador](tools/courses/tracking.mjs) aceita o backup antigo só em Engenharia de Dados 2026.12 e mantém o P01 do portal separado da prática de conciliação. O [perfil do portal](docs/profile.js) separa 66 aulas e 12 projetos essenciais das oito opcionais.
- [x] 12.2 · [Contratos](tools/courses/check-progress.mjs) e [teste no Chromium](tools/sql-web/course-progress.mjs). Duas abas, dois perfis fictícios, duas edições, outro curso com a mesma aula, edição simultânea, falha de gravação com nova tentativa, restauração integral e exclusão isolada. Para visitantes, apenas estado efêmero. A [prévia local](http://127.0.0.1:19487/?etapa=12#/pt/data-engineering/2026.12/01.01) usa dados de teste.
- [x] 12.3 · [Ensaio local](tools/architecture/sql-connect/course_emulators.py) com Auth, PostgreSQL, SQL Connect e Firestore. A [medição](MOTOR.md#ensaio-local-de-progresso) cobre três destinos, recusa de acesso cruzado e de versão incorreta, cancelamento com retenção e exclusão seletiva. O documento de teste é um resumo da 01.01. Os rascunhos ficam no navegador.

A etapa 12 encerra o ensaio local. A prévia ainda não sincroniza várias ofertas entre aparelhos reais. **A abertura do piloto continua condicionada a 1.4.** Nenhum provedor, conector ou regra remota foi alterado.

### 13 · Catálogo e navegação

- [x] 13.1 · [Cursos, ficha e Meu aprendizado](framework/catalog.mjs) no motor local em PT e EN. O [teste no Chromium](tools/sql-web/course-catalog.mjs) verificou duas contas fictícias, dois cursos, duas edições de Engenharia, retomada da atividade menos recente, revisões, busca por tipo e curso e histórico preservado ao praticar SQL e Python fora do curso.
- [x] 13.2 · [Abertura sob demanda](MOTOR.md#medição-da-etapa-13). A entrada do Laboratório no portal caiu de 115 para 55 requisições. No motor, Cursos e Laboratório mantiveram 25 com uma, duas e 16 ofertas simuladas. Os testes do portal cobriram as 86 unidades, o plano semanal, as seis trilhas e o índice dos 61 módulos em PT e EN.
- [x] 13.2a · [Biblioteca de materiais](library/README.md) separada de Cursos na prévia local. Busca por título e assunto, filtro por formato, links apenas para as pastas dos quatro cursos em notebooks no GitHub em PT e EN e guia em Markdown. A Biblioteca não exibe índices de aulas. As seis trilhas ficam em Cursos. O [teste de navegação](tools/sql-web/course-catalog.mjs) confere os links, o download e a separação do progresso.
- [x] 13.2b · [Busca sob demanda](framework/search.mjs) na prévia local em PT e EN. O campo inicial abre sobre a página atual. A busca consulta o índice em partes e exibe até oito resultados por vez. O seletor ilustrado dos três temas voltou ao cabeçalho. [Testes de navegador](tools/sql-web/course-catalog.mjs) cobrem o carregamento, os filtros, a paginação, a volta à busca e a recuperação após falha de rede.
- [ ] 13.3 · [Ensaio com participantes](PILOTO.md#descoberta-e-retomada-em-mais-de-um-curso) preparado. A automação verificou busca por teclado, axe, larguras de 320 a 1.220 px, barras de progresso e os três temas. Faltam a observação com alunos, a leitura por tecnologia assistiva e o zoom nativo.

A [prévia multicurso](tools/courses/README.md#testar-o-catálogo) mantém os exemplos de teste separados do catálogo padrão. O catálogo local reúne Engenharia de Dados, Lógica de programação e pensamento computacional, Primeiros passos com Python, Python — Fundamentos da linguagem e Python para dados. A publicação e a integração das contas reais com o motor seguem pendentes.

### 14 · Conversão, custos e publicação

- [x] 14.1 · [Conversão local das 12 áreas](MOTOR.md#conversão-das-12-áreas). A edição reúne 66 aulas essenciais, oito opcionais e 12 projetos. As quatro unidades guiadas mantêm os blocos próprios. A [comparação com o portal](tools/sql-web/course-workshops.mjs) cobre as 82 oficinas restantes em PT e EN, com 656 etapas, textos, códigos iniciais, controles e links de download. P01 é o projeto de entregas e X01 guarda a conciliação em separado.
- [x] 14.2 · [Ensaio local do pacote estático e da reversão](tools/sql-web/course-rehearsal.mjs). Verificar carga por área, execução de Python e SQL, isolamento e exclusão de checkpoints, kits, retomada e falha de carregamento. O ensaio de visitante exclui a galeria, rascunhos de autoria e ofertas fictícias. Sem serviço externo ou alteração de infraestrutura.
- [ ] 14.3 · Decidir a publicação após 8.5 e 13.3. Revisar com participantes a sequência, os critérios abertos e a navegação assistiva. Repetir as medições no destino escolhido e verificar os consumidores das rotas e arquivos de referência antes de retirar qualquer implementação.

### 15 · Segunda oferta interativa

- [x] 15.1 · [Primeiros passos com Python](courses/python-for-data/2026.12/course.json) em português e inglês, do primeiro programa ao fechamento de uma rede de doações. São 15 aulas e três projetos, com dados sintéticos próprios, 73 etapas e pré-requisitos internos. A área 02 de Engenharia de Dados permanece no curso original.
- [x] 15.2 · [Autoria e critérios](MOTOR.md#primeiros-passos-com-python) com os componentes existentes. O [teste da oficina de Python](tools/sql-web/course-python.mjs) percorre as etapas nos dois idiomas, executa os 36 programas no navegador, verifica erros e casos alternativos e confere retomada e isolamento de perfil. Repetidas as verificações da grade de Engenharia de Dados e do catálogo.
- [ ] 15.3 · [Revisão com iniciantes e segunda autoria](PILOTO.md#primeiros-passos-com-python). Conferir o tempo real, a clareza das pistas, a transferência para outro arquivo e o recado final. Registrar a revisão editorial independente antes de aprovar a edição para publicação.

### 16 · Lógica de programação e pensamento computacional

- [x] 16.1 · [Planejamento dos três cursos](FORMACAO.md) com entradas, exercícios, projetos, rubrica, sequência de autoria e limites do ambiente local. A oferta da etapa 15 passou a ser uma oficina opcional. O identificador e os registros da edição permanecem os mesmos.
- [x] 16.2 · [Bancada de decisões](framework/components/logic.mjs) e [modelo](framework/components/logic-model.mjs) com memória, avanço e retorno, teste de mesa, edição de regras e primeira divergência. O [teste local](tools/courses/check-logic.mjs) verifica 15.600 execuções, soluções alternativas, saldo e entradas de autoria inválidas. O percurso da fila é definido pelo simulador.
- [x] 16.3 · [Prévia L01 a L04](courses/logic/2026.12/course.json) com 12 aulas, quatro projetos e oito laboratórios editáveis no catálogo. O [teste no Chromium](tools/sql-web/course-logic.mjs) percorreu 96 etapas em PT e EN, verificou as respostas, a recuperação de rascunhos e o isolamento entre perfis. A inspeção automática de acessibilidade cobriu a bancada de P02 em três temas a 320 e 1150 px. O texto livre dos projetos exige avaliação humana.
- [x] 16.4 · [L05 e projeto de armários](FORMACAO.md#l05--do-papel-ao-programa--3-h-15-min) em PT e EN. O [editor](framework/components/algorithm.mjs) permite atribuir, decidir, repetir e devolver uma resposta. O [teste do motor](tools/courses/check-algorithm.mjs) cobriu 5.610 casos, ciclos, limite de 120 instruções e uma solução alternativa. O [teste no Chromium](tools/sql-web/course-algorithm.mjs) montou P05 do zero, verificou reservas sucessivas, retomada por perfil, teclado, telas pequenas e três temas. A [comparação de passagens](tools/sql-web/course-watch.mjs) confirmou pausa automática, mudança da posição após corrigir o laço e download do pseudocódigo nos dois idiomas. A prévia usa perfis locais. A explicação do projeto e o uso por iniciantes aguardam revisão em 16.6.
- [x] 16.5 · [L06 e projeto de devoluções](FORMACAO.md#l06--coleções-e-estratégias-de-resolução-de-problemas--3-h-20-min) em PT e EN. A [estante](framework/components/collection.mjs) compara buscas, distingue consultas ao índice e preserva a ordem original. O [balcão](framework/components/return-desk.mjs) reúne dois turnos e uma tarefa de transferência com texto livre, prática adicional e exportação. O [teste do modelo](tools/courses/check-collections.mjs) percorreu 9.841 sequências. O [teste no Chromium](tools/sql-web/course-collections.mjs) verificou respostas, retomada, isolamento, downloads e acessibilidade automática em três temas. As explicações e a transferência sem ajuda aguardam avaliação humana.
- [ ] 16.6 · [Piloto de Lógica](PILOTO.md#lógica-de-programação-e-pensamento-computacional), revisão independente das duas línguas e estimativas de tempo. Observar a leitura do estado, a montagem de P05 sem instruções prontas, a conferência de P06 e a transferência para um cenário inédito antes de decidir sobre publicação.
  - [x] 16.6a · Preparação editorial em PT e EN. Revisadas as instruções sobre estado, fila, prateleira, repetição, reservas e índice. O [recálculo](tools/pilot/check-logic.mjs) conferiu números e ordem dos blocos nas 26 unidades, os seis projetos e duas variantes de transferência. As previsões de 110, 130, 130, 145, 195 e 200 minutos somam 15 h 10 min.
  - [x] 16.6b · [Ensaio local](PILOTO.md#preparar-a-sessão-de-lógica) com `make logic-pilot`. O [teste no Chromium](tools/sql-web/logic-pilot.mjs) percorreu 156 etapas e 32 cartões em PT e EN a 320 px, com axe. Verificou consentimento, retomada, isolamento do guia, rubrica e consolidação de fichas fictícias. O ensaio por teclado cobre o saldo disponível no controle de passos, a restauração das regras e o foco ao editar a fila. `make course-check` passou com a edição em prévia.
  - [ ] 16.6c · Um segundo autor resolve P01–P06, revisa as 26 unidades nos dois idiomas e confere as correções. Registrar a revisão por edição, sem respostas no repositório.
  - [ ] 16.6d · Observar iniciantes, inclusive com teclado e leitor de tela. Conferir a transferência inédita, medir tempos de módulos completos e decidir se a edição está pronta para publicação.

### 17 · Python — Fundamentos da linguagem

- [x] 17.1 · [Python — Fundamentos da linguagem](courses/python-foundations/2026.12/course.json) em prévia local com diagnóstico, 12 aulas e um projeto de embarque. O [teste no Chromium](tools/sql-web/course-foundations.mjs) percorreu 78 etapas em PT e EN, com 14 programas por idioma e [104 saídas recalculadas](tools/courses/check-foundations.mjs). Conferiu erros, interrupção, editor vazio, duas políticas em rascunhos separados, download e perfis locais. As 9 h são estimativas. A revisão humana das explicações e a publicação continuam pendentes.
- [x] 17.2 · [Coleções, funções e diagnóstico](FORMACAO.md#2--python--fundamentos-da-linguagem) em prévia local, PT e EN. F04 a F06 acrescentam 13 aulas, o [projeto de reservas](courses/python-foundations/2026.12/P05/pt.md) e 15 programas. A previsão de estudo chega a 21 h de F01 a F06. O [painel](framework/components/program.mjs) permite comparar referências, alternar escopos e localizar erros pelo traceback. A [conferência independente](tools/courses/check-foundations.mjs) cobre 218 resultados nos dois idiomas. O [teste de navegador](tools/sql-web/course-foundations.mjs) inclui preservação da entrada, chamadas independentes, troca de política e tratamento de erros. Faltam [revisão humana e observação com iniciantes](PILOTO.md#python--fundamentos-da-linguagem--f04-a-f06).
- [x] 17.3 · [Arquivos, iteração e ambiente](FORMACAO.md#2--python--fundamentos-da-linguagem) em prévia local, PT e EN. F07 a F09 acrescentam 13 aulas, o [projeto de leitura incremental](courses/python-foundations/2026.12/P08/pt.md) e 14 programas. Os painéis mostram a codificação, as quebras e os registros efetivamente lidos. A [conferência](tools/courses/check-foundations.mjs) cobre 338 resultados em F01 a F09. O [kit de terminal](tools/courses/terminal.py) passou em duas pastas novas por idioma no Linux, sem rede. Pendem execução nativa no Windows e macOS e [observação com alunos](PILOTO.md#python--fundamentos-da-linguagem--f07-a-f09).
- [ ] 17.4 · [Modelagem, testes e projeto de empréstimos](FORMACAO.md#2--python--fundamentos-da-linguagem) em prévia local.
  - [x] 17.4a · F10 e F11 em PT e EN. Comparar funções e objetos, separar dois estoques e testar limites, falhas, datas, arquivos e mensagens de log.
  - [x] 17.4b · [Projeto P12](courses/python-foundations/2026.12/P12/pt.md) com simulação de empréstimos, download dos arquivos de partida e do projeto do editor. [Reprodução automatizada](tools/courses/check-loans.py) da solução de referência em pasta limpa, com troca de política e falha proposital.
  - [x] 17.4c · [Diagnóstico de saída](courses/python-foundations/2026.12/12.04/pt.md) em domínio novo com revisão orientada pelo erro. A prévia soma 51 aulas, quatro projetos e 57 programas em 12 módulos, com 46 h estimadas. Conferência de 466 resultados em PT e EN.
  - [ ] 17.4d · [Revisão independente](PILOTO.md#python--fundamentos-da-linguagem--f10-a-f12). Executar a entrega de outra pessoa, observar a mudança de regra e a resolução do diagnóstico sem ajuda, revisar a linguagem com leitores dos dois idiomas e aferir a duração.

### 18 · Python para dados

**29/12/2026 · [Prévia local](http://127.0.0.1:19487/#/pt/courses/applied-python-data/2026.12)**. [Grade e projetos](FORMACAO.md#3--python-para-dados) · [Reproduzir os testes](tools/courses/README.md#conferir-python-para-dados). A estimativa de 54 h inclui prática no computador e entregas independentes.

- [x] 18.1 · D01 a D04 em PT e EN. Contrato, arquivos, respostas locais, [retomada da coleta](courses/applied-python-data/2026.12/P03/pt.md), SQLite com parâmetros, rollback e conciliação de tarifas.
- [x] 18.2 · D05 a D08. Definição do ambiente após teste no navegador. Exemplos reduzidos no editor e [kit local](tools/courses/bikes/pt.md) com NumPy, pandas, PyArrow, Parquet e Polars. Conferidos tipos, nulos, hora repetida, cardinalidade, compressão e paridade após ordenação.
- [x] 18.3 · D09 a D11. Escala configurável, média por lotes desiguais, orçamento, threshold e revisão por chave. Simular perda antes da confirmação e comparar recuperação com reconstrução completa.
- [ ] 18.4 · D12 e validação com leitores.
  - [x] 18.4a · [Rede de bicicletas](courses/applied-python-data/2026.12/P12/pt.md). Histórico, cadastro SQLite, eventos paginados, lacunas, saída diária em Parquet, correção tardia, rejeição de órfão e replay. Conferência automática dos dois kits em pastas limpas, inclusive com recursos limitados no Linux.
  - [x] 18.4b · 22 aulas e três projetos em dois idiomas. 160 saídas previstas verificadas no navegador. Testes de teclado, 320 px, três temas e acessibilidade dos painéis.
  - [ ] 18.4c · [Piloto independente](PILOTO.md#python-para-dados--rede-de-bicicletas). Revisão humana PT/EN, nova entrega por outro autor, teste em computador modesto de um aluno e aferição das horas antes de publicar.

As etapas 16 a 18 usam dados sintéticos, navegador e kits locais. Não provisionar serviços, acessar contas reais ou alterar projetos de nuvem para produzir ou conferir essas aulas.

## Ciclo de qualidade e expansão · etapas 19 a 30

O ponto de partida é a prévia com cinco ofertas, 211 unidades e 28 projetos. Este ciclo começa pela experiência de quem estuda. As etapas 19 a 21 estabelecem critérios e recursos para as revisões de 22 a 24. O trabalho local de continuidade da etapa 30 corre em paralelo. As pendências de 1 a 18 continuam abertas até terem evidência própria.

**Escopo local.** Trabalhar com dados sintéticos, perfis fictícios, arquivos, bancos descartáveis e emuladores isolados. Manter o custo em R$ 0 e o Finco fora do escopo. Publicação, contas reais, mudanças remotas e faturamento exigem decisões separadas. As referências a testes com pessoas descrevem trabalho futuro.

### 19 · Identidade pedagógica, linguagem e padrões de qualidade editorial

- [x] 19.1 · O [guia editorial](docs/guia-editorial.md#como-uma-aula-do-open-data-deve-soar) acompanha um exemplo desde a previsão até uma mudança de contexto. O [roteiro de revisão](tools/courses/REVIEW.md) cobre decisões, pistas, diferenças entre ambientes e leitura independente em PT e EN.
- [x] 19.2 · [Verificação editorial](tools/courses/check-editorial.mjs) incluída em `make check`. Nas cinco ofertas, por idioma, são 211 unidades, 138 escolhas e 313 casos com pista. A inspeção dos blocos nativos cobre 129 unidades. As 82 oficinas adaptadas são identificadas e precisam de revisão interna na etapa 29. A contagem não mede compreensão.
- [x] 19.3 · Em relação a `e8b009d`, as 25 previsões de Python para dados deixaram de repetir parágrafos nas respostas incorretas. Doze ganharam uma terceira alternativa. As 80 pistas de cada idioma agora tratam dos casos específicos. A maior sequência binária alternada caiu de 25 para 2 em Python para dados e de 42 para 5 em Fundamentos. O projeto de reservas P05 recebeu cinco pistas distintas na última atividade.
- [x] 19.4 · Aulas de referência na prévia local sobre [ausência de sinal](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/01.01), [máscaras](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/05.01), [plano de leitura](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/08.01), [relatório das nove](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/P12) e [objetos independentes](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/10.03). Os títulos das 25 unidades de Python para dados agora identificam a tarefa de cada passo.
  - O [teste de navegador](tools/sql-web/course-bikes.mjs) percorreu todas as alternativas e conferiu 160 pistas e 160 saídas em PT e EN, com testes de 320 px, três temas e axe nos painéis. Os dois kits passaram em `python -B tools/courses/bikes.py --extended`. Em Fundamentos, o Chromium percorreu F04 a F12 e a conferência independente cobriu as 466 saídas. Passaram também `make lint-all check` e a inspeção local dos títulos em 320 px. A revisão integral do conteúdo segue em 22 e 23.
  - Revisão transversal dos cinco cursos em português e inglês. Foram revistos trechos de explicação, enunciado ou orientação nas 129 unidades nativas e em cada uma das 82 oficinas de Engenharia de Dados. Em Fundamentos, 14 atividades ganharam mensagens de acerto específicas. O [guia editorial](docs/guia-editorial.md#quando-explicar-e-quando-esperar) e o [roteiro de revisão](tools/courses/REVIEW.md) tratam de como preservar a previsão do aluno. O motor aceita parágrafos de tamanhos e quantidades diferentes sem mudar a ordem das atividades. O verificador sinaliza mensagens de acerto repetidas entre editores Python.
  - Conferência local em PT e EN no Chromium. Foram comparados os textos exibidos em 842 etapas nativas a 320 px com os textos compilados. As 656 etapas das oficinas foram comparadas com o portal, incluindo controles e links dos kits. A conferência de compreensão continua em 19.5.
  - [Segunda rodada editorial, aula por aula](tools/courses/REVISAO-2026-12.md) · 29/12/2026. Cada uma das 211 unidades recebeu uma alteração de texto em PT e EN. A revisão incluiu 12 guias de prática, os dez aquecimentos de Python e SQL e as respostas das simulações. A explicação da fila original só aparece no fim e fica oculta quando o aluno modifica os grupos. O Chromium abriu os 422 links do índice e conferiu o destino de cada um. A comparação com `94e5b89` preservou as entradas, os programas iniciais e os resultados esperados dos blocos.
- [ ] 19.5 · Revisão por outra pessoa nas duas línguas. Observar se o leitor explica a decisão e resolve uma mudança de regra sem ajuda. Cruzar as evidências com 8.4, 15.3, 16.6, 17.4d e 18.4c.

### 20 · Expansão do framework de componentes didáticos

- [x] 20.1 · A [galeria local](http://127.0.0.1:19487/#/pt/@blocks/table) passou de 19 para 29 componentes. Listas, trechos de código, comparações, tabelas com cabeçalhos e links internos usam o [formato de autoria](tools/courses/README.md#componentes-de-leitura-e-experimentação). O compilador confere os dois idiomas, a edição e a etapa de destino. O leitor usa elementos do DOM e aceita navegação por teclado.
- [x] 20.2 · [Filtros e projeção](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/08.01/step-1), [JOIN](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/04.02/step-1), [referências na memória](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/04.02/step-1) e [falha entre gravações](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/11.02/step-3). Cada painel tem entradas ajustáveis, restauração e resultado textual. No ensaio com as páginas 3, 5 e 1, repetir a primeira gravação produziu 12. Salvar o total e o cursor juntos preservou o resultado 9.
- [x] 20.3 · Comparador livre com [Python](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/09.01/step-3) e [SQL no DuckDB](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/04.02/step-3). As versões rodam separadamente sob demanda. A primeira diferença ganha destaque visual e indicação textual. A exploração é temporária e não concede crédito.
  - [Verificação dos modelos](tools/courses/check-learning.mjs) para entradas inválidas, referências, ausência de crédito e queda em todas as transições da amostra. O [teste de navegador](tools/sql-web/course-learning.mjs) conferiu os dez componentes em PT e EN com teclado, 320 px, três temas, axe, interrupção e restauração. O teste geral do motor abriu os 29 exemplos de cada idioma. Passaram também `make lint-all check`, progresso local, 160 casos de Python para dados e 114 casos de F04 a F06 no Chromium. A validação com leitores de tela reais e alunos segue pendente em 19.5 e 27.3.

### 21 · Avaliações, competências, entregas e rubricas

- [ ] 21.1 · Mapear os 28 projetos. Identificar quais pedem artefato, justificativa, reprodução ou revisão. Separar prática concluída, entrega pendente, entregue, autoavaliada e revisada. Preservar o progresso existente sem inventar entregas.
- [ ] 21.2 · Criar blocos declarativos de resposta aberta, entrega e rubrica. Conferir evidências locais com consentimento, sem enviar arquivos pessoais. O tamanho do texto ou um clique em baixar, isoladamente, não comprovam domínio.
- [ ] 21.3 · Distinguir prática assistida de resolução independente. Criar pistas graduais e novas tentativas com variações, testes de transferência e critérios por competência. Reproduzir os dois casos de P12 em que a prática sozinha encerra o projeto.

### 22 · Reestruturação de Python para dados

- [ ] 22.1 · Aprofundar D01–D04 com contratos escritos, leitura de arquivos imperfeitos, respostas parciais, simulação de API e consultas construídas pelo aluno. Conferir o projeto de retomada com uma página inédita.
- [ ] 22.2 · Desdobrar D05–D08 em práticas progressivas com NumPy, pandas, PyArrow e Polars. Trabalhar índices, tipos, nulos, joins, janelas, fusos e planos. Avaliar cada biblioteca no navegador sob demanda. Manter o kit local testado e identificar onde o aluno precisa executar a biblioteca de fato.
- [ ] 22.3 · Integrar D09–D12 com dois volumes, falhas, correção tardia e publicação diária. Confrontar saída esperada, evidência entregue e reconstrução independente nos três projetos. Reestimar a duração por atividade.

### 23 · Revisão dos outros quatro cursos

- [ ] 23.1 · Em Lógica, conferir a explicação das escolhas e a sequência de reservas. Na oficina introdutória, retirar gradualmente o código pronto até o aluno conseguir escrever o programa e o recado de entrega.
- [ ] 23.2 · Em Fundamentos, preparar a passagem de uma função no navegador para arquivos, módulos, classes e testes no terminal. Pedir que o aluno reproduza e corrija um defeito em código de outra pessoa.
- [ ] 23.3 · Em Engenharia de Dados, revisar os objetivos da etapa 3, as quatro aulas de autoconferência e a autonomia nas 12 áreas. Ampliar os exercícios de Git, SQL, infraestrutura e processamento distribuído. Distinguir simulação e laboratório executado.

### 24 · Integração curricular e aproveitamento de conhecimentos

- [ ] 24.1 · Explicar caminhos para quem nunca programou, para quem já usa Python e para quem chega pela Engenharia de Dados. Conectar diagnósticos, revisões opcionais e equivalências por competência.
- [ ] 24.2 · Retomar um conceito em outro contexto com maior exigência. Testar caminhos com e sem a oficina opcional. Validar o aproveitamento com uma tarefa inédita e manter o histórico por edição.

### 25 · Integração multicurso com contas e progresso

- [ ] 25.1 · Ampliar o ensaio de 12.3 nos emuladores isolados para os cinco cursos. Validar matrícula e progresso por conta, curso e edição contra um catálogo autorizado no servidor. Preservar a decisão de manter PostgreSQL.
- [ ] 25.2 · Exercitar conflitos, sincronização, restauração, exclusão seletiva e perda de confirmação. Verificar que visitante não persiste histórico e que conteúdo privado dos exercícios não entra no resumo. Projetar o consumo antes de qualquer piloto real.

### 26 · Experiência do aluno e Meu aprendizado

- [ ] 26.1 · Facilitar retomada, consulta às entregas, revisão espaçada e escolha do próximo exercício. Mostrar o que foi praticado, o que falta demonstrar e quais evidências sustentam a indicação.
- [ ] 26.2 · Avaliar favoritos, anotações, histórico de laboratórios e modo de leitura. Conferir privacidade, teclado, celular e troca de idioma sem perder o ponto de estudo. Manter a Biblioteca exclusivamente para materiais.

### 27 · Segurança, desempenho, acessibilidade e automação

- [ ] 27.1 · Paginar o Laboratório e limitar a renderização. Medir requisições, bytes, elementos visíveis e tempo em catálogos de 1 a 200 ofertas. Garantir retorno aos filtros e à posição.
- [ ] 27.2 · Ampliar proteção contra HTML dinâmico, lint e revisão de dependências, preservando os hashes dos kits. Preparar o ensaio de CI de 1.3a com isolamento e limite de tempo. Confirmar gratuidade antes de ativar.
- [ ] 27.3 · Repetir testes de teclado, zoom nativo, tecnologias assistivas e compatibilidade dos kits. Registrar separadamente simulação local, teste nativo e observação com participantes.

### 28 · Ferramentas de autoria e contribuição

- [ ] 28.1 · Reduzir a preparação para autores. Declarar ilustrações, links, kits e testes versionados com validação no build. Evitar alterações no núcleo para cada novo curso.
- [ ] 28.2 · Criar prévia de edição, galeria pesquisável, revisão de traduções e relatório de cobertura. Testar a criação e revisão de uma unidade por outro autor, sem instalar o ambiente de infraestrutura.

### 29 · Unificação dos motores

- [ ] 29.1 · Inventariar as 82 oficinas adaptadas. Migrar por família de interação, comparando conteúdo, controles, código, evidências, atalhos, links antigos e tamanho do carregamento nos dois idiomas.
- [ ] 29.2 · Ensaiar migração de histórico, cópia de segurança e reversão. Conferir compatibilidade de rotas e consumidores antes de remover código. A promoção depende de 14.3.

### 30 · Continuidade do PostgreSQL e preparação para produção

- [ ] 30.1 · Em paralelo ao ciclo editorial, ensaiar exportação e restauração local com matrículas fictícias. Conferir chaves, permissões, contagens e isolamento em um PostgreSQL descartável. Registrar alternativas de continuidade sem faturamento.
- [ ] 30.2 · Antes do fim estimado do teste em **27/03/2027**, revisar [o prazo do piloto](tools/architecture/sql-connect/README.md#prazo-do-piloto), a custódia das cópias e o destino das matrículas. Se não houver opção aprovada de custo zero, manter o piloto fechado e o acesso de visitantes.
- [ ] 30.3 · Preparar a decisão de publicação com origem dedicada para contas, recuperação, suporte, privacidade e limites documentados. Manter os critérios H1–H4 e testar a reversão antes da abertura.

## Histórico e critérios · progresso individual, matrículas e continuidade entre dispositivos

**28/12/2026 · em desenvolvimento.** Aulas e laboratórios são abertos. Para personalizar o perfil e salvar progresso, é preciso entrar na conta. A prévia local usa contas fictícias. O [PostgreSQL do SQL Connect](tools/architecture/sql-connect/README.md) foi provisionado no teste Spark sem faturamento. O portal público continua sem acesso ao banco. O projeto mobile permanece fora do escopo.

[Como abrir o portal, simular duas sessões e repetir os testes](tools/architecture/README.md) · [Contrato de dados](ARQUITETURA.md) · [Critérios de aceite](OPERACAO.md)

### F · Progresso no próprio aparelho

- [x] F0 · Documentar arquitetura, isolamento, orçamento, migração, contingência e critérios de abertura.
- [x] F1 · [Manifesto de 86 IDs](docs/grade/edition.js) comum a PT e EN. O [validador](tools/grade.cjs) verifica 66 aulas essenciais e 12 projetos até P12. Oito extensões têm acesso pelo percurso e seis ligações passaram de obrigatórias para recomendadas. Duração editorial com projetos de 3.450 a 6.400 minutos no essencial e 3.670 a 6.800 no completo. Ambos os documentos curriculares foram regenerados.
- [x] F2 · [Resumo por perfil](docs/grade/notebook.js) no IndexedDB, quatro estágios, gravação atômica da pendência e alternativa em memória. Nenhuma abertura de página marca conclusão. O [teste no navegador](tools/sql-web/check-learning.mjs) cobre aula com código, projeto, 86 unidades em dois idiomas, duas instâncias do mesmo perfil, limite de espaço e falta de IndexedDB. Na candidata atual, os rascunhos do visitante ficam na aba.
- [x] F3 · [Backup da conta](docs/progress.js) com prévia das marcações, confirmação, validação de edição e combinação pelo maior estágio. O visitante não tem histórico para importar ou exportar.
- [x] F4 · [Meu aprendizado](docs/grade/learning.js) em PT e EN, com retomada, revisões, totais distintos de aulas, extensões e projetos, três temas e testes de 320 a 1.440 px. A suíte com Chromium verifica acessibilidade automatizada e ausência de contatos externos nesses fluxos.

### G · Integração simulada e segurança

- [x] G0 · [Ensaio SQL local](tools/architecture/check_rls.py) com PostgreSQL 17 e 18, instâncias descartáveis, identidade simulada e isolamento por linha.
- [x] G1 · [Ambiente isolado](tools/architecture/check_stack.py) com namespace de rede limitado ao loopback, diretório temporário e ambiente sem credenciais herdadas. Firebase Auth e Firestore usam apenas `demo-opendataacademy`. PostgREST e PostgreSQL usam emissor e chave efêmeros. Falha de isolamento interrompe o comando.
- [x] G2 · [Regras locais do Firestore](tools/architecture/firestore.rules) com usuário autorizado, outro perfil, visitante e perfil fora do piloto. Testes de leitura, listagem, revisão obsoleta, alteração de geração, tamanhos, chaves, categorias inválidas, retomada 07.03, exclusão, suspensão e bloqueio.
- [x] G2a · [Contrato de matrícula e RLS](tools/architecture/enrollment.test.sql) conferidos pela Data API local. O ensaio verifica a edição e o percurso, repetição, cancelamento antigo, papel não permitido, token expirado, isolamento de contas e tentativa de acessar uma coluna interna adicionada após os grants.
- [x] G3 · [Sessões simuladas](tools/architecture/continuity.mjs) com troca de conta durante o envio, saída e retomada de exclusão interrompida.
- [x] G4 · [Testes de reconciliação](tools/architecture/check-continuity.mjs) em dois dispositivos. Resultado `3200000`, 1.000 ações locais consolidadas, perda de resposta, revisão concorrente, reinício, cota por janela, configuração expirada e modos independentes. A [demonstração](tools/architecture/demo.html) permite repetir o caso sem serviços externos.
- [x] G5 · Revisão local. O simulador de aparelhos usa o mesmo componente de Meu aprendizado com um resumo explícito por perfil fictício. Ao trocar de conta, o painel anterior é removido. A [operação](OPERACAO.md) registra limites de retenção local, CSP, roteiro de recuperação e tráfego medido em seis jornadas. Suíte de conteúdo e testes de navegador em cinco grupos, teste adicional de aprendizado e ensaios de emuladores aprovados. O código servido pelo Pages não contém o simulador nem clientes Firebase ou Supabase. Validação hospedada e política para dados reais continuam em H.

- [x] G6 · [Caso bilíngue da área 11](docs/grade/outage.js), no final de 11.05. O aluno calcula a cota, interpreta uma matrícula sem confirmação e simula recuperação sem repetição indevida. O [teste](tools/sql-web/check-learning.mjs) percorre o cenário nos dois idiomas.

**Situação atual.** F e G concluídos no escopo local. O projeto Spark tem app Web, provedor Google, conector de matrícula e Firestore Standard fechado para clientes. O ensaio técnico de duas contas autorizadas usa uma origem local temporária. O portal público continua sem integração remota. A abertura do piloto segue em H1. Se a solução exigir cobrança, credenciais compartilhadas ou operação inviável, manter a continuidade pelo aparelho e por arquivo.

### H · Ativação opcional, sujeita a decisões explícitas

- [ ] H1 · Após G5, decidir se vale abrir o piloto. Definir responsável, suporte, retenção, privacidade, origem segura, regiões e recuperação dos dois bancos. Registrar aprovação antes de qualquer mudança. Se houver mudança de domínio, tratá-la em entrega própria, com recuperação testada no endereço antigo e sem custo adicional.
- [x] H2.1 · Registrar o app Web Open Data Academy em `opendataacademy`, ativar Google e autorizar `marquesantero.github.io`. O registro de criação da marca confirmou o e-mail de suporte autorizado. Em cópia local do portal, o botão abriu a tela de identificação do Google sem enviar credenciais. Faturamento desligado.
- [x] H2.2 · Firestore Standard nativo `(default)` em `us-central1`. O [verificador administrativo](tools/architecture/verify_pilot.py) confirmou o faturamento desligado, as regras fechadas e a recusa da leitura e listagem anônimas com HTTP 403. Não há liberação de alunos na nuvem.
- [x] H2.3 · Sincronização manual de marcações nos emuladores, via [adaptador Firestore](tools/architecture/sql-connect/progress.mjs). Cada conta tem seu próprio caderno. As marcações começam depois da entrada e independem da matrícula.
- [ ] H2 · Validar sessão completa com conta de ensaio autorizada e regras específicas do piloto, sem abrir acesso geral. Manter o escopo administrativo restrito a `opendataacademy`, com Spark e `billingEnabled=false` antes e depois de cada ação.
- [x] H2a.1 · Criar o serviço SQL Connect `academy` em `us-central1` e iniciar o teste gratuito no projeto `opendataacademy` com faturamento desativado. Sem conectores de cliente.
- [x] H2a.2 · [Prévia local de matrícula](tools/architecture/sql-connect/README.md) em Meu aprendizado, com Auth e SQL Connect emulados e PostgreSQL 18 descartável. `make enrollment-check` cobre convite vencido, acesso negado, isolamento, duplicidade, cancelamento antigo, troca de sessão e resposta perdida. Chromium em PT e EN, três temas e três larguras. A sessão local dura até recarregar a página.
- [x] H2a.3 · Publicar o conector `pilot` e criar a tabela de convites sem alterar matrículas existentes. Consultar, inscrever e cancelar retornaram HTTP 403 sem autenticação. A consulta administrativa confirmou zero convites e zero matrículas.
- [x] H2a.4 · [Recuperação local](tools/architecture/sql-connect/recovery.py) com PostgreSQL 18. Exportar duas matrículas sintéticas, recuperar em banco vazio e validar chaves, datas e rejeição de duplicidades. Convites e permissões ficam fora do arquivo.
- [ ] H2a · Validar as operações de matrícula no SQL Connect com Firebase Auth, isolamento por aluno, autorização por trilha e edição, repetição e cancelamento. Ensaiar a recuperação da instância hospedada e decidir a custódia das cópias antes de aceitar dados reais. Revisar a continuidade antes de 27/03/2027, data estimada de encerramento do teste. Qualquer nova ativação de faturamento exige outra decisão.
- [x] H2.4 · Ensaiar com os emuladores a expiração em 24 horas, o bloqueio total e a troca de conta durante uma leitura. Conferir a versão pública com os 16 testes de navegador, sem ativar acesso remoto.
- [x] H2.5 · [Página local para o ensaio Google](tools/architecture/sql-connect/README.md#ensaio-técnico-com-duas-contas-google). Abertura e cancelamento do login conferidos no Chromium. Nos emuladores, testar a transação de dois convites, revogação, regras por hash, expiração e isolamento. O site público continua independente.
- [x] H2.6a · Em 28/12/2026, duas contas Google verificadas no Spark. Primeira sessão restrita antes do convite. Duas matrículas independentes confirmadas no SQL Connect. O cancelamento da primeira manteve a segunda e preservou a marcação sincronizada no Firestore.
- [x] H2.6b · [Verificação do piloto ativo](tools/architecture/live_pair.py) com 16 casos no simulador das regras publicadas e duas leituras anônimas reais recusadas. Perfis distintos em abas com o mesmo IndexedDB e perda de autorização conferidos nos emuladores.
- [x] H2.6c · Em 28/12/2026, a primeira conta sincronizou apenas 01.01 e a segunda apenas 01.02. As duas revisões permaneceram em 1 após nova sincronização da primeira conta. Revogação confirmada nas duas sessões abertas, com retorno ao perfil de visitante. Dois registros de matrícula e dois de progresso preservados, zero convites. Regras fechadas, servidores de ensaio encerrados, domínio temporário removido e faturamento desligado.
- [x] H2.6d · Melhorar a identificação do perfil de teste, exibir o horário da última conferência e o total de aulas marcadas. Restringir a segunda origem local à identidade escolhida e testar duas abas com armazenamento compartilhado. [Registro do ensaio](OPERACAO.md#ensaio-com-duas-contas-google).
- [x] H2.7a · [Recuperação em um perfil vazio](tools/architecture/sql-connect/README.md#recuperar-em-um-perfil-vazio). Emuladores e Chromium confirmaram renovação da sessão, uma leitura, nenhuma gravação remota e nenhuma operação SQL. Uma marcação feita durante a leitura interrompeu a recuperação sem perder a alteração local.
- [x] H2.7b · [Restauração isolada](tools/architecture/sql-connect/README.md#restaurar-os-dados-de-teste-em-ambiente-isolado) com identificadores fictícios, duas matrículas, dois documentos e 172 posições verificadas. A rede de teste aceita apenas loopback. O processo não restaura convites nem permissões.
- [x] H2.7c · Em 28/12/2026, a recuperação trouxe a 01.01 em um armazenamento separado no mesmo computador, com Google e Firestore reais. A 01.02 do outro perfil não apareceu. Renovação confirmada, duas revisões e horários remotos intactos, zero convites SQL, autorização local retirada e regra fechada restaurada.
- [x] H2.7d · A projeção das duas contas reais foi restaurada em PostgreSQL e Firestore locais sem os identificadores originais. As matrículas e as 172 posições coincidiam. A leitura após o descarte confirmou que os valores e horários das origens permaneceram intactos.
- [x] H2.7e · Exclusão interrompida somente nos emuladores. Retomar após matrícula e documento, barrar a recriação por uma cópia antiga, remover a identidade sintética por último e conferir o outro perfil.
- [x] H2.7f · [Perfil no cabeçalho](docs/profile.js) em PT e EN. O visitante acessa aulas e laboratórios sem criar perfil, histórico ou backup. A conta permite retomar aulas e gerenciar marcações, matrícula e cópias.
- [x] H2.7g · [Apelido e avatar](tools/architecture/sql-connect/preferences.mjs) no Firestore emulado. Conferidos dois navegadores independentes, contas diferentes, acesso negado, edição concorrente, resposta perdida e falha de conexão. Os testes não usaram contas reais.
- [x] H2.7h · [Portabilidade individual](tools/architecture/sql-connect/portability.py) e exclusão em três pontos de interrupção com apelidos e avatares fictícios. Verificados isolamento, bloqueio de cópia antiga e distinção entre dado ausente e consulta negada. O Chromium mediu as chamadas de perfil e progresso nos emuladores. A [projeção de consumo](tools/architecture/check-budget.mjs) roda em `make check`. O consumo real continua em V11.
- [x] H2.8a · [Recuperação interrompida no Chromium](tools/architecture/sql-connect/sync-browser.mjs). Resposta descartada após leitura, nenhuma marcação parcial, limite preservado ao recarregar e recuperação concluída após o intervalo simulado. Sem gravação remota ou chamada ao SQL Connect.
- [x] H2.8b · [Sincronização por aula](docs/grade/learning.js). A seta no avatar indica pendências e o menu informa quantas etapas faltam. A própria aula permite enviar as marcações. Verificada uma segunda aula iniciada durante o envio da primeira, com retomada em outro navegador, teclado, toque simulado, três temas e PT/EN.
- [x] H2.8c · [Preparação do Android por USB](tools/architecture/sql-connect/README.md#computador-e-android-por-usb). O comando `make device-link` usa a prévia fictícia em 19376. Testes com ADB simulado cobrem interrupção, aparelho sem autorização, porta ocupada e destino incorreto.
- [x] H2.8d · A prévia abriu no Chrome de um Samsung físico pela porta 19376. Confirmados USB, autorização de depuração, acesso à página inicial e presença do menu de conta. O ADB local inicia mesmo quando o serviço ainda está desligado. A abertura da página não valida o envio entre aparelhos.
- [x] H2.8e · [Sincronização entre computador e Samsung por USB](OPERACAO.md#resultado-em-dois-aparelhos). Em 28/12/2026, a conta fictícia mostrou o mesmo apelido e avatar nos dois aparelhos. A aula 01.02 chegou do Chrome no Android ao computador. A 01.01 foi acrescentada no computador. O Samsung Internet recuperou as duas como iniciadas. O perfil sem convite não exibiu as marcações. Conexões temporárias encerradas.
- [x] H2.8f · [Encerramento do acesso USB](OPERACAO.md#interrupção-antes-do-login-no-android). Em 28/12/2026, a desconexão do Samsung antes do login fechou a janela real de leitura. Verificados bloqueio do Firestore, remoção do domínio temporário, duas matrículas preservadas, zero convites, progresso inalterado e faturamento desligado. A rotina ganhou conferências automáticas após perda de conexão, validadas localmente.
- [x] H2.8g · [Recuperação no Android com conta real](OPERACAO.md#recuperação-no-android-com-conta-real). Em 28/12/2026, o Chrome do Samsung recuperou do Firestore apenas a aula 01.02, iniciada no computador. A 01.01 da outra conta permaneceu como “Ainda não comecei”. Acesso temporário encerrado e dados das duas contas preservados.
- [x] H2.8h · [Perfil em dois aparelhos com contas reais](OPERACAO.md#perfil-e-progresso-entre-aparelhos-com-contas-reais). Em 28/12/2026, o Samsung recebeu o apelido e o avatar salvos pelo computador. A edição feita no celular apareceu ao entrar novamente no computador. Uma segunda conta manteve seu próprio perfil em outra aba. A saída de uma conta preservou a outra sessão.
- [x] H2.8i · [Sincronização bidirecional com contas reais](OPERACAO.md#perfil-e-progresso-entre-aparelhos-com-contas-reais). Em 28/12/2026, a aula 01.03 foi do computador para o Samsung e a 01.04 voltou do Samsung para o computador. A 01.02 foi preservada. A 01.01 continuou exclusiva da conta de controle. O intervalo de 15 minutos permaneceu válido após nova entrada.
- [x] H2.8j · [Conflito de perfil em aparelhos físicos](OPERACAO.md#edições-concorrentes-e-perda-de-confirmação). A gravação antiga foi recusada. O computador exibiu o aviso de conflito e recuperou o avatar salvo no Samsung ao cancelar a edição. A preferência original foi restaurada.
- [x] H2.8k · [Retomada após perder a confirmação de gravação](OPERACAO.md#edições-concorrentes-e-perda-de-confirmação). O Firestore real aceitou a revisão 5. A prévia descartou a confirmação. Na tentativa seguinte, o computador recuperou a 01.06, manteve a 01.05 e enviou o P01. Revisões finais 6 e 1, com acesso remoto fechado.
- [ ] H2.8l · Repetir a [colisão de gravações de progresso](tools/architecture/sql-connect/README.md#gravações-concorrentes-e-perda-de-confirmação) em dois aparelhos físicos. Confirmar a pausa no celular antes de enviar pelo computador. Os testes locais já cobrem marcações duplicadas e distintas.
- [x] H2.8m · A prévia privada verifica localmente se a aba pertence à janela atual antes de enviar operações aos bancos. Os testes com respostas fictícias cobrem aba antiga e servidor indisponível.
- [x] H2.8n · [Interrupção controlada da recuperação](tools/architecture/sql-connect/README.md#ensaio-de-interrupção-após-a-leitura). Nos emuladores, uma resposta foi descartada antes da escrita local. Recarregar a aba preservou o intervalo e a segunda leitura recuperou as marcações sem escrita remota.
- [ ] H2.8 · Confirmar a recuperação interrompida em um aparelho físico com perfil vazio. Conferir retenção e exclusão de uma conta de teste dedicada com autorização específica. Este ensaio não encerra V11.
- [x] H2.9a · [Escolha de login local](tools/architecture/sql-connect/README.md#outras-formas-de-entrar) em PT e EN nos três temas. Em `make auth-check`, Google e Microsoft compartilham uma identidade fictícia já vinculada. O teste cobre retomada do perfil e progresso em outro navegador, isolamento do GitHub, cadastro, confirmação, reenvio e recuperação de senha com e-mail simulado. PostgreSQL e Firestore continuam separados por usuário.
- [ ] H2.9b · Validar com contas reais os novos métodos, consentimento, entrega das mensagens e tratamento de endereço ausente ou já utilizado. Exigir vínculo explícito entre métodos, testar cancelamento e revisar cotas e políticas de acesso antes de liberar o piloto. Sem alteração no site público.
- [x] H2.9c · [Revisão dos textos da interface](docs/guia-editorial.md#textos-da-interface) em português e inglês. Revisados navegação, busca, conta, matrícula, sincronização, backup, mensagens e controles das 12 áreas. Testes locais no Chromium passaram nos três temas, incluindo a importação de um backup com uma etapa e a recusa de arquivo inválido. A revisão de linguagem com alunos continua pendente.
- [x] H2.9d · [Janela de login](tools/architecture/sql-connect/auth-dialog.mjs) com e-mail em destaque, Google, Microsoft e GitHub na mesma linha e acesso como visitante. O [teste local](tools/architecture/sql-connect/auth-browser.mjs) verifica os nomes acessíveis em PT e EN, logos carregados, teclado, contraste e a disposição das opções nos três temas, incluindo 320 × 568 e 640 × 360. A validação com provedores reais continua em H2.9b.
- [x] H2.9e · [Progresso automático](docs/grade/learning.js) para contas autorizadas nas 12 áreas. A leitura e a prática registram o avanço. As verificações dos exercícios e os critérios de entrega determinam a conclusão. Atividades sem correção automática permitem concluir na última etapa. O [teste de aprendizado](tools/sql-web/check-learning.mjs) percorreu 86 unidades em PT e EN. O [teste de P12](tools/sql-web/check-product.mjs) distingue rascunho de entrega pronta para revisão. A qualidade dos textos continua sujeita à revisão humana.
- [x] H2.9f · [Sincronização em segundo plano](tools/architecture/sql-connect/autosave.mjs) validada localmente. O caderno agrupa alterações, recupera o resumo ao entrar e respeita quatro tentativas por perfil em 24 horas e o intervalo de 15 minutos. Os testes cobrem perda de rede, retomada, duas contas, outro navegador, edição durante envio, conflitos, expiração e encerramento. A recuperação isolada e o ensaio de colisão continuam com controles próprios.
- [ ] H2.9g · Conferir a sincronização automática em dois aparelhos físicos com contas autorizadas e observar se os alunos distinguem “Salvo neste aparelho” de “Progresso salvo”. As verificações parciais e os rascunhos continuam locais. Nenhum histórico de navegação é enviado.
- [x] H3a · [Conferência local dos registros de V11](tools/architecture/firestore/README.md#conferência-local-do-diário-v11) com cenários sintéticos, sete datas consecutivas, encerramento diário, prazo do teste SQL e maior consumo observado ou projetado. Nenhuma janela foi aberta por esta etapa.
- [ ] H3 · Após H2 e H2a, executar [V11](tools/architecture/firestore/README.md) com até cinco contas de teste por sete dias, renovação diária e acesso aos dois bancos restrito. Validar token, renovação e isolamento reais. Comparar uso real e projetado. Ensaiar suspensão, recuperação e exclusão. Encerrar o piloto com ambos os serviços em `off` até nova decisão.
- [ ] H4 · Somente com V11 aprovado, decidir sobre ampliação em grupos. Exigir consumo projetado inferior a 50% de cada franquia do Firestore e do SQL Connect, conferir Auth e Pages e reavaliar antes de cada expansão. Aplicar as faixas de 50%, 70% e 85% do [guia de operação](OPERACAO.md). Se o custo zero deixar de ser sustentável, manter a continuidade por arquivo e executar o plano de encerramento.

O projeto mobile permanece fora de todas as etapas, inclusive verificações, testes negativos e recuperação. Não há migração para Blaze prevista. Login com GitHub e relatórios agregados são decisões posteriores, sem dependência para F, G ou H.

## Entregas anteriores · revisões técnica e pedagógica

Base inicial `dca5e92`.

- [x] A1 · Makefile, tools/browser.py e workflows de PR, publicação e APIs. Runtimes conferidos com duas distribuições do Node 22.22.1. O SQL usa SHA-256 do WebAssembly descompactado para separar o conteúdo da variação do gzip.
- [x] A2 · LICENSE, Dependabot e make kits. Doze pacotes regenerados e conferidos.
- [x] B1 · Política de conteúdo, foco e busca. check-portal passa com três temas, dados de CSV e navegação por teclado.
- [x] B2 · Cópia das marcações da conta e carregamento de oficinas sob demanda. A página inicial preserva o farol.
- [x] C1 · Seis práticas Python e quatro SQL. check-study executa as respostas nos dois idiomas.
- [x] C2 · Doze diagnósticos, seis atalhos, 61 referências e estimativas editoriais por aula e projeto.
- [x] D1 · Dezesseis cenários nos quatro projetos de fechamento de bloco e retomada após três dias.
- [x] D2 · Caso LGPD, capturas públicas e kit local. SQLite confirmou rollback e replay. Spark local somou 2400. dbt passou nos quatro passos e bloqueou o conflito.
- [x] D3 · Giro no P12. check-field reproduziu a falha inicial, a solução e a entrega dos dois idiomas.
- [x] E1 · Ficha para impressão e respostas comentadas na grade. [Protocolo de piloto](PILOTO.md) preparado.
- [x] E2 · Validação local integrada em cinco grupos de navegador, incluindo a investigação das 8h17. Exercícios do IBGE e do Banco Mundial verificados com dados públicos e cópias locais.

## Publicação

- [x] A versão para visitantes anterior a este ciclo foi publicada no [domínio da Intentus](https://opendata.intentus.dev/) a partir da mesma árvore de arquivos do PR 13. O certificado foi validado e as páginas de entrada e de aprendizagem abriram em PT e EN. As melhorias deste ciclo permanecem locais até nova publicação.

- [x] Preparar a [candidata para visitantes](https://marquesantero.github.io/opendata/rc/#/pt/home) separada da raiz estável. Conferir os arquivos do Git, a política de conexão, os caminhos relativos, a troca de origem e os kits em PT e EN.
- [x] Exercitar a [continuidade sem SQL](tools/architecture/sql-connect/README.md#ensaio-sem-postgresql) nos emuladores. Testar duas sessões, bloqueio de conta sem convite e falha de rede. Conferir a janela privada também depois da renovação do token.
- [ ] Avaliar a candidata com participantes, testar a navegação assistida com alunos e decidir a promoção. O piloto de contas continua sujeito a H1–H4.

[![CI e publicação da main](https://github.com/marquesantero/opendata/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/marquesantero/opendata/actions/workflows/pages.yml?query=branch%3Amain)

O indicador acompanha a última execução da main. [Histórico dos deploys](https://github.com/marquesantero/opendata/deployments) · [Abrir a grade publicada](https://marquesantero.github.io/opendata/#/pt/grade)

## Acompanhar depois da entrega

- [ ] Observar um iniciante, um analista e um profissional experiente. Registrar ajuda solicitada, tempo e resultado em outro dia, com consentimento.
- [ ] Ajustar a duração editorial e a sequência com base nas observações. Registrar tamanho da amostra, faixa e edição.
- [ ] Medir demanda por indexação individual, tecnologias adicionais e materiais de turma antes de expandir.


## Próximas decisões de engenharia

- [x] Reutilizar os motores públicos de Python e SQL em outra aba com validação de integridade. A [medição local](OPERACAO.md) confirmou zero bytes transferidos na repetição. O orçamento continua considerando uma sessão sem cache.
- [x] Carregar aulas por área e atender à busca com um índice bilíngue. Testar as 12 entradas diretas, os 86 destinos, pedidos simultâneos e os kits fora do projeto final.
- [x] Ampliar a [prática Giro](docs/field/PT.md) com offsets independentes, falha após o commit, replay, dependências entre tarefas, reconciliação por chave e autorização de leitura no SQLite. Guias e testes em português e inglês.
- [x] [Plantão na Giro](docs/field/PT.md#plantão-na-giro--quando-um-servidor-cai) nos projetos 07, 09, 11 e 12. Três servidores NATS JetStream com replicação, consumidores independentes, orquestração Dagster, PostgreSQL descartável e sete verificações de autorização por cenário. Executados o fluxo normal, a queda do líder com falha após o commit, a perda de maioria, o conflito de versão e a divergência por chave. Repetido pelo ZIP baixado do portal em ambiente novo.
- [x] Conferir no navegador um relatório real do cluster ou um JSON importado localmente. Cinco perguntas com feedback em português e inglês, três temas e verificação de contraste.
- [x] [Giro · do Kafka à publicação](docs/field/porto/PT.md) em P05, P06, P07, P10, P11 e P12. Kafka com três brokers, retry do Airflow após escrita S3, dois executores Spark, Parquet conferido em dois Jobs no K3s. O lote aprovado substituiu o ponteiro e a divergência por viagem manteve o anterior. Dois relatórios no navegador, kit PT/EN e validação local sem nuvem.
- [x] [Incidente no Spark e publicação concorrente](docs/field/porto/PT.md#incidente--um-worker-cai-e-dois-processos-tentam-publicar). O modo `incident` derruba um worker durante a leitura, inicia outro e mede os eventos relidos. Dois processos usam o mesmo ETag com `If-Match` no S3 local. O relatório exige um HTTP 200, um 412 e a conferência do objeto publicado. A atividade aceita a perda de qualquer uma das duas partições e a vitória de qualquer um dos escritores.
- [x] [P07 · Três ciclos do Airflow](docs/field/porto/PT.md#p07--três-ciclos-do-airflow). O modo `continuous` confere três execuções reais de `@continuous` sem sobreposição. O Kafka entrega seis eventos, nenhum e depois dois. O S3 preserva o estado no ciclo vazio. A correção de B8 reduz a prévia de R$ 24,00 para R$ 21,50.
- [x] [P09 · Identidade federada e RBAC](docs/field/porto/PT.md#p09--acesso-ao-extrato-no-kubernetes). O modo `identity` verifica quatro respostas reais da API K3s com um emissor OIDC de teste, identidades sintéticas e tokens descartáveis. A leitura específica retorna 200, a listagem e a leitura pelo visitante retornam 403 e a audiência incorreta retorna 401. O login interativo e a renovação ficam fora do ensaio.
- [x] [P07 · Retomar após a falha](docs/field/porto/PT.md#p07--retomar-após-a-falha). O modo `recovery` interrompe o processo após a gravação do checkpoint e antes do commit no Kafka. O retry reconstrói as viagens com oito eventos, rejeita uma cópia com o mesmo total e valores trocados e confirma apenas P1. O cliente S3 registrou uma gravação na primeira tentativa e zero no retry. Seis testes adicionais bloqueiam o commit em condições inseguras.
- [x] [Orca e Edge em PT e EN](OPERACAO.md#teclado-e-leitor-de-tela). Conferir a abertura da busca e o retorno do foco. A busca vazia deixou de anunciar os 42 resultados de uma vez.
- [ ] Ampliar a validação com outros leitores de tela e participantes. Avaliar as respostas abertas em duplas.
- [ ] Revisar as dependências compartilhadas entre enunciados e dados do caso a cada troca de edição. Manter resultados de referência calculados de forma independente.
