# Piloto de aprendizagem

**Edição 2026.12 · Preparação local.** Até aqui só houve ensaios com dados fictícios. O objetivo é descobrir onde o material ajuda, onde o aluno trava e qual regra consegue aplicar sozinho três dias depois.

[Preparar o computador](#preparar-o-computador) · [Conduzir a sessão](#primeiro-encontro) · [Avaliar](#como-avaliar) · [Consolidar](#depois-dos-encontros) · [Ficha de contingência](#ficha-em-papel)

## Preparar o computador

Na raiz do repositório, rode **`make pilot`** com Python 3.10+, Git e Make. Também é possível usar `python3 tools/pilot/serve.py`. O terminal mostra a versão e dois endereços temporários em `127.0.0.1`. Abra **Observador** em uma tela privada. A ficha contém as respostas esperadas. Mostre à pessoa apenas a janela **Aluno**. Se tiver um único monitor, use a ficha em papel e mantenha o gabarito fora de vista.

- O comando lê o último commit local, monta uma cópia temporária do portal para visitantes e separa a ficha e os exercícios em duas origens. Nenhuma conta, instalação de banco ou conexão com a nuvem é necessária. As páginas do piloto não entram na publicação do portal.
- Para ensaiar, mantenha **Ensaio fictício**. Complete A e B, baixe o JSON e use **Abrir ficha de retorno** para simular C. Para repetir uma rodada após mudanças no repositório, use `PILOT_REV=0123456789 make pilot`, trocando o exemplo pelos dez caracteres do commit exibido na ficha. Mantenha esse commit disponível localmente.
- Para o ensaio automatizado em uma máquina de desenvolvimento, use `make setup` uma vez para as dependências de navegador. Rode `make pilot-check` com as mudanças já adicionadas ao índice do Git. O comando usa o conteúdo de `git add`. O [teste das fichas](tools/pilot/check.cjs) também roda em `make check`, sem navegador.
- Confira a versão e os dois idiomas. Teste zoom, Tab, Enter, contraste, leitura de rótulos e acesso à pasta privada de downloads. Feche a sessão de ensaio e abra uma janela limpa para cada pessoa. Deixe que ela use os recursos de acessibilidade habituais. Registre apenas a barreira encontrada.
- Encerre o processo com Ctrl+C. Os links usam portas temporárias e valem enquanto o servidor estiver aberto. Para testar a retomada em outro dia, peça que a pessoa encontre a aula a partir da nova página inicial.

## Convite e consentimento

Comece com três perfis amplos. Uma pessoa que está aprendendo a programar, outra que trabalha com planilhas ou análise e outra que já opera pipelines. Se possível, repita com os dois idiomas. É uma amostra de conveniência. Não compare a capacidade dos perfis a partir de tarefas diferentes.

**Convite em português**

> Você teria cerca de 30 minutos para testar uma aula do Open Data e mais 10 a 15 minutos três dias depois? Vamos observar como as instruções e os exemplos funcionam. Você pode pedir ajuda ou parar a qualquer momento. Usaremos dados fictícios, sem cadastro nem gravação.

**Invitation in English**

> Could you try an Open Data lesson for about 30 minutes and come back for 10–15 minutes three days later? We’d like to see how well the instructions and examples work. You can ask for help or stop at any time. We’ll use fictional data. No sign-up or recording is needed.

Esses tempos servem para agendar a conversa. Não são estimativas de conclusão das aulas. Combine o retorno pelo canal de convite, separado das fichas. Não envie mensagens pela ferramenta.

1. Explique quem conduz a sessão, como pedir exclusão e quem terá acesso às fichas. Use apenas dados didáticos. Sem nomes, e-mails, áudio, vídeo, capturas, histórico de navegação, respostas literais, arquivos de progresso ou código do participante.
2. Confira se é possível cumprir o prazo de guarda proposto. Para este piloto, a ficha prevê exclusão manual em até **30 dias após o primeiro encontro**. Defina quem fará a exclusão e a data limite da rodada antes de começar. Use uma pasta local restrita, fora do repositório e sem sincronização automática. Se isso não for possível, adie a coleta.
3. Selecione **Com participante**, confira o idioma e leia o texto de consentimento da ficha em cada encontro. Espere a concordância verbal. Em caso de recusa ou retirada, descarte a sessão, apague os arquivos anteriores, inclusive cópias em Downloads e lixeira, e refaça qualquer resumo afetado.
4. Entregue à pessoa o código aleatório de oito caracteres mostrado no topo para localizar a ficha no retorno ou solicitar exclusão. O código permite relacionar os encontros. Trate a ficha como informação restrita. Não monte uma lista que associe códigos a nomes.

## Primeiro encontro

Reserve alguns minutos para a pessoa se familiarizar com o equipamento. Explique que a aula está em avaliação. Se quiser, ela pode pensar em voz alta. Não mostre como navegar antes da primeira tentativa.

### A · Na plataforma

Comece na página inicial. Leia o pedido do roteiro no idioma escolhido. Inicie o relógio ao terminar o pedido. Cada tentativa é uma execução da tarefa ou uma decisão apresentada. A abertura de uma aba ou uma correção ainda não executada não conta.

- **Iniciante em Python** · Em 02.01, o total passa de 200 para 215 quando a mochila muda de 80 para 95. Observe se a pessoa altera a variável e roda o programa. O aquecimento sobre a etiqueta de preço é uma atividade diferente.
- **Planilhas e SQL** · Em 03.01, o desafio inicial de `counter` retorna os pares `(3, 40)` e `(1, 15)`. Verifique se a pessoa exclui a venda cancelada e ordena por valor. Aceite soluções equivalentes.
- **Operação de pipelines** · Em P07, use a execução de exemplo da Giro, segundo cenário. O saldo é 24. O Financeiro recebeu o evento 1 de novo após gravar. Peça a evidência que permite distinguir nova entrega de novo pagamento.

**Tempo e ajuda.** Marque **Espera técnica** quando o carregamento impedir o avanço e retome quando for possível trabalhar. Use **Pausar** para interrupções externas. A leitura, o raciocínio e a correção de código fazem parte do trabalho. No primeiro resultado correto, pare o relógio antes de pedir a explicação e confira as tentativas. Se o tempo combinado acabar, registre **Sem acerto**. Se o ambiente impossibilitar a execução, marque **Falha técnica**. Uma atividade que nem começou pode ser pulada.

Espere a pessoa pedir ajuda ou indicar que travou. Comece por “O que você esperava ver?” ou “What did you expect to see?”. Se precisar, releia o objetivo. Registre a maior intervenção, inclusive a abertura de uma dica ou solução no próprio portal. Um resultado executado pelo observador não conta como acerto do aluno.

### Como a pessoa encontra uma aula

Registre esta observação na ficha de A **depois de parar o relógio e antes de avançar para B**. Peça que a pessoa encontre um módulo relacionado na biblioteca, volte à aula e abra o link da aula em janela privada. O caso de replay usa a aula 05.05 para esta etapa, pois o projeto P07 não tem vínculo direto com um notebook.

- 02.01 → Ingestão, módulo 00 → 02.01.
- 03.01 → Databricks SQL, módulo 0 → 03.01.
- 05.05 → Ingestão, módulo 05 ou 07, ou Qualidade, módulo 3 → 05.05.

Aceite outros caminhos que cheguem ao mesmo destino. Observe o idioma e o ID. Não copie a URL para a ficha. Pergunte “Como você procuraria essa aula amanhã?” ou “How would you find this lesson tomorrow?”. Separe falhas de busca interna e links incorretos de relatos sobre busca externa ou prévias de compartilhamento. O servidor local não mede indexação pública. Não envie o link para terceiros.

**Extensão opcional para iniciantes.** Se houver tempo, convide a pessoa a concluir as quatro partes de 02.01 e, em 03.01, a filtrar vendas antes de estudar tipos e chaves. Registre os dois resultados em A. Se o tempo for curto, use “Não observado”. Preserve tempo para B. Para testar navegação assistida, ofereça a mesma tarefa com teclado ou tecnologia assistiva e registre a barreira sem identificar o recurso ou a pessoa.

### B · Outro caso no mesmo dia

Feche a aula. Abra a segunda atividade pelo link da ficha. O aluno recebe dados diferentes, sem resposta automática. Comece a contar quando o enunciado estiver visível. Deixe a pessoa tentar sem pistas. Se precisar de ajuda, registre a intervenção. Nunca reutilize o gabarito da tentativa anterior para explicar o novo caso.

- **Python** · Dois sanduíches a 16 e uma bebida a 7 dão 39. Antes, 31. Peça uma nova execução alterando apenas o preço unitário.
- **SQL** · Em `bookings`, espere `(13, 45)`, `(11, 25)`, `(14, 15)`. A reserva mais cara foi cancelada. Uma consulta que só ordena os valores falha nesse caso.
- **Replay** · Os saldos sucessivos são 12, 20, 20 e 22. X chegou duas vezes e Y mudou de versão. O repasse pode sair. Reprocessar tudo preserva 22.

Depois de B, baixe a ficha AB, confira o código, combine a volta e descarte a cópia em memória. O navegador não salva fichas automaticamente. Uma aba fechada antes de baixar perde a sessão.

## Retorno em três dias

Reabra a ficha AB no mesmo commit. Confira o código com a pessoa, renove o consentimento e informe se o intervalo foi de fato de três dias. A ferramenta não grava datas. O intervalo é informado pelo observador.

Primeiro, abra a página inicial limpa e peça que a pessoa reencontre a atividade de A pelo assunto, sem fornecer o código da aula. Observe a estratégia, o destino e a ajuda. Depois, abra **C** pela ficha. Conte só o tempo do caso novo. Evite relembrar a resposta de A ou B antes da tentativa.

- **Python** · Dois aluguéis a 23 mais a taxa de 6 dão 52. Antes, 42. A taxa entra uma vez.
- **SQL** · A resposta é `(43, 60)`, `(42, 20)`. Tanto 41 quanto 44 estão cancelados.
- **Replay** · Os saldos são 14, 20, 24 e 24. A versão 2 de A chegou com 18 e depois com 19. Mantenha o valor aceito de 18 e suspenda o repasse. O saldo é igual ao de A, mas a decisão muda. Repetir o lote não resolve a divergência.

Baixe a ficha ABC, confira o arquivo e apague AB. Se a pessoa não voltar, preserve só AB até o prazo de exclusão. Um retorno em outro intervalo fica separado da medida de três dias.

## Como avaliar

Avalie cada dimensão separadamente. “Não observado” significa que faltou oportunidade de demonstrar a habilidade. “Ausente” exige uma tentativa observada.

- **Resultado** · Ausente se a resposta não atende ao pedido, parcial se uma parte confere e demonstrado quando todos os valores e a ordem exigida conferem.
- **Teste de falha** · Ausente se o aluno aceita o erro, parcial se suspeita do problema e demonstrado se mostra um caso que o expõe.
- **Reprodução** · Ausente se o resultado não se repete, parcial se falta um passo e demonstrado se outra execução ou uma nova passagem pelos registros confirma o efeito.
- **Decisão** · Ausente se a escolha contradiz a evidência, parcial se a escolha está certa sem explicação e demonstrado se a pessoa liga a causa à ação e diz quando mudaria de ideia.

Antes de receber participantes, peça a dois observadores que avaliem o exemplo fictício “O saldo é 24. Vou publicar porque bateu com o de ontem.” No retorno do replay, o resultado numérico confere e a decisão está errada. Sem outra evidência, reprodução e teste de falha ficam sem observação. Se houver discordância, alinhem o critério e repitam com outro exemplo. Durante o piloto, uma segunda leitura deve ser independente e ao vivo. Registre a divergência na ficha e use exemplos sintéticos para discutir o critério depois.

### Extensão para os 12 projetos

Para uma turma que já chegou a um projeto, faça uma rodada separada com a revisão curta de P01 a P12. Não misture esses resultados com os três roteiros da ficha digital. Use a ficha em papel com o ID do projeto e o número da amostra. O [guia docente](docs/grade/teacher.js) tem uma ficha para imprimir e as [144 amostras](docs/grade/cases.js) usam dados fictícios em PT e EN.

Comece pela amostra 1 do projeto escolhido. Use a 5 para variar os dados mantendo a situação e a 10 para mudar também a situação no retorno. Peça o cálculo, um caso de falha, uma segunda execução e a decisão de negócio. Para calibrar os avaliadores, compare as amostras 3 e 4 de P06 ou 2 e 3 de P09. Em cada par, uma conta semelhante pode exigir decisões diferentes.

## Depois dos encontros

Em **Consolidar fichas**, selecione só a versão mais completa de cada código. A ferramenta exige pelo menos três registros e separa ensaios de observações. O Markdown é interno. Não publique fichas, nomes de arquivo, códigos ou relatos individuais.

1. Confira quantas atividades foram realizadas, quantas tiveram impedimento técnico e quantos retornaram. A taxa de acerto sem ajuda considera as tentativas com condições de execução. A comparação B–C inclui só os pares avaliáveis com intervalo de três dias. Ausência de retorno não equivale a erro.
2. O resumo mostra faixas de tempo a partir de três observações comparáveis por perfil, atividade, idioma e condição de ajuda. Com um participante de cada perfil, as faixas ficam de fora. Não estime a duração do curso inteiro a partir de uma única tarefa.
3. Se duas pessoas encontrarem a mesma barreira na mesma atividade, investigue o ponto antes de alterar a sequência. Uma conta certa com justificativa fraca pede um contraexemplo. Se a demora se concentrou no carregamento, repita em outro equipamento antes de reescrever a aula.
4. Registre no roadmap somente a evidência agregada necessária, a edição, a mudança proposta, a função responsável, o critério de aceite e o resultado do novo teste. Para decidir sobre páginas indexáveis, diferencie dificuldade interna de uma demanda por links externos. Repita com casos equivalentes antes de promover a candidata. A abertura de contas segue um processo separado.

## Ficha em papel

Em caso de falha na tela do observador, mantenha a mesma regra de consentimento, guarda e exclusão. Não transcreva dados pessoais. O papel não entra automaticamente no resumo.

- Código aleatório, edição, commit, perfil, idioma, ensaio ou observação
- Consentimento em cada encontro, intervalo de retorno
- Etapa A, B ou C, primeira ação, dificuldade e maior ajuda
- Trabalho e espera em segundos, tentativas e desfecho
- Resultado, falha, reprodução, decisão e concordância entre avaliadores
- Biblioteca, link privado, retomada, caminho escolhido e extensão de Python e SQL
- Revisão proposta com base no conjunto de sessões, responsável e critério de novo teste

## Descoberta e retomada em mais de um curso

Faça esta rodada separadamente das avaliações de aprendizagem. Use o mesmo consentimento do primeiro encontro e apenas os perfis fictícios. Abra uma janela privada com a [prévia local](tools/courses/README.md#testar-o-catálogo). Feche a janela depois da sessão. Registre em papel o idioma, o tema, a largura, o zoom, a tecnologia assistiva, o primeiro clique, a primeira dúvida e a ajuda necessária. Evite dados pessoais e o conteúdo das respostas.

**Preparação de quem conduz.** Como Lia, responda a uma questão da aula 01.01 na terceira etapa de Engenharia de Dados 2026.12. Responda à primeira questão de Análise de Dados e, depois, à primeira da edição 2027.01 de Engenharia. Volte pelo logotipo. Os nomes e as aulas se repetem de propósito.

1. “Você tem alguns minutos para praticar SQL. Encontre uma consulta e rode um exemplo sem alterar seu curso.” Em inglês, “You have a few minutes to practice SQL. Find a query and run it without changing your course progress.”
2. “Volte à atividade de Engenharia de Dados que você começou primeiro. Como sabe que voltou ao lugar certo?” Em inglês, “Go back to the Data Engineering activity you started first. How can you tell you’re in the right place?”
3. “Encontre o notebook de SQL na Biblioteca. Mostre onde encontraria a pasta do curso no GitHub.” Em inglês, “Find the SQL notebook in the library. Show where you would find the course folder on GitHub.”

Confira se a prática livre preservou a posição, se a retomada abriu a terceira etapa de 2026.12 e se o módulo permitiu voltar à aula. Peça que a pessoa indique qual curso será retomado no próximo acesso. Registre quando ela confundir edição, aula, prática avulsa ou projeto.

Repita a navegação com teclado, zoom nativo de 200% e 400%, leitor de tela e temas claro, escuro e rosa. Anote se o leitor anuncia página, filtros, número de resultados, curso, edição e progresso. Verifique a volta da busca pelo histórico e se o foco permanece visível. Registre navegador e leitor utilizados. Não classifique uma combinação que não foi observada.

## Primeiros passos com Python

Use os mesmos procedimentos de consentimento e retenção do piloto. Para a [prévia dos cursos](http://127.0.0.1:19487/#/pt/courses), dispense as edições fictícias. Convide pessoas que nunca programaram. Quem conduz deve evitar apontar os botões ou antecipar o significado das palavras em inglês.

1. **Primeiro contato.** “Chegaram oito caixas de manhã e seis à tarde. Descubra onde fazer essa conta e me mostre o resultado.” Em inglês, “Eight boxes arrived this morning and six this afternoon. Find where to calculate the total and show me the result.” Observe se a pessoa identifica o editor, executa, lê a saída e entende como tentar de novo.
2. **Depois do primeiro projeto.** “Uma van leva seis caixas. Amanhã teremos doze ou treze. O que você diria a quem dirige?” Em inglês, “A van holds six boxes. Tomorrow we’ll have twelve or thirteen. What would you tell the driver?” Observe como a pessoa distingue cargas cheias de viagens totais.
3. **Transferência após P03.** “O lote L7 foi corrigido na origem para cinco caixas. Refaça o arquivo substituindo o valor antigo e diga se já pode confirmar os dois pedidos.” Em inglês, “The supplier corrected batch L7 to five boxes. Replace the old count, rerun the report and decide whether to confirm both requests.” O verificador automático continua usando o cenário original. Avalie a saída do novo caso separadamente.

**Para quem revisa.** A van precisa de duas e três viagens. No fechamento original, cinco aceitos, três inválidos e um reenvio explicam nove mensagens. O arquivo final contém 12 caixas no norte e 9 no sul. Falta uma no sul. Após a substituição, o norte mantém 12 e o sul passa a 11. Aceite uma justificativa que confira as contagens, detalhe os dois saldos e explique a decisão sem compensar pontos entre si. Registre em quais etapas a pessoa precisou de ajuda.

**Segunda autoria.** Em uma cópia local, peça a outra pessoa que mude o exemplo, ajuste a explicação nos dois idiomas e atualize os casos esperados. Anote o tempo gasto em conteúdo, testes e correções, bem como qualquer necessidade de alterar o motor. Registre no processo de revisão quem avaliou a edição e o que permanece pendente.

## Lógica de programação e pensamento computacional

### Preparar a sessão de Lógica

Rode **`make logic-pilot`** na raiz com Git, Make, Python 3.10+ e Node 22. O terminal mostra dois endereços temporários. Mantenha **Observador** em uma janela privada e apresente somente a janela **Aluno**. O curso abre como visitante e funciona no próprio computador. Ao fechar a janela, perde-se o trabalho do editor. Combine encontros que terminem entre atividades. Encerre o servidor com Ctrl+C.

- **Para ensaiar**, mantenha “Ensaio fictício”. Escolha uma tarefa, abra o pedido e, se houver, a aula. Confira na janela do aluno se o editor começa no estado esperado. Abra o guia de observação somente na sua janela. Mostre a mudança depois de ouvir a primeira solução. Para o estúdio e a horta, entregue apenas o cartão e papel em branco.
- **Para revisar**, escolha “Revisão independente”. Outra pessoa deve trabalhar nas 26 unidades completas em cada idioma, com uma ficha por idioma. Peça que resolva cada projeto a partir do enunciado antes de ler o gabarito. Em cada unidade, compare a instrução com o rótulo do controle, a resposta com os dados e o feedback com o erro cometido. Registre problemas editoriais por unidade e etapa, sem copiar respostas. “Falta segunda leitura” mantém a revisão aberta.
- **Para observar iniciantes**, combine uma tarefa por vez e informe o tempo previsto. Os 30 minutos sugeridos no convite geral podem servir para uma sondagem. P05 e P06 têm previsão de uma hora **cada**. Respeite os pré-requisitos do [plano de formação](FORMACAO.md#1--lógica-de-programação-e-pensamento-computacional). Reserve o desafio de transferência para depois de P06. No retorno, de preferência três dias depois, confirme se o caso é novo antes de mostrar o pedido. Se a pessoa já conhece o estúdio, use a horta. A ficha aceita uma única variante por pessoa.
- **Nos dois modos com pessoas**, siga o [consentimento e descarte](#convite-e-consentimento), inclusive no retorno. Use um navegador limpo a cada sessão. Combine o prazo de exclusão, forneça o código e registre somente as opções da ficha. Respeite a retirada mesmo depois de baixar uma cópia. Feche a janela do aluno e apague eventuais arquivos da atividade.
- **Para registrar**, inicie o relógio depois de ler o pedido. Marque a espera pelo computador separadamente. Pause em intervalos e antes de preencher a ficha. Registre a atividade e baixe o JSON. A ficha só existe na memória até o download. “Reiniciar atividade” descarta as marcações atuais e mantém os registros anteriores. Para voltar, use “Retomar ou comparar fichas” e a cópia mais recente. A retomada recupera as observações, sem respostas nem estado do editor. Se o projeto mudou, use `PILOT_REV=0123456789 make logic-pilot` com o início do commit exibido na sessão original.

### O que observar

Os links de cada pedido, em português ou inglês, ficam na ficha. Os pontos abaixo são para quem conduz a sessão. Evite antecipar os passos ou ler o gabarito em voz alta.

1. **Prever e voltar.** “O grupo de cinco vai viajar? Mostre a decisão que explica isso.” Em inglês, “Will the group of five travel? Show me the decision that explains why.” Observe se a pessoa encontra o saldo antes de B, em vez de adivinhar pelo total final.
2. **Construir sem modelo.** Em P02, peça que crie regras e uma fila que mostre por que precisa de bilhete. “O que mudaria se todos tivessem bilhete?” Em inglês, “What would change if everyone had a ticket?” Observe se distingue a fila experimental das filas usadas pelo avaliador.
3. **Mudar o contexto.** Depois de P04, proponha um almoxarifado com cinco lanternas e pedidos autorizados de 2, 4 e 3. “Atenda na ordem e pule o pedido que não couber. O que muda se precisar parar nele?” Em inglês, “Fill requests in order and skip any request that does not fit. What changes if you must stop there?” Para o observador, sobram zero e três lanternas respectivamente. Peça um teste em que o último pedido caiba exatamente.
4. **Acompanhar uma linha.** Em 05.03, peça para mostrar duas passagens pela atribuição que aumenta a contagem. “Como você percebeu que o programa contou uma porta duas vezes?” Em inglês, “How did you figure out that the program counted a door twice?” Observe se a pessoa distingue contagem de posição e se consegue escolher onde acrescentar o avanço.
5. **Criar e revisar.** Em P05, peça uma solução pela primeira vez sem abrir a pista. “Se outra turma ocupar a segunda porta, você terá de mudar o programa?” Em inglês, “If another class takes the second locker, will you have to change your program?” Use uma fileira inicialmente livre para essa variação. Peça a previsão e a demonstração. Observe se a pessoa consegue explicar a primeira vaga devolvida e uma recusa sem consultar o gabarito.
6. **Custo da busca.** Em 06.03, pergunte “E se eu só quisesse saber do primeiro livro?” Em inglês, “What if I only wanted to know about the first book?” Em seguida peça quatro buscas por um código ausente. Observe se a pessoa inclui a preparação e distingue leituras da lista de consultas ao índice. Verifique se consegue dar uma razão para manter a ordem original.
7. **Conferência.** Em P06, observe se o aluno percebe que a mesma quantidade de códigos esperados e distintos pode esconder um livro ausente. Os dois turnos têm quatro confirmações, duas repetições, um código de fora (90) e um ausente (67). O primeiro a se repetir é 35 no A e 12 no B. Peça que outra pessoa execute as instruções que o aluno escreveu na oficina sem ver a simulação.
8. **Transferência inédita.** Depois de P06, entregue somente este enunciado. “O estúdio tem três microfones para os convidados 83, 46, 12, 61 e 29. Chegaram pedidos de 91, 46, 46, 83, 61 e 12. A equipe atende por ordem de chegada, um microfone por convidado. Escreva como organizar a entrega e quem fica aguardando.” Em inglês, “The studio has three microphones for guests 83, 46, 12, 61 and 29. Requests came from 91, 46, 46, 83, 61 and 12. The team serves guests in arrival order, one microphone per guest. Write instructions for handing them out and identify who waits.” Para quem observa, recebem 46, 83 e 61. O 12 aguarda, o 91 não é convidado e o 29 não fez pedido. Inverta as posições da primeira e da última mensagem e peça nova previsão. Agora recebem 12, 46 e 83, e 61 aguarda. Anote se a pessoa explica a mudança sem consultar o exemplo anterior.
9. **Acesso.** Repetir a edição de uma regra e a leitura do saldo por teclado e com leitor de tela. Registrar rótulos confusos, como a pessoa volta ao grupo com erro e se identifica a diferença entre espera e fim da fila.

### Como interpretar as fichas

Aplique a [rubrica dos projetos](FORMACAO.md#critérios-de-aprendizagem-e-publicação). Uma tentativa sem evidência recebe zero. Um critério que ninguém teve oportunidade de observar fica sem nota. Para clareza, procure instruções que outra pessoa consiga executar. Para execução, confira decisões intermediárias e saídas. Para cobertura, peça um limite e um caso que falhe. Para adaptação, mude uma condição e peça uma previsão antes de executar. Não atribua avanço automático por uma nota.

**Compare fichas da mesma revisão, modalidade e idioma.** Use uma por pessoa e somente a última cópia. O resumo interno exige três fichas distintas e omite recortes pequenos. Para o estúdio e a horta, inclui apenas o primeiro contato confirmado e separa os intervalos. Um código distingue fichas, sem comprovar que pertencem a pessoas diferentes. O observador precisa garantir essa separação.

**Tempo de aula e tempo de sondagem são medidas diferentes.** Selecione “Aulas e projetos completos” para medir do primeiro enunciado até a última parte. Não registre o mesmo trabalho outra vez como tarefa pontual. A mediana de um módulo vem da soma dos tempos ativos de cada ficha que concluiu todas as suas unidades, incluindo o projeto. Confira também interrupções, barreiras e ajuda antes de ajustar a previsão. Medianas de ensaios ou de revisão editorial ficam fora da estimativa de aprendizagem.

**Antes de abrir o curso**, registre a revisão independente por idioma, quais pontos exigiram correção, o resultado da nova tentativa e os tempos observados por módulo. Verifique separadamente o uso com teclado e leitor de tela. Se faltar uma explicação reproduzível, uma transferência inédita ou evidência de acesso, mantenha a edição em prévia. Ainda não há resultados de participantes.

Para a conferência técnica, rode `make check` e `make logic-pilot-check` com as dependências de `make setup` disponíveis. O segundo comando usa o índice do Git. O [recálculo](tools/pilot/check-logic.mjs) usa os dados dos projetos e os cartões. O [ensaio de navegador](tools/sql-web/logic-pilot.mjs) testa as duas janelas sem acessar contas reais.

## Python — Fundamentos da linguagem · F04 a F06

Use a prévia local e as regras de consentimento deste roteiro. Trabalhe com os dados fictícios da bilheteria. Registre como a pessoa chegou à resposta e qual ajuda usou. A revisão pode ser feita em encontros separados. Não é necessário refazer as 21 horas na presença de um observador.

1. **Duas filas.** Abra a [simulação de encaixe](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/04.02/step-2). Antes de executar, peça que a pessoa diga onde o novo código vai aparecer. Depois, pergunte como ela saberia se duas listas com os mesmos bilhetes são independentes. Observe se consegue demonstrar a diferença no painel e aplicar a ideia à primeira família de 04.03.
2. **Um turno novo.** Na [aula dos turnos](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/05.03/step-2), peça uma chamada sem fila e outra com uma lista vazia fornecida pelo balcão. Que objeto cada chamada deve devolver? Observe se a pessoa diferencia ausência de uma lista vazia.
3. **Uma política que ninguém viu.** Depois de [P05](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P05/step-3), use uma cópia do arquivo baixado. Peça uma função que só aceite grupos de tamanho par, respeitando as vagas. Com sete lugares e fila `[3, 4, 2, 2]`, espere `([4, 2], 1)`. Rode a política anterior de novo. Confira se outra pessoa consegue trocar a regra seguindo a documentação do aluno.
4. **Cobrança sem exceção.** Na [aula de diagnóstico](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/06.01/step-2), selecione o caso de dois dígitos. Peça uma entrada mínima que provoque o mesmo erro de cobrança sem interromper o programa. Observe se a pessoa distingue a linha que prepara o valor da linha que converte o texto.
5. **Nota ao suporte.** No [lote de reservas](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/06.04/step-2), peça que a pessoa informe a linha e o motivo da rejeição. Confira se preserva as outras quantidades e omite a referência privada. Troque para o caso de integração e peça que explique por que o chamador deve receber a exceção.

Se a pessoa trava na interface, registre o controle e o texto que procurou. Se ela encontra o controle e erra a previsão, anote a hipótese que usou. Essa distinção orienta a próxima revisão da aula. As tarefas acima são um roteiro de observação. Ainda faltam sessões com participantes.

## Python — Fundamentos da linguagem · F07 a F09

Use somente os casos fictícios da prévia. A pessoa pode estudar no celular e voltar à parte do terminal em outro encontro. Se ela não tiver permissão para instalar programas, registre essa limitação separadamente. Dispense capturas do caminho pessoal, do nome de usuário e da tela de terminal.

1. **Arquivo com uma surpresa.** Na [leitura de CSV](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/07.04/step-2), peça uma previsão sobre o segundo arquivo antes de executar. Observe se a pessoa consegue distinguir o cabeçalho, a quebra entre aspas e o fim do registro. Na volta do JSON, peça uma mudança que passaria despercebida se a única comparação fosse de contagem.
2. **O pedido a mais.** No [projeto](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P08/step-2), proponha uma entrada nova com 0, 5, −2, 3 e 9. Peça duas vendas. Observe se a pessoa escolhe parar ao aceitar 3. Troque o limite para zero e pergunte se pode ler o primeiro registro. Peça que provoque e explique ReadAhead.
3. **Entrega a outra pessoa.** Na [última aula](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/09.04/step-2), entregue só o ZIP e o roteiro do aluno a alguém que ainda não conhece o material. Observe a escolha do interpretador, o primeiro erro e a primeira execução bem-sucedida. Mude a capacidade para 4. Para 11 pessoas, são 3 viagens. Peça outra capacidade que altere esse total e uma previsão antes de rodar.

Anote a primeira instrução ambígua e as palavras usadas para pedir ajuda. As conferências automáticas em Linux ainda precisam ser complementadas por observação em outros sistemas e por revisão humana nos dois idiomas.

## Python — Fundamentos da linguagem · F10 a F12

Faça a sessão com os dados fictícios. Combine com a pessoa se ela autoriza a leitura do código que escreveu. Revise os arquivos antes de executar um projeto recebido. Use uma pasta nova em um ambiente descartável sem credenciais e sem acesso à rede. Dispense o compartilhamento de tela com caminhos pessoais.

1. **Estantes independentes.** Abra [10.03](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/10.03/step-2). Com três exemplares em A e um em B, retire dois de A e tente devolver três. Peça uma previsão. Espere A com um e B com um. Observe se o aluno distingue o saldo atual da capacidade.
2. **Teste que protege uma regra.** Em [11.02](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/11.02/step-2), retire a asserção de aprovação. Peça para identificar qual implementação passa por engano e propor um caso novo. Verifique se a pessoa sabe por que um teste que falha pode ser o resultado procurado.
3. **Entrega independente.** Distribua apenas os arquivos de partida de [P12](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P12/step-2). Uma pessoa escreve a ferramenta e outra recebe os arquivos, os testes e o guia, sem explicação oral. Registre a primeira dúvida. Na entrada de exemplo, espere recusas 2, 4 e 6. Peça duas renovações em vez de uma e confira se a recusa 4 desaparece sem alteração no leitor. Anote se a pessoa precisou recorrer ao projeto com apoio.
4. **Transferência.** No [diagnóstico](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/12.04), peça uma previsão para as linhas 0, 12, vazia e 8 com limite 2. Espere None, 12 e uma linha vazia ainda disponível. Peça para aceitar zero e identificar qual teste deve mudar. Observe o que o aluno tenta antes da primeira pista.

Registre, em cada tarefa, o que a pessoa realizou sozinha, o que exigiu uma pista e o que ainda precisa retomar. Uma entrega reproduzível deve preservar movimentos válidos, rejeitar operações impossíveis, manter o leitor independente da política e incluir instruções e um teste novo. Separe uma dificuldade de uso do terminal de uma dificuldade com a regra. Compare a compreensão de “renovação”, “renewal”, “posição” e “record number” com leitores de cada idioma. Não há resultados de sessões reais registrados nesta etapa.

## Python para dados · Rede de bicicletas

**Pronto para a primeira sessão independente.** Os testes técnicos usam os exemplos da autoria. Ainda precisamos observar a passagem do navegador para o terminal com leitores de português e inglês. Não registrar nomes, dados de contas nem respostas pessoais.

1. Abra a [estação](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/01.01/step-2). Peça que a pessoa descreva 08h15 e 08h30 sem mostrar a explicação. Pergunte por quanto tempo faltaram bicicletas. Acompanhe se ela percebe o limite das observações.
2. Em P03, peça uma parada depois de ler a segunda página, antes de confirmar. A pessoa deve prever o próximo cursor, retomar a leitura e explicar como comprovou que nenhum ID apareceu duas vezes.
3. Oriente a pessoa a abrir o kit na língua escolhida e seguir o README a partir de uma pasta vazia. Observe o primeiro ponto de dúvida, as versões, o tamanho da amostra e o tempo de instalação separado do estudo. Em P06, peça uma chave órfã e uma estação sem fechamento.
4. Em P12, peça que o autor entregue a pasta e outra pessoa faça a conferência. A pessoa que recebe não deve precisar copiar arquivos de outro ambiente. Observe se ela consegue distinguir uma gravação interrompida do relatório publicado.
5. **Variação reservada ao observador.** Acrescente ao final de pages.json uma página com uma leitura da estação C no primeiro horário de 2 de maio, revisão 1, estoque zero. Peça uma previsão antes de executar `python network.py 5`. O dia 1º deve manter o arquivo. O dia 2 passa a cinco leituras, três zeros e duas estações retidas. C continua abaixo do threshold. Repetir não altera o resultado. Solicite uma comparação com uma cópia limpa.
6. Avalie contrato, execução, testes e adaptação de 0 a 2 por critério conforme [a rubrica](FORMACAO.md#critérios-de-aprendizagem-e-publicação). Registre apenas resultados agregados, hesitações e sugestões. Repita no segundo idioma e num computador modesto. As 54 h incluem as entregas e ainda precisam de aferição.
