# Motor de cursos do Open Data

Plano de reestruturação · 28/12/2026 · [Roadmap](ROADMAP.md) · [Pesquisa de produto](docs/oferta-de-cursos.md) · [Arquitetura de contas](ARQUITETURA.md)

A edição 2026.12 reúne cinco cursos em português e inglês. Depois de duas rodadas de revisão editorial, o responsável pelo projeto solicitou a publicação para visitantes. O estado `published` indica a disponibilidade do material. A validação com alunos e o piloto de contas seguem separados. Consulte a [prévia local](tools/courses/README.md) e o [roteiro de publicação](OPERACAO.md).

## O que muda para quem ensina e para quem estuda

Uma pessoa que ensina SQL escreve o enunciado, fornece dados, pensa nos erros mais prováveis e define como conferir a resposta. A plataforma oferece editor, execução isolada, dicas, acessibilidade e navegação. Se a aula precisar de um tipo novo de interação, o componente entra na biblioteca após revisão técnica. O próximo autor poderá usá-lo sem copiar a interface.

Quem estuda pode abrir uma aula por link, mudar de idioma e experimentar sem cadastro. O visitante não tem histórico permanente. A prévia de autoria permite testar a retomada por curso e edição com perfis fictícios no IndexedDB local. Cada nova aba começa como visitante. Nenhuma atividade de demonstração substitui uma conclusão na grade.

## Desenho e responsabilidades

1. **Autoria em Git.** Cada edição tem manifesto, Markdown por idioma, definições de atividades e materiais. JSON é o formato estruturado inicial para ler com as ferramentas já instaladas. Manter exemplos executáveis próximos do conteúdo. A tradução compartilha identidade, casos de teste e critérios.
2. **Compilação local e CI.** Validar identificadores, sequência, pré-requisitos, traduções, tipos permitidos e respostas. Gerar catálogo resumido por idioma, índice por curso e edição, e arquivos pequenos para cada aula. Impedir publicação de rascunhos. Uma falha de validação interrompe a montagem. Os artefatos gerados são descartáveis.
3. **Framework do Open Data.** O carregador lê o catálogo, o índice escolhido e a aula solicitada. O registro associa tipos conhecidos a componentes revisados. Cada componente recebe conteúdo, idioma, estado isolado e um sinal para encerrar o trabalho na saída. A página controla foco, mensagens, navegação e cancelamento. O componente desconhece banco, autenticação e regras de matrícula.
4. **Execução.** Reutilizar os interpretadores, workers e política de segurança do portal. Um interpretador só é necessário quando o aluno executa código. Dados, código e saídas ficam no navegador. Arquivos fornecidos pelo aluno não entram em logs, progresso ou backups. O material estático e seus gabaritos são públicos e servem para estudo. Uma prova certificadora exigiria um projeto de avaliação separado.
5. **Publicação.** A prévia nasce fora de docs e usa servidor exclusivo de loopback. O empacotador de Pages e do Hosting usa a mesma saída estática revisada. Sem servidor de conteúdo, banco para aulas, contratação de serviços ou uso do projeto mobile. Monitorar tamanho transferido, minutos de CI, armazenamento e cotas antes de publicar. Manter os links existentes em PT e EN.
6. **Dados do aluno.** O PostgreSQL segue responsável pela matrícula. Firestore guarda perfil e progresso segregado por curso e edição. A autenticação identifica o aluno. Integrar apenas depois de testar offline e em emuladores. O conteúdo público funciona mesmo com a camada de conta desligada.

## Biblioteca e experiência

Cada recurso novo precisa de um objetivo pedagógico, de uma resposta perceptível à ação do aluno e de uma alternativa acessível. Distinguir cálculo incorreto de decisão incorreta. Uma dica deve ajudar a tentar novamente. Sempre que a resposta depender de uma cor ou de um movimento, incluir também informação em texto.

- **Leitura e orientação.** Texto, títulos, destaque, explicação sob demanda. Depois, glossário contextual, comparação de versões, roteiro narrado com transcrição, linha do tempo e leitura guiada de código.
- **Descoberta.** Recibo interativo, tabela ordenável, filtros e totais. Depois, exploração de arquivos, perfil de colunas, distribuição, variação de amostra, editor de dados, gráficos ligados à tabela e comparação antes/depois.
- **Raciocínio.** Escolha com feedback específico, resposta numérica e ordenação por teclado. Depois, associação, classificação, previsão antes da execução, múltipla seleção, revisão espaçada e questões com valores alternativos.
- **Programação.** Python e SQL executados no navegador. Evoluir para editor com realce, testes com outros dados, múltiplos arquivos, diffs, planos de execução, depuração guiada, Git simulado e terminal restrito. Validar resultados e efeitos observáveis em vez de exigir uma única grafia do código.
- **Sistemas.** Reaproveitar simulações existentes. Extrair primeiro uma operação de ingestão com replay. Seguir com DAG e dependências, fila e partições, checkpoint, schema drift, permissões, linhagem, custo e latência. Incluir opção leve e relatórios de execuções locais. Serviços reais continuam opcionais e explícitos.
- **Decisão e entrega.** Incidente com caminhos alternativos, análise de evidências, projeto com entregáveis, rubrica, comparação comentada e revisão humana. Uma conferência automática não avalia uma justificativa livre.

Cada família deve ter uma amostra pequena, testes em PT e EN, temas claro, escuro e rosa, teclado, foco e leitura a 320 px. Testar zoom, movimento reduzido e leitores de tela. O teste automatizado de acessibilidade complementa a verificação manual. Componentes especializados podem ter visual próprio. Não duplicar um interpretador ou uma oficina inteira para trocar o enunciado.

## Regras de domínio para a integração

- O identificador de conteúdo é curso + edição + unidade + atividade. Para estado pessoal, acrescentar o perfil. Usar chaves estruturadas, sem depender do título ou da posição na tela. A versão do formato de backup é independente da edição pedagógica. Rascunhos em idiomas com código inicial diferente devem ficar separados. Um acerto pertence à mesma unidade em ambos os idiomas.
- Busca, catálogo, descrição, troca de idioma, abertura de referência e download não movem a retomada. Começar a trabalhar, retomar explicitamente uma atividade ou realizar uma tentativa atualiza o curso mais recente e seu marcador. Uma revisão de conteúdo concluído não rebaixa a conclusão. Um erro técnico não equivale a resposta errada.
- Laboratório avulso permite praticar. Apenas um vínculo explícito com uma unidade e seus critérios pode conceder conclusão. Trilha curta é um atalho. Compartilhar uma atividade não transfere crédito automaticamente. Futuras equivalências exigem regra versionada e evidência compatível.
- Em Engenharia de Dados, o percurso essencial soma 66 aulas e 12 projetos. As oito extensões ficam à parte. Conferência automática, entrega e revisão humana são estados diferentes. Na migração, ajustar o denominador do menu de perfil e testar os três contadores. Preservar a data e a edição de conclusões anteriores.
- Correção editorial compatível mantém IDs e critérios. Mudança de objetivo, evidência exigida ou estrutura incompatível gera nova edição. Congelar a anterior, mapear equivalências e solicitar escolha antes de transferir avanço. Validar todo o backup antes de gravar. Aceitar o formato anterior exclusivamente para a edição compatível de Engenharia de Dados.
- Cancelar matrícula, excluir o progresso de um curso e encerrar conta são ações diferentes. Manter a política atual de separação entre matrícula e progresso até decidir o acesso remoto. Especificar retenção, exclusão, privacidade e suporte antes de abrir contas. Verificar conflitos, falha de rede, revogação e restauração nos emuladores. Nunca ampliar uma regra real de acesso para viabilizar a prévia.

## Migração reversível

**9 · Contratos e amostra.** Criar a biblioteca com uma experiência visual e dois exercícios executáveis. Compilar separadamente e verificar que abrir a primeira prática não baixa as demais. Simular identificadores repetidos e conteúdo inválido. A amostra tem recortes das aulas e não representa a grade completa.

**10 · Autoria e qualidade.** Acrescentar ferramenta de criação de unidade, diagnósticos com localização, inventário gerado de componentes, revisão técnica e pedagógica via PR, proveniência e licença de materiais. Criar perfis de teste por família. Separar rascunho, revisão e publicação, com teste de exclusão de inéditos. Avaliar um editor visual só após validar o formato com autores.

**11 · Equivalência pedagógica.** Migrar integralmente 01.01, 02.01, 03.01 e um caso complexo de ingestão, nessa ordem. Comparar objetivos, verificações, erros, dicas, arquivos, rubricas, links e atalhos nas duas línguas. Executar lado a lado no navegador. Para cada unidade manter rota original como fallback até aprovação. Reusar o caso Farol e manter os 12 projetos conectados.

**12 · Conta e retomada.** Extrair critérios do caderno atual. Criar adaptador de progresso por conta, curso e edição. Testar duas edições, dois cursos com a mesma unidade, duas contas, duas abas, backup, revisão, indisponibilidade e exclusão isolada. Em seguida simular SQL Connect e Firestore com limites de leitura e gravação. As pendências de contas do roadmap permanecem independentes desta etapa.

**13 · Descoberta e navegação.** Ligar a página inicial, Cursos, Meu aprendizado, busca por tipo e curso, trilhas, Laboratório e Biblioteca ao índice. Preservar links antigos e referências dos notebooks. Na abertura do Laboratório carregar resumos e montar apenas a prática escolhida. Medir por rota e verificar que duplicar o número de cursos não carrega suas aulas.

**14 · Conversão e publicação.** Migrar as áreas em lotes com evidência de equivalência. Repetir as verificações da candidata, orçamento e observações com participantes antes da promoção. Voltar à versão estática anterior ou restaurar o adaptador da unidade se falhar. Não reescrever históricos no rollback. Retirar código duplicado somente após conferir todos os consumidores.

**15 · Nova oferta.** Exigir objetivo independente, dados, projeto, critérios e responsável editorial. Validar com uma segunda autoria sem editar o núcleo. Nenhuma oferta fictícia no catálogo público. Reavaliar filtros e formações quando houver demanda observada.

## Conversão das 12 áreas

A ficha da edição 2026.12 abre na área da última atividade. Quem chega pela primeira vez vê os fundamentos. São 66 aulas essenciais, 12 projetos e oito aulas opcionais. As estimativas de tempo da ficha somam os intervalos da grade, incluindo as opcionais. A conciliação X01 é uma prática extra. Seu histórico continua identificado por `extra-reconciliation`. P01 identifica o projeto de entregas desde a primeira posição reservada a projetos no caderno original.

As 87 unidades usam o mesmo motor. Para alterar uma explicação, abra a pasta da unidade em [Engenharia de Dados](courses/data-engineering/2026.12). A posição dos títulos, parágrafos e marcadores nos dois arquivos Markdown define o ritmo da aula. O arquivo `blocks.json` associa cada marcador à atividade correspondente.

- O [compilador da grade](tools/courses/syllabus.mjs) resolve requisitos, títulos, duração e critérios. A área 01 dispensa os dois ambientes de execução. A área 02 carrega o interpretador quando o aluno executa o programa. As áreas 03 e 04 usam o DuckDB no navegador. A área 05 combina arquivos, Python, SQL e simulações de ingestão.
- Nas áreas 06 a 12, o [compilador](tools/courses/engineering.mjs) associa cada etapa a dados e verificadores cadastrados. O [componente da aula](framework/components/engineering.mjs) carrega o simulador da área sob demanda. Os arquivos do curso não escolhem scripts nem endereços de execução.
- Cada oficina tem quatro etapas. A posição e os acertos são independentes. A navegação nunca concede aprovação. Nas atividades abertas sem verificador, o aluno compara a resposta com os critérios antes de registrar a própria revisão. Os exercícios de entrega continuam sujeitos a avaliação humana quando prevista.
- Os perfis fictícios recuperam a posição, os acertos e os rascunhos de código compatíveis por idioma. Os controles de simulação e as anotações avulsas podem durar apenas durante a sessão. Use os botões de download para guardar as entregas. O checkpoint do laboratório de ingestão fica separado por perfil, edição, curso e moeda. Apagar o histórico dessa edição também remove esses checkpoints. O backup de progresso não inclui os arquivos importados.

### Como conferir a conversão

Execute `make course-check` e `make lint-all check` na raiz. Nas áreas 06 a 12, a [verificação de conteúdo](tools/courses/check-engineering.mjs) compara as duas versões de cada atividade com os casos de referência. O [percurso no navegador](tools/sql-web/course-workshops.mjs) abre todas as etapas pelo motor, confere os editores, os painéis, os arquivos e a navegação e recusa chamadas à interface anterior. O [ensaio com o editor completo](tools/sql-web/course-rehearsal.mjs) executa Python e SQL, troca de perfil, abre a bancada de ingestão, simula a falta de um módulo, tenta novamente na mesma rota e confere o histórico após a recuperação. Também envia uma resposta incorreta nos 12 projetos para testar o link de revisão, abre as práticas leves P05 a P12 e verifica o ZIP gerado na entrega final. O compilador compara os 12 ZIPs de P07 a P12 com as cópias de origem.

Para a área 02, o [teste de conteúdo](tools/courses/check-programming.mjs) compara as 24 etapas migradas com a referência. O [teste no navegador](tools/sql-web/course-programming.mjs) percorre a simulação de Git, executa os programas nas duas línguas e confere a entrega do projeto no Python local. A compilação ainda lê os dados e verificadores em `docs/python/lessons.js`. O navegador recebe os arquivos e testes da aula junto com os blocos, sem a interface anterior.

Na área 03, a [conferência de conteúdo](tools/courses/check-queries.mjs) cobre as 32 etapas migradas. O [teste das aulas e do P03](tools/sql-web/course-queries.mjs) executa consultas com o DuckDB, alterna as duas sessões e reproduz a entrega a partir dos arquivos baixados. O [teste dos laboratórios](tools/sql-web/course-sql-labs.mjs) verifica a importação de arquivos e as práticas do IBGE e do Banco Mundial. A compilação ainda lê a preparação da base, os verificadores e as fontes públicas em `docs/sql/`. As áreas 05 a 12 ainda usam partes da interface SQL de referência.

Na área 04, o [compilador de Modelagem](tools/courses/modeling.mjs) usa os dados de `docs/model/lessons.js` e a ilustração de `docs/assets/model.js`. As interações são nativas. O [teste de conteúdo](tools/courses/check-modeling.mjs) compara as 28 etapas com a referência. O [teste no navegador](tools/sql-web/course-modeling.mjs) percorre os cenários, testa o laboratório com as views do modelo e executa o SQL baixado no P04. As definições de vendas e caixa da aula 04.01 podem iniciar o projeto no mesmo perfil e idioma. Rascunhos já existentes no projeto têm prioridade. A separação das fontes compartilhadas está prevista na etapa 31.7.

Na área 05, o [compilador de Ingestão](tools/courses/ingestion.mjs) separa os dados e verificadores dos textos das aulas. O [teste de conteúdo](tools/courses/check-ingestion.mjs) compara cada etapa com a referência. O [teste das aulas](tools/sql-web/course-ingestion.mjs) executa as soluções no navegador e verifica os resultados, o progresso e as anotações. Para testar a API sem depender da rede, ele interrompe a requisição e retoma a prática com a cópia local. O [teste da bancada e do P05](tools/sql-web/course-ingest-files.mjs) inclui gravação abortada, duas abas no mesmo perfil, reprocessamento, auditoria, cenários de revisão e downloads dos kits. O [fluxo de entrega](tools/sql-web/migration.mjs) acompanha o relatório desde a queda até a exportação.

A partir do P05, as [práticas complementares](framework/engineering/practice.mjs) incluem o percurso leve e os kits locais. Os [testes dos projetos](tools/sql-web/course-projects.mjs) conferem como mudanças no cenário alteram as evidências de entrega. O [teste dos editores](tools/sql-web/course-engineering.mjs) executa as soluções de Python e SQL em português e inglês.

Para reproduzir o pacote de visitante, indique uma pasta nova fora de `docs/` com `node tools/courses/build.mjs /tmp/open-data-ensaio --rehearsal`. O ensaio local ocupa cerca de 34 MB, dos quais 30 MB correspondem aos dois ambientes de execução. Os testes de navegação bloqueiam requisições externas. As consultas opcionais ao IBGE e ao Banco Mundial dependem de uma ação do aluno. O pacote de ensaio não deve ser publicado. A opção `--public` exige a publicação explícita da edição, das unidades e dos recursos.

A [comparação das aulas convertidas](tools/sql-web/equivalence.mjs) também confere enunciados, alternativas e respostas da 01.02. O [teste do pacote público](tools/sql-web/course-navigation.mjs) troca o tipo dos códigos, a unidade do preço e a composição da chave. Ele verifica os valores, o botão de reinício e a passagem para a próxima aula.

A [verificação de Fundamentos](tools/sql-web/course-orders.mjs) abre as aulas 01.03 a 01.06 e o P01 em português e inglês. Os blocos `ratio`, `waits` e `orders` mostram proporções, distribuição de esperas e decisões sobre pedidos. A [compilação](tools/courses/foundations-data.mjs) lê o mesmo CSV que o aluno recebe e prepara os 12 cenários de revisão. O navegador calcula as taxas e aplica a simulação a uma cópia. A [ficha](framework/components/orders.mjs) inclui as respostas do aluno mesmo quando estão incompletas. Baixe-a antes de sair como visitante. Na prévia com perfis fictícios, o motor separa os rascunhos por idioma e registra a aprovação no projeto depois de verificar os números e a presença das duas justificativas. O aluno avalia a qualidade da redação com a ajuda dos exemplos.

Se uma oficina falhar ao carregar, **Tentar novamente** recarrega o endereço atual. Rascunhos em memória podem se perder ao recarregar. Os [testes de navegador](tools/browser.py) usam uma compilação temporária. O [piloto de contas](tools/architecture/course_site.py) usa a mesma entrada e instala o [adaptador de sessão](tools/architecture/sql-connect/driver.mjs) antes da navegação. Só o piloto inclui o SDK de autenticação. O [roteiro de publicação](OPERACAO.md#publicação-para-visitantes--edição-202612) explica como conferir o pacote antes de distribuir.

## Ensaio local de progresso

O [caderno](framework/progress.mjs) usa uma chave composta de perfil, curso e edição no IndexedDB. A unidade contém acertos identificados pelo código da atividade e rascunhos separados por idioma. O marcador guarda a unidade e a atividade. A listagem de outros cursos usa um índice compacto gravado na mesma transação. Abrir uma aula, trocar o idioma e consultar exemplos não cria um acerto. O lembrete pode ser removido sem apagar a conclusão.

- A primeira conclusão conserva sua data. No formato anterior, a data de conclusão não existia e continua ausente. O P05 deixa a entrega preparada para revisão humana. Os resultados do laboratório precisam ser reproduzidos para gerar as evidências em outra sessão.
- O backup contém uma edição por arquivo e não leva o identificador do perfil. A pessoa escolhe em qual perfil restaurar. A interface pede confirmação para substituir a cópia local. A validação rejeita estruturas, atividades, tipos e datas incompatíveis antes de gravar. Limite de 2 MiB por arquivo. O backup não constitui prova de conclusão.
- Se a revisão em disco mudar, a segunda aba mantém seu trabalho em memória. Ela pode baixar a cópia antes de usar a versão salva. A exclusão remove o conteúdo e o marcador e mantém somente um identificador aleatório de revisão sob a chave composta para impedir que uma aba desatualizada recrie o histórico.
- Os perfis fictícios ficam no mesmo navegador. Qualquer pessoa com acesso a essa prévia local pode selecioná-los. Não usar informações pessoais. Após recarregar, a página volta ao modo visitante até a seleção de um perfil.

### Sincronização do piloto

A [prévia com contas](tools/architecture/sql-connect/README.md#como-funciona-a-sincronização) agrupa os cinco cursos da edição 2026.12 em um documento por aluno. O [teste dos três navegadores](tools/architecture/sql-connect/portfolio-browser.mjs) mede as leituras e gravações desse fluxo em `make enrollment-check`. Os dados usados para a correção das respostas e os rascunhos ficam no aparelho.

### Medição reproduzível do ensaio com documentos separados

Execute `make course-emulators` no ambiente de [emuladores de matrícula](tools/architecture/sql-connect/README.md). O executor exige o projeto fictício `demo-opendataacademy`, uma rede isolada com somente loopback, um diretório temporário e binários verificados. Os arquivos de conector e as regras de teste existem só nessa cópia. O cenário gera resumos com o [motor](tools/architecture/sql-connect/course-checkpoint.mjs) e exercita o armazenamento separadamente do navegador.

- SQL Connect recebeu 10 consultas, seis mutações autorizadas e três operações recusadas no cenário. A preparação das identidades e dos convites fica fora dessa contagem. As três linhas de matrícula restantes ocuparam 253 bytes pela soma de `pg_column_size` no ensaio, sem índices nem páginas do banco.
- Firestore recebeu quatro leituras de documentos existentes, uma leitura de documento ausente, cinco gravações, uma exclusão e 12 solicitações recusadas. Os campos serializados em JSON ocuparam 259, 261 e 254 bytes nos três exemplos da 01.01. A medida não inclui índices, metadados, protocolo ou cobrança. Os tamanhos não representam um curso inteiro.
- O cancelamento remove a matrícula da edição escolhida. O titular ainda consegue ler o resumo e solicitar a exclusão durante a janela autorizada. O teste não define um prazo comercial de retenção. As regras negam listagem, acesso de outra conta, texto livre, gravações obsoletas e troca de edição. Não há integração remota da prévia com dados reais.

O [teste do portal](tools/sql-web/course-progress.mjs) cobre os três contadores e o menu em duas línguas. O [teste do motor](tools/sql-web/course-progress.mjs) simula uma falha real de escrita do IndexedDB e verifica a recuperação após recarregar, além dos casos de troca de conta e edição.

## Descoberta e retomada no navegador

Na [prévia multicurso](http://127.0.0.1:19487/?etapa=13#/pt), a marca Open Data leva à última prática. **Cursos** mostra uma capa por curso. A ficha reúne objetivo, duração, pré-requisitos, sequência e seleção de edição. Abrir a ficha ou mudar de idioma preserva a posição. **Meu aprendizado** mostra separadamente cada edição em que houve atividade, com a última tentativa, as conclusões e as revisões. Escolher **Continuar** muda a ordem de retomada sem alterar a revisão do backup, as respostas ou a data de conclusão.

Em Engenharia de Dados, as barras de Meu aprendizado contam as 78 unidades essenciais. Em Lógica, contam 20 aulas e seis projetos. Em Primeiros passos com Python, contam as 15 aulas e os três projetos. Em Fundamentos, contam 51 aulas e quatro projetos. A ficha apresenta as aulas opcionais junto à área correspondente e mantém a atividade extra em uma seção própria.

O [compilador](tools/courses/discovery.mjs) prepara resumos em PT e EN. A entrada lê o catálogo e as trilhas. A Biblioteca carrega seu próprio índice ao abrir. Para retomar o estudo na página inicial, o motor combina o marcador local do perfil com o resumo da edição em andamento.

O campo **Buscar** e o atalho `/` abrem a [busca de cursos](framework/search.mjs) sobre a página atual. Ao abrir, a janela só mostra o campo e os filtros. Para ver os resultados, digite dois caracteres ou filtre por curso e edição ou por tipo de atividade. Ao voltar de um resultado, o navegador recupera a consulta, os filtros e a página. O endereço direto `#/pt/search` continua disponível.

O compilador divide os títulos e metadados em blocos de até 32 entradas por edição. Um índice de sequências de duas e três letras aponta para os blocos candidatos. A cada consulta, o navegador espera 220 ms após a última alteração e cancela a requisição anterior. Consulta o mapa de blocos, no máximo uma parte do índice de letras e até três blocos de metadados. Confere todos os termos, ignorando acentos e diferenças entre maiúsculas e minúsculas. Exibe até oito resultados por vez. Se ainda houver blocos a consultar, o aluno pode continuar a busca. A contagem vale apenas para a página exibida. A janela mantém até 12 arquivos em memória e descarta essa cópia ao fechar.

O Laboratório da edição 2026.12 reúne 23 atividades de Engenharia de Dados, 19 de Lógica, 36 de Primeiros passos com Python e 57 de Fundamentos. Cada link carrega um único bloco e mantém a tentativa à parte. A entrega que depende de evidências anteriores permanece dentro do projeto.

**Cursos** reúne as aulas interativas, os projetos e as seis trilhas curtas. **Meu aprendizado** mostra o progresso dessas atividades. A [Biblioteca](library/README.md) tem catálogo e busca próprios para materiais de consulta. Cada notebook aponta para a pasta do curso no GitHub, onde ficam também os arquivos de apoio. Os assuntos dos módulos servem apenas à busca. Consultar ou baixar um material dispensa matrícula e não altera o progresso.

### Medição da etapa 13

Em 28/12/2026, o [teste de navegação](tools/sql-web/course-catalog.mjs) abriu cada rota em um contexto novo no Chromium. Os números somam os corpos decodificados do documento e dos recursos após a rede ficar ociosa. Incluem fontes e scripts. Não representam tráfego faturado, tempo de carregamento ou medições em produção.

- **Portal anterior à migração**. Em ambos os idiomas, o início passou de 56 requisições e 508.904 bytes para 52 e 446.157 bytes. O Laboratório passou de 115 e 1.481.238 bytes para 55 e 469.152 bytes. Os nove grupos de práticas e a atividade leve permaneceram disponíveis.
- **Cursos no motor**. Com uma, duas e 16 ofertas, houve 25 requisições em cada abertura. Em português foram 189.925, 190.171 e 193.634 bytes. Em inglês foram 189.813, 190.035 e 193.162 bytes.
- **Laboratório no motor**. Na mesma ordem, foram 25 requisições por abertura e 186.265, 189.538 e 235.398 bytes em português. Em inglês foram 186.177, 189.362 e 233.990 bytes.

Na etapa 13, o teste multiplicava os resumos de uma oferta. Na etapa 16, o teste abre uma oferta de Engenharia de Dados, acrescenta Lógica na segunda medição, usa o catálogo real de três ofertas na terceira e completa a lista até 16 com cópias de IDs diferentes. Ele falha se aumentar o número de requisições, se cada cópia acrescentar 8.000 bytes ou mais em média ou se a navegação inicial pedir aula, editor ou runtime. Essa simulação mede o crescimento dos índices. A adequação dos títulos e a facilidade de encontrar um curso diferente ainda dependem do [ensaio com pessoas](PILOTO.md#descoberta-e-retomada-em-mais-de-um-curso).

## Primeiros passos com Python

A [edição 2026.12](courses/python-for-data/2026.12/course.json) parte de uma rede fictícia de coleta de alimentos. A oficina opcional permite experimentar a linguagem após a primeira prática de lógica. A [formação](FORMACAO.md) reserva a aprendizagem sistemática da linguagem para um curso próprio. Cada editor traz tudo de que precisa para rodar sozinho. A instrução anterior continua visível ao voltar à etapa durante a sessão. Os exemplos usam nomes curtos de campos em inglês, explicados na aula. Os códigos, as entradas e as saídas são iguais nos dois idiomas.

1. **01.01 a P01** · Ler a saída, alterar uma quantidade, localizar um nome errado e preservar zeros em códigos. O projeto pede um plano de viagens para uma van de seis caixas e uma nova decisão quando a carga muda.
2. **02.01 a P02** · Acompanhar índices, decisões, laços, funções e médias. Planejar viagens por endereço. O avaliador usa quatro listas adicionais. Somar as caixas antes de considerar os endereços dá uma resposta incorreta para duas cargas de uma caixa.
3. **03.01 a P03** · Agrupar registros, ler um CSV em memória, conferir quantidades, identificar reenvios, respeitar datas de corte e escrever o relatório. O último projeto pede o arquivo, a decisão por ponto de coleta e uma justificativa em três frases. A função que calcula a falta recebe cinco pares adicionais de saldos.

**Esforço de autoria.** A edição exigiu 36 páginas de conteúdo em Markdown, 18 arquivos de atividades, dois conjuntos de dados reutilizados e um manifesto. Os 57 arquivos usam nove tipos de bloco da biblioteca, sem mudanças no núcleo ou dependências adicionais. Há 36 programas, 18 perguntas de escolha, 16 respostas numéricas e três exercícios de ordenação por idioma. O total previsto de 620 minutos de estudo é uma estimativa. O tempo de produção de uma segunda pessoa ainda precisa ser medido.

**Evidência e limites.** O [teste de navegador](tools/sql-web/course-python.mjs) aplica as [correções de referência](tools/courses/python-solutions.json) somente no ambiente isolado do portal. Verifica as duas traduções, a igualdade dos programas e a saída das soluções. Nos exercícios iniciais a correção compara a saída do exemplo. Nos projetos P02 e P03 há ainda chamadas com entradas diferentes, que rejeitam uma função que sempre devolva o mesmo número. O aluno guarda o arquivo final e o texto de passagem de turno. O navegador não avalia o recado nem confirma uma entrega real.

**Revisão editorial.** A autoria está identificada como Open Data. A pessoa responsável pela revisão deve ser registrada quando aceitar a tarefa. A [rodada com participantes](PILOTO.md#primeiros-passos-com-python) continua em aberto. Os perfis de teste usam somente armazenamento local. Este curso não cria matrícula remota.

## Lógica de programação e pensamento computacional

O [manifesto](courses/logic/2026.12/course.json) organiza seis módulos, cada um com um projeto. Os quatro primeiros têm três aulas cada e os dois últimos têm quatro. As [instruções de autoria](tools/courses/README.md#conferir-lógica) descrevem o bloco de lógica. A [formação](FORMACAO.md) detalha os objetivos da prévia e das próximas unidades.

O motor carrega a [ilustração](framework/ferry.mjs) no catálogo e busca o [simulador](framework/components/logic.mjs) quando uma etapa o utiliza. Em modo de leitura, a previsão ou a pergunta ao lado vale para o progresso. Em edição, a própria solução é avaliada e as regras podem ser retomadas no perfil local. A posição da animação e a fila experimental são temporárias. A prática avulsa não altera o curso.

Cada passo guarda a decisão e o saldo naquele instante. Voltar seleciona outro estado do histórico. Alterar a entrada ou a lista de regras inicia uma nova execução. Os testes verificam o primeiro desvio por grupo com uma implementação independente das regras do aluno. A bancada não interpreta código livre, não avalia o texto do projeto e não depende de conta ou serviço externo.

### Editor visual de algoritmos

O [bloco algorithm](framework/components/algorithm.mjs) usa o [interpretador local](framework/components/algorithm-model.mjs) para uma árvore de instruções. O autor recebe os mesmos controles da aula na [galeria](http://127.0.0.1:19487/#/pt/@blocks/algorithm). Consulte o [contrato de autoria](tools/courses/README.md#editor-visual-de-algoritmos).

Antes de iniciar a animação, o interpretador calcula um histórico limitado. Cada registro contém a linha, a operação, o resultado e os dois valores da memória. A execução depende somente do programa, das portas e do pedido. Se a mesma instrução for atingida com o mesmo estado, a continuação será idêntica. Por isso o motor pode interromper o ciclo. Um limite separado interrompe programas em que os valores continuam mudando. A pausa pelo limite não demonstra que o programa rodaria para sempre.

A interface mostra o estado anterior e o atual, permite rever uma passagem e pausa automaticamente na linha selecionada. Mudar a entrada ou editar uma instrução recalcula o histórico. A reserva só altera uma fileira após uma resposta correta e reinicia a simulação preservando o programa. As verificações em outras fileiras são independentes da reserva. O perfil local retém o programa, a fileira, o pedido e o passo por idioma. A reprodução volta pausada. O aluno também pode baixar as instruções em pseudocódigo, com os recuos dos caminhos, no idioma da aula. O arquivo de texto não contém dados do perfil. A seleção de linha e o histórico de desfazer valem somente enquanto o componente está montado. A prática avulsa permanece separada.

### Coleções e conferência

A [estante](framework/components/collection.mjs) e o [balcão](framework/components/return-desk.mjs) utilizam um [modelo de coleções](framework/components/collection-model.mjs) sem código fornecido pelo aluno. O compilador valida as entradas antes de gerar as duas versões. O catálogo oferece quatro experiências de leitura e dois exercícios de projeto independentes. Cada atividade pode ser aberta no Laboratório sem alterar o curso.

A estante guarda os códigos, os pedidos, a ordem de exibição, o passo e as previsões no rascunho. Os números abaixo dos livros acompanham os registros ao ordenar uma cópia. O indicador de posição na execução inclui a etapa inicial e ações como consultar o índice. Só o contador de leituras mede registros percorridos. Na comparação, o índice retém a primeira ocorrência de cada código e seu preparo custa uma passagem pela lista. As consultas ao índice são contadas à parte. A simulação não estima o tempo de processamento.

No balcão, o rascunho guarda as duas fichas de cada atividade, o turno visível, as respostas, o caso criado pelo aluno e a explicação no idioma da aula. A verificação aponta a primeira divergência. Exportar copia o texto e as respostas da atividade para um arquivo local. O verificador não interpreta a justificativa. Para reproduzir os testes, consulte as [instruções de autoria](tools/courses/README.md#coleções-e-conferência).


## 17.3 · Arquivos, leitura incremental e ambiente

Os laboratórios de F07 e F08 usam o mesmo editor das funções, com casos executados no Python do navegador. O [visor de arquivos](framework/components/stream-view.mjs) exibe o texto de entrada, as terminações LF e CRLF e os bytes UTF-8. Em P08 o painel lê a contagem observada no gerador, permite voltar na sequência de entradas e mostra o primeiro pedido indevido. A quantidade de leituras se refere aos registros pedidos pelo código Python. O sistema operacional pode antecipar blocos de bytes.

O [kit local](tools/courses/terminal.py) está disponível em P08 e F09. O ZIP por idioma inclui um pacote executável, uma dependência didática com versão fixa, a amostra CSV, os roteiros de terminal e um [experimento de memória](tools/courses/terminal-memory.py). O [teste de reprodução](tools/courses/check-terminal.py) confere o total e a quantidade de leituras. O pico de memória é uma observação local e não serve como nota. O portal não consulta o computador do aluno para confirmar a entrega.

## 17.4 · Modelagem, testes e empréstimos

Na [aula das estantes](courses/python-foundations/2026.12/10.03/pt.md), a representação do objeto mostra saldo e capacidade em cada etapa gravada. As verificações de F11 passam implementações corretas e com defeito ao teste escrito pelo aluno. O relógio é uma função fornecida pelo painel, os arquivos ficam em pastas temporárias e os avisos de logging vão para um buffer em memória.

O [livro de empréstimos](framework/components/loan-desk.mjs) é carregado ao abrir o editor de P12. O aluno escolhe um registro ou percorre as fichas em ordem. Trocar o limite recalcula a simulação na mesma posição. O editor usa as entradas do cenário original. A [conferência independente](tools/courses/check-foundations.mjs) compara cada estado com uma segunda implementação da regra.

Os [arquivos de apoio](tools/courses/loans.mjs) são carregados quando o aluno pede um ZIP. O navegador monta a entrega localmente. Os arquivos de partida contêm dados, testes, licença e instruções. O projeto com apoio acrescenta o leitor, a política, o ponto de entrada e o código do editor em rules.py. O editor exporta a tentativa atual, inclusive se ainda estiver incompleta. O portal não recebe o código do aluno.

Na última aula, a verificação usa uma conversão isolada, uma amostra de itens e o próximo registro disponível. O primeiro ponto de divergência sugere uma aula para revisão. A [sessão de transferência](PILOTO.md#python--fundamentos-da-linguagem--f10-a-f12) complementa o teste automatizado.

## 18 · Python para dados

A [edição de Python para dados](courses/applied-python-data/2026.12/course.json) usa a chave applied-python-data, independente da oficina python-for-data. Os componentes usam o editor de programas com casos, execução em worker e histórico por perfil. O compilador gera um [kit determinístico](tools/courses/bikes.py) por idioma. O navegador só baixa o arquivo por solicitação do aluno.

O [painel da estação](framework/components/bike-station.mjs) acompanha o caso escolhido. Estoque, origem silenciosa e threshold de cobertura são estados distintos. Nos blocos de coleta, uma gravação temporária pode ser descartada antes de confirmar o cursor. O simulador de P12 refaz o estado de cada horário até o evento escolhido, em ordem de estação. As ações do painel não modificam o contrato de testes do editor.

Os dados são sintéticos. SQLite roda em memória. NumPy, pandas, PyArrow e Polars ficam no ambiente do aluno. A [referência do projeto](tools/courses/bikes/network.py) mantém um único manifesto local com a versão confirmada, o cursor e as partições visíveis. A premissa é um único escritor, cadastro fixo e arquivos no mesmo volume. Não simula concorrência entre escritores nem garante durabilidade após queda de energia. O manifesto contém todo o estado da pequena amostra. O ensaio de volume fica em scale.py.
