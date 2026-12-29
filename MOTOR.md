# Motor de cursos do Open Data

Plano de reestruturação · 28/12/2026 · [Roadmap](ROADMAP.md) · [Pesquisa de produto](docs/oferta-de-cursos.md) · [Arquitetura de contas](ARQUITETURA.md)

A [prévia local](tools/courses/README.md) reúne três aulas guiadas, um projeto de ingestão, uma prática de conciliação e 15 tipos de bloco na galeria bilíngue. O [roadmap](ROADMAP.md#11--migração-gradual-das-aulas) registra as verificações e as condições para substituir as rotas atuais.

## O que muda para quem ensina e para quem estuda

Uma pessoa que ensina SQL escreve o enunciado, fornece dados, pensa nos erros mais prováveis e define como conferir a resposta. A plataforma oferece editor, execução isolada, dicas, acessibilidade e navegação. Se a aula precisar de um tipo novo de interação, o componente entra na biblioteca após revisão técnica. O próximo autor poderá usá-lo sem copiar a interface.

Quem estuda pode abrir uma aula por link, mudar de idioma e experimentar sem cadastro. O visitante não tem histórico permanente. A prévia de autoria permite testar a retomada por curso e edição com perfis fictícios no IndexedDB local. Cada nova aba começa como visitante. Nenhuma atividade de demonstração substitui uma conclusão na grade.

## Desenho e responsabilidades

1. **Autoria em Git.** Cada edição tem manifesto, Markdown por idioma, definições de atividades e materiais. JSON é o formato estruturado inicial para ler com as ferramentas já instaladas. Manter exemplos executáveis próximos do conteúdo. A tradução compartilha identidade, casos de teste e critérios.
2. **Compilação local e CI.** Validar identificadores, sequência, pré-requisitos, traduções, tipos permitidos e respostas. Gerar catálogo resumido por idioma, índice por curso e edição, e arquivos pequenos para cada aula. Impedir publicação de rascunhos. Uma falha de validação interrompe a montagem. Os artefatos gerados são descartáveis.
3. **Framework do Open Data.** O carregador lê o catálogo, o índice escolhido e a aula solicitada. O registro associa tipos conhecidos a componentes revisados. Cada componente recebe conteúdo, idioma, estado isolado e um sinal para encerrar o trabalho na saída. A página controla foco, mensagens, navegação e cancelamento. O componente desconhece banco, autenticação e regras de matrícula.
4. **Execução.** Reutilizar os interpretadores, workers e política de segurança do portal. Um interpretador só é necessário quando o aluno executa código. Dados, código e saídas ficam no navegador. Arquivos fornecidos pelo aluno não entram em logs, progresso ou backups. O material estático e seus gabaritos são públicos e servem para estudo. Uma prova certificadora exigiria um projeto de avaliação separado.
5. **Publicação.** A prévia nasce fora de docs e usa servidor exclusivo de loopback. No futuro, o empacotador de Pages e o de Hosting receberão a mesma saída estática revisada. Sem servidor de conteúdo, banco para aulas, contratação de serviços ou uso do projeto mobile. Monitorar tamanho transferido, minutos de CI, armazenamento e cotas antes de publicar. Manter os links existentes em PT e EN.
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

## Ordem dos próximos lotes

A amostra de revisão deixa o autor abrir cada unidade diretamente. Os pré-requisitos no manifesto organizam apenas essa amostra. Em cada aula, os links do portal apontam para a sequência integral. Para a conversão da etapa 14, siga os requisitos da grade publicada.

1. **Fundamentos e P01.** Migrar 01.02 a 01.06 e o projeto de entregas. Reservar o ID P01 para esse projeto. Transferir a prática de conciliação usada na prévia para uma atividade complementar com identidade própria antes de vincular progresso real.
2. **Programação e SQL.** Completar as áreas 02 e 03 com P02 e P03. Conferir execução local, arquivos, editor, reabertura e os casos alternativos.
3. **Modelagem, ingestão e processamento.** Converter 04, 05 e 06 com seus projetos. Reintegrar P05 depois de 05.06. Conferir contratos, replay e paridade dos kits leves e distribuídos.
4. **Operação e governança.** Converter 07, 08 e 09 com os respectivos projetos, depois 10. Preservar as dependências entre incidentes, qualidade, acesso e custos.
5. **Arquitetura e entrega.** Converter 11 e 12, os projetos finais e as extensões. Conferir os 78 itens essenciais e as oito extensões separadamente.

Em cada lote, comparar as atividades nas duas línguas, revisar as justificativas com uma pessoa, conferir a navegação e executar os kits. Manter o endereço atual como alternativa até a aprovação. O [adaptador de compilação](tools/courses/labs.mjs) lê fontes conhecidas do portal durante a transição. Antes de remover uma delas, transferir os dados para a edição e repetir os testes com a mesma referência.

## Ensaio local de progresso

O [caderno](framework/progress.mjs) usa uma chave composta de perfil, curso e edição no IndexedDB. A unidade contém acertos identificados pelo código da atividade e rascunhos separados por idioma. O marcador guarda a unidade e a atividade. A listagem de outros cursos usa um índice compacto gravado na mesma transação. Abrir uma aula, trocar o idioma e consultar exemplos não cria um acerto. O lembrete pode ser removido sem apagar a conclusão.

- A primeira conclusão conserva sua data. No formato anterior, a data de conclusão não existia e continua ausente. O P05 deixa a entrega preparada para revisão humana. Os resultados do laboratório precisam ser reproduzidos para gerar as evidências em outra sessão.
- O backup contém uma edição por arquivo e não leva o identificador do perfil. A pessoa escolhe em qual perfil restaurar. A interface pede confirmação para substituir a cópia local. A validação rejeita estruturas, atividades, tipos e datas incompatíveis antes de gravar. Limite de 2 MiB por arquivo. O backup não constitui prova de conclusão.
- Se a revisão em disco mudar, a segunda aba mantém seu trabalho em memória. Ela pode baixar a cópia antes de usar a versão salva. A exclusão remove o conteúdo e o marcador e mantém somente um identificador aleatório de revisão sob a chave composta para impedir que uma aba desatualizada recrie o histórico.
- Os perfis fictícios ficam no mesmo navegador. Qualquer pessoa com acesso a essa prévia local pode selecioná-los. Não usar informações pessoais. Após recarregar, a página volta ao modo visitante até a seleção de um perfil.

### Medição reproduzível

Execute `make course-emulators` no ambiente de [emuladores de matrícula](tools/architecture/sql-connect/README.md). O executor exige o projeto fictício `demo-opendataacademy`, uma rede isolada com somente loopback, um diretório temporário e binários verificados. Os arquivos de conector e as regras de teste existem só nessa cópia. O cenário gera resumos com o [motor](tools/architecture/sql-connect/course-checkpoint.mjs) e exercita o armazenamento separadamente do navegador.

- SQL Connect recebeu 10 consultas, seis mutações autorizadas e três operações recusadas no cenário. A preparação das identidades e dos convites fica fora dessa contagem. As três linhas de matrícula restantes ocuparam 253 bytes pela soma de `pg_column_size` no ensaio, sem índices nem páginas do banco.
- Firestore recebeu quatro leituras de documentos existentes, uma leitura de documento ausente, cinco gravações, uma exclusão e 12 solicitações recusadas. Os campos serializados em JSON ocuparam 259, 261 e 254 bytes nos três exemplos da 01.01. A medida não inclui índices, metadados, protocolo ou cobrança. Os tamanhos não representam um curso inteiro.
- O cancelamento remove a matrícula da edição escolhida. O titular ainda consegue ler o resumo e solicitar a exclusão durante a janela autorizada. O teste não define um prazo comercial de retenção. As regras negam listagem, acesso de outra conta, texto livre, gravações obsoletas e troca de edição. Não há integração remota da prévia com dados reais.

O [teste do portal](tools/sql-web/check-learning.mjs) cobre os três contadores e o menu em duas línguas. O [teste do motor](tools/sql-web/course-progress.mjs) simula uma falha real de escrita do IndexedDB e verifica a recuperação após recarregar, além dos casos de troca de conta e edição.

## Descoberta e retomada no navegador

Na [prévia multicurso](http://127.0.0.1:19487/?etapa=13#/pt), a marca Open Data leva à última prática. **Cursos** mostra uma capa por curso. A ficha reúne objetivo, duração, pré-requisitos, sequência e seleção de edição. Abrir a ficha ou mudar de idioma preserva a posição. **Meu aprendizado** mostra separadamente cada edição em que houve atividade, com a última tentativa, as conclusões e as revisões. Escolher **Continuar** muda a ordem de retomada sem alterar a revisão do backup, as respostas ou a data de conclusão.

As barras contam as atividades da prévia. A ficha de Engenharia de Dados reúne três aulas, uma prática extra de conciliação e um projeto de ingestão. O caderno da aula mantém os totais da grade de referência, com 66 aulas essenciais, 12 projetos e oito extensões. A prática extra ocupa provisoriamente a rota P01 e usa a chave própria `extra-reconciliation`. Os módulos que remetem ao projeto P01 continuam abrindo a entrega original.

O [compilador](tools/courses/discovery.mjs) prepara resumos em PT e EN. A entrada lê o catálogo e a biblioteca. A busca e o Laboratório consultam títulos, tipos, ferramentas e destinos. A lista de retomadas combina esse índice com marcadores locais do perfil, sem ler rascunhos de outros cursos. O Laboratório da edição 2026.12 oferece 23 atividades independentes. Cada link carrega um único bloco e mantém a tentativa à parte. A entrega que depende de evidências anteriores permanece dentro do projeto.

A Biblioteca conecta quatro notebooks, 61 módulos e seis trilhas aos exercícios. Os links para a grade completa, o plano semanal e os módulos anteriores abrem em outra aba. Na prévia, esses destinos usam o portal estático local. A leitura do notebook no GitHub exige abrir o link externo. Uma compilação pública continua exigindo aprovação editorial de todo o conteúdo. Os exemplos de Análise de Dados e da edição 2027.01 existem apenas no ensaio local.

### Medição da etapa 13

Em 28/12/2026, o [teste de navegação](tools/sql-web/course-catalog.mjs) abriu cada rota em um contexto novo no Chromium. Os números somam os corpos decodificados do documento e dos recursos após a rede ficar ociosa. Incluem fontes e scripts. Não representam tráfego faturado, tempo de carregamento ou medições em produção.

- **Portal anterior à migração**. Em ambos os idiomas, o início passou de 56 requisições e 508.904 bytes para 52 e 446.157 bytes. O Laboratório passou de 115 e 1.481.238 bytes para 55 e 469.152 bytes. Os nove grupos de práticas e a atividade leve permaneceram disponíveis.
- **Cursos no motor**. Com uma, duas e 16 ofertas, houve 25 requisições em cada abertura. Em português foram 189.925, 190.171 e 193.634 bytes. Em inglês foram 189.813, 190.035 e 193.162 bytes.
- **Laboratório no motor**. Na mesma ordem, foram 25 requisições por abertura e 186.265, 189.538 e 235.398 bytes em português. Em inglês foram 186.177, 189.362 e 233.990 bytes.

O teste multiplica os resumos de uma oferta, com IDs diferentes. Ele falha se aumentar o número de requisições, se cada cópia acrescentar 8.000 bytes ou mais em média ou se a navegação inicial pedir aula, editor ou runtime. Essa simulação mede o crescimento dos índices. A adequação dos títulos e a facilidade de encontrar um curso diferente ainda dependem do [ensaio com pessoas](PILOTO.md#descoberta-e-retomada-em-mais-de-um-curso).
