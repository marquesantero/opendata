# Da primeira decisão ao primeiro pipeline

[Roadmap](ROADMAP.md#16--lógica-de-programação-e-pensamento-computacional) · [Abrir a prévia local](tools/courses/README.md) · [Conduzir o piloto](PILOTO.md#lógica-de-programação-e-pensamento-computacional)

Um aluno consegue alterar uma linha e obter a resposta certa. Como descobrir se ele saberia começar com a tela vazia? A cada curso, vamos retirar parte da ajuda e propor uma situação que ele ainda não viu.

1. **Lógica de programação e pensamento computacional** · Descrever uma solução que outra pessoa consiga executar. Os seis módulos estão [em prévia](courses/logic/2026.12/course.json).
2. **Python — Fundamentos da linguagem** · Traduzir uma solução em um programa que outra pessoa consiga executar, testar e alterar. Os [12 módulos](courses/python-foundations/2026.12/course.json) estão em prévia local.
3. **Python para dados** · Produzir um conjunto de dados confiável, explicar perdas e repetir o processamento com segurança. Os [12 módulos](courses/applied-python-data/2026.12/course.json) estão em prévia local.

A [oficina Primeiros passos com Python](courses/python-for-data/2026.12/course.json) fica disponível para quem quer experimentar a linguagem no intervalo entre os dois primeiros cursos. A edição mantém o endereço e os registros de estudo. Concluí-la não dispensa os projetos de Fundamentos. Engenharia de Dados continua independente.

## Como escolher onde começar

- **Nunca programei.** Comece na travessia. Você só precisa comparar números, somar e subtrair. O primeiro contato com símbolos vem acompanhado de uma leitura em voz alta.
- **Já consigo formular regras.** Tente o projeto dos tablets sem abrir a solução. Se conseguir explicar os saldos e adaptar a regra de parada, tente criar o programa de P05. Se conseguir iniciar a busca, avançar e justificar a parada, tente P06. Quem consegue distinguir ordem de chegada, identidade e quantidade e explicar sua estratégia pode experimentar Fundamentos. Se o saldo se perder, retome 01.03 e 03.02. Se o problema for a ordem das decisões, retome 02.03 e 03.03.
- **Já programo.** Para entrar em Python para dados, tente ler um arquivo sem carregar tudo na memória, separar linhas inválidas e testar a transformação em uma função isolada. As revisões indicadas são F05, F07, F08 e F11.

As entradas são recomendações. O catálogo deve manter acesso direto às aulas e um histórico por curso, edição e perfil. Os tempos abaixo incluem prática e projetos e são estimativas de autoria. Validar com iniciantes antes de anunciar duração.

## 1 · Lógica de programação e pensamento computacional

**Primeira sequência em prévia** · 20 aulas, seis projetos, 78 etapas por idioma, 15 h 10 min estimadas. Aulas na ordem abaixo, com um projeto ao fim de cada módulo. A execução começa com exemplos resolvidos, passa por correções e chega à construção das próprias regras. Em cada projeto o aluno também registra como chegou à solução. Em P06, pode escrever e baixar essa explicação na própria atividade.

### L01 · Como uma decisão muda a próxima · 1 h 50 min

Sem pré-requisito de programação. Material de apoio sugerido para todas as aulas de lógica — papel e lápis ou um editor de texto.

- **01.01** · Prever quem embarca, avançar uma instrução, voltar e mudar a ordem da fila. Identificar duas viagens com o mesmo total e passageiros diferentes.
- **01.02** · Separar dados de entrada, regras, saídas e detalhes dispensáveis. Ordenar ações de acordo com a informação que cada uma usa.
- **01.03** · Ler uma atribuição, identificar o valor anterior e conferir a soma de vagas e passageiros após cada ação.
- **P01 · Passagem de plantão.** Entregar um teste de mesa e instruções para uma segunda fila. A pessoa que lê deve chegar aos mesmos saldos sem perguntar o que fazer quando um grupo não cabe.

### L02 · Condições e prioridade · 2 h 10 min

Requer o registro de estado de L01. Agora o aluno altera o procedimento.

- **02.01** · Comparar “caber” com “sobrar espaço”. Reproduzir o erro no limite exato e corrigir a comparação.
- **02.02** · Prever combinações de tamanho e bilhete. Trocar OU por E e explicar como a negação muda uma decisão.
- **02.03** · Investigar uma regra que nunca é consultada. Ordenar as verificações e transferir a ideia para descontos no cinema.
- **P02 · Bilheteria.** Começar com a lista vazia. Aceitar soluções equivalentes. Exigir exemplos que isolem bilhete e capacidade e uma descrição que dispense os nomes dos controles.

### L03 · Repetição e contagem · 2 h 10 min

Requer as condições de L02 e o saldo de L01.

- **03.01** · Testar uma lista vazia e um primeiro grupo grande demais. Apontar o que garante que um atendimento termina.
- **03.02** · Acompanhar chamadas, grupos aceitos e pessoas em três colunas. Reconciliar o total por duas contas independentes.
- **03.03** · Comparar passar ao próximo com encerrar. Distinguir “esperou” de “nem foi chamado”.
- **P03 · Última partida.** Montar a política de reservas e apresentar dois relatórios para a mesma fila. Explicar qual alteração permite ocupar as duas últimas vagas e quem ganha prioridade.

### L04 · Depuração, funções e transferência · 2 h 25 min

Requer o percurso de uma lista de L03. A partir daqui, o aluno escolhe o que testar.

- **04.01** · Achar a primeira divergência apesar do total correto. Reduzir a fila a um contraexemplo de um grupo e guardar um teste de regressão.
- **04.02** · Definir uma função por parâmetros e resposta. Separar consultar de atualizar. Descobrir por que a função precisa mudar se os lugares tiverem de ser contíguos.
- **04.03** · Isolar uma condição de cada vez, combinar pedidos para revelar erros de saldo e identificar entradas que a simulação não representa.
- **P04 · Kits da escola.** Entregar pseudocódigo próprio, saldos por turma, três casos inéditos e uma explicação da mudança de política. Conferir o primeiro cenário na bancada e resolver a mudança à mão. Reservar uma nova fila para a revisão por outra pessoa.

### L05 · Do papel ao programa · 3 h 15 min

Requer P04. A pergunta da estante em 04.02 volta na biblioteca da escola. Um grupo precisa guardar objetos em armários vizinhos. Os alunos passam a escrever inclusive as instruções que iniciam, repetem e encerram a busca. A [prévia](http://127.0.0.1:19487/#/pt/logic/2026.12/05.01) dispensa instalação.

- **05.01 · Qual porta vamos olhar?** Ler uma atribuição e acompanhar o caminho escolhido por uma condição. Corrigir a tentativa de consultar a porta zero. Explicar por que zero ainda pode ser uma resposta válida.
- **05.02 · Por que voltamos à mesma porta?** Comparar duas visitas à mesma linha com memória idêntica. Corrigir o avanço da posição e descobrir a primeira vaga. Testar a fileira cheia e justificar a posição da instrução que devolve zero.
- **05.03 · Quantas chaves sobraram?** Investigar o caso em que a contagem aumenta, mas o programa continua examinando a mesma porta. Pausar em uma linha, comparar duas passagens, inserir uma atribuição e repetir a medição. Explicar por que foi necessário limitar o número de instruções.
- **05.04 · As vagas ficam juntas?** Distinguir total de vagas de comprimento do trecho atual. Zerar a contagem quando o trecho é interrompido e recuperar a posição inicial a partir da última porta.
- **P05 · Organize o guarda-volumes.** Montar o programa em branco. Reservar três armários, depois dois e receber um novo pedido de dois. Entregar o algoritmo, os resultados justificados e uma fileira inédita em que as vagas estejam separadas. Na revisão, trocar a fileira e o tamanho do grupo sem editar o programa.

O corretor compara as respostas em todas as 510 fileiras de uma a oito portas. Para busca de vizinhos, combina cada fileira com quatro tamanhos de pedido. Aceita algoritmos equivalentes. A reserva é uma ação do aluno após uma resposta correta na fileira atual. A correção automática não atribui nota à justificativa nem exige que o aluno tenha feito as três reservas.

### L06 · Coleções e estratégias de resolução de problemas · 3 h 20 min

Requer P05. No balcão da biblioteca, a equipe precisa distinguir o exemplar físico de cada passagem pelo leitor. O número na etiqueta identifica o exemplar. O número de chegada identifica uma leitura. A [estante](http://127.0.0.1:19487/#/pt/logic/2026.12/06.01/step-2) permite mudar os registros e os pedidos sem alterar o enunciado que vale para o progresso.

- **06.01 · O livro voltou?** Prever onde a busca para. Contrastar a primeira ocorrência, uma busca sem sucesso e uma lista vazia. Explicar por que duas buscas que devolvem zero podem exigir trabalhos diferentes.
- **06.02 · Sete leituras, quantos exemplares?** Contar códigos distintos, passagens por exemplar e leituras extras. Escolher o que conservar para responder sobre existência, frequência e posição. Construir um par de sequências com as mesmas quantidades e histórias diferentes.
- **06.03 · Vale a pena preparar um índice?** Comparar buscas independentes e um mapa de primeiras posições. Contar leituras da lista e consultas ao mapa separadamente. Trocar um pedido fácil por quatro ausências. Discutir o custo de atualizar o mapa e o que muda quando todos os pedidos são conhecidos de antemão.
- **06.04 · O que muda quando ordenamos?** Identificar a primeira repetição em duas ordens. Restaurar a sequência pela identificação original. Mostrar uma entrada que esconde o erro de usar a cópia ordenada para reconstruir a primeira ocorrência de um alerta.
- **P06 · Feche o turno da biblioteca.** Classificar os sete registros de cada turno, localizar a ausência, reconciliar os totais e explicar a mudança no primeiro alerta. A seguir, criar do zero instruções para uma oficina de bicicletas com dois horários e confrontá-las com duas manhãs diferentes. Inventar e testar uma terceira manhã. Baixar o texto de cada entrega para revisão.

O verificador de P06 confere os registros, as ausências e a ordem dos atendimentos. A prática adicional aceita inclusive um dia sem mensagens. A justificativa, a escolha do caso inédito e a capacidade de outra pessoa executar as instruções pertencem à [revisão humana](PILOTO.md#lógica-de-programação-e-pensamento-computacional).

## 2 · Python — Fundamentos da linguagem

**Prévia local de F01 a F12** · [Abrir o curso](http://127.0.0.1:19487/#/pt/courses/python-foundations/2026.12). As 51 aulas e os quatro projetos têm previsão de 46 h, incluindo a prática no terminal. Entrada por P04 ou diagnóstico equivalente. Cada módulo parte do anterior, exceto quando a dependência está indicada. O aluno começa em um editor no navegador. Ao final reproduz o programa em uma pasta local. Não exigir instalação para as primeiras aulas.

1. **F01 · Ler um programa — 2 h.** Partir de duas decisões escritas em português. Prever a ordem de execução, diferenciar expressão, instrução e saída. Corrigir uma linha com erro de sintaxe e outra com nome inexistente. Entregar uma explicação da linha que falhou.
2. **F02 · Valores e nomes — 3 h.** Associar nomes a objetos, converter texto e preservar zeros em identificadores. Comparar inteiros, decimais, booleanos, strings e None. Exercício de recibo com quantidade vazia, código 007 e preço em centavos. Testar o que acontece ao trocar o tipo.
3. **F03 · Decisões e laços — 4 h.** Implementar as regras de L03 com if, elif, for, while, break e continue. Depurar um laço sem avanço e um erro de fronteira. **Projeto de embarque** em arquivo vazio, com casos de igualdade, fila vazia e reserva interrompida.
4. **F04 · Coleções e referências — 5 h.** Selecionar lista, tupla, conjunto ou dicionário. Praticar índices, fatias, desempacotamento e cópias. Visualizar duas variáveis apontando para a mesma lista e encontrar uma mutação indesejada. Entregar um catálogo que preserve a ordem e detecte códigos repetidos.
5. **F05 · Funções e escopo — 4 h.** Requer F03 e F04. Separar cálculo de exibição, retorno de efeito colateral, parâmetros posicionais de nomeados. Corrigir argumento padrão mutável. Escrever funções pequenas com documentação, anotações de tipo e testes de exemplo. **Projeto de reservas** com políticas intercambiáveis.
6. **F06 · Falhas e diagnóstico — 3 h.** Ler um traceback de baixo para cima. Reproduzir, reduzir e corrigir um erro. Tratar exceções específicas, propagar as demais e testar uma pré-condição. Entregar uma mensagem clara com indicação da linha problemática e sem dados sensíveis.
7. **F07 · Texto, arquivos e recursos — 4 h.** Requer F05 e F06. Trabalhar com pathlib, codificação, quebras de linha, with, CSV e JSON. Lidar com separador em campo entre aspas, arquivo vazio e caracteres acentuados. Entregar ida e volta do arquivo com contagem preservada.
8. **F08 · Iteração e memória — 4 h.** Comparar lista, compreensão, iterador e gerador. Observar consumo único, produzir lotes com yield e encerrar a leitura antecipadamente. **Projeto de leitura incremental** com gerador que falha se o leitor consumir mais registros do que precisa.
9. **F09 · Módulos e ambiente — 4 h.** Após F07, separar módulo, pacote e ponto de entrada. Reproduzir uma importação incorreta, criar ambiente virtual, instalar dependências isoladas e registrar versões. Entregar instruções testadas em uma pasta vazia. Oferecer um kit local para o que o navegador não reproduz.
10. **F10 · Modelar comportamento — 4 h.** Após F05 e F09, comparar um dicionário, uma função e uma classe. Criar uma dataclass, proteger um saldo e compor regras sem estado global. Explicar quando uma função simples já resolve o problema. Testar dois estoques independentes.
11. **F11 · Testes e manutenção — 4 h.** Requer F08 a F10. Escrever casos parametrizados, usar diretórios temporários, isolar relógio e arquivos, registrar erros com logging. Introduzir uma falha proposital e mostrar qual teste a detecta. Revisar nomes e responsabilidades de funções.
12. **F12 · Projeto de conclusão — 5 h.** Criar uma ferramenta de empréstimos a partir de uma pasta vazia. Receber movimentações, recusar devoluções impossíveis, preservar registros válidos e exportar saldo e rejeições. Entregar módulos, instruções, exemplos e testes. Uma segunda pessoa executa o projeto e altera a política de renovação sem modificar o leitor.

**Como praticar em F04 a F06**

- Na [fila compartilhada](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/04.02/step-2), execute antes de editar. Compare os números dos objetos. Depois de copiar a lista, explique por que dois conteúdos iguais podem mudar separadamente. No catálogo, preserve a ordem dos códigos e dos reenvios.
- Na [cotação](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/05.02/step-2), alterne entre o programa e as duas funções na mesma chamada. No [projeto de reservas](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P05/step-2), comece com um editor vazio. Use a terceira etapa para testar uma política própria sem perder a primeira solução.
- No [diagnóstico de cobrança](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/06.01/step-2), vá da última linha do traceback à chamada que forneceu o texto. No [lote final](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/06.04/step-2), diferencie a linha do programa da linha dos dados e verifique se a mensagem protege a referência do pedido.

O painel oferece pergunta, pista e exemplo análogo. O aluno pode rever a execução gravada, comparar escopos e localizar exceções. A clareza do código, a justificativa das decisões e o uso por outra pessoa exigem revisão humana.

**Como praticar em F07 a F09**

- Comece pelo [arquivo da bilheteria](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/07.03/step-2). Alterne entre o texto, as quebras e os bytes. Em seguida, abra o CSV com uma quebra dentro do nome. Compare linhas físicas e registros lógicos. Reabra o JSON e confira o código 007.
- No [projeto de leitura incremental](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P08/step-2), preveja a última leitura necessária. Use a régua para rever os registros consumidos. Compare o laço que interrompe a leitura com uma tentativa de converter toda a origem em lista. Os dois programas podem parecer equivalentes em um arquivo pequeno.
- Na [aula de módulos](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/09.01/step-2), baixe o ZIP e leia o projeto. Na aula de ambiente, confira o interpretador. Na última aula, instale a dependência que acompanha o kit e mude a capacidade. O navegador simula os diagnósticos. A entrega inclui a reprodução no terminal com Python 3.10 ou superior, venv e pip.

**Como praticar em F10 a F12**

- Compare a [simulação de retirada](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/10.01) com as [duas estantes](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/10.03). A simulação não muda o saldo. Na operação real, confira o saldo de cada estante antes e depois da tentativa.
- Na [aula de asserções](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/11.02/step-2), escreva um teste para a primeira renovação e outro para o limite. Retire um de cada vez e identifique a falha que escapou. Depois, reproduza as datas, os arquivos ausentes e os avisos sem dados privados.
- No [projeto de empréstimos](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/P12), acompanhe o quarto registro com os dois limites de renovação. Na entrega independente, use os arquivos de partida e programe os módulos em uma pasta nova. O botão de baixar o projeto com o código do editor fornece uma versão com apoio para comparar depois da tentativa.
- No [diagnóstico de saída](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/12.04), resolva uma situação nova. Explique como a função lida com uma linha inválida e como comprovar que a posição de leitura foi preservada. A decisão de seguir para Python para dados também considera o código, os testes e a reprodução do projeto por outra pessoa.

## 3 · Python para dados

**[Prévia local em português](http://127.0.0.1:19487/#/pt/courses/applied-python-data/2026.12)** · [English](http://127.0.0.1:19487/#/en/courses/applied-python-data/2026.12). As 22 aulas e os três projetos somam 54 h estimadas, incluindo os laboratórios no computador. Recomenda-se concluir F12 ou resolver o [diagnóstico](http://127.0.0.1:19487/#/pt/python-foundations/2026.12/12.04). A aula 04.01 inclui uma revisão de SELECT, JOIN e GROUP BY e acesso à área de SQL.

O fio condutor é um serviço de bicicletas compartilhadas. Estações enviam eventos atrasados, arquivos corrigidos e leituras em fusos diferentes. O aluno deve informar quando a rede ficou sem bicicletas e o grau de confiança nessa resposta.

1. **D01 · Pergunta, granularidade e contrato — 3 h.** Identificar o que representa uma linha, escolher chave, unidade, fuso e instante de corte. Comparar evento de retirada com fotografia do estoque. Escrever três perguntas que os dados não respondem e definir a saída diária por estação.
2. **D02 · Arquivos imperfeitos — 4 h.** Após D01, ler CSV, JSON e JSON Lines, preservar identificadores e validar cabeçalhos, nulos e tipos. Separar registro inválido de arquivo ilegível. Entregar contagens por motivo, origem e linha com reconciliação do total recebido.
3. **D03 · APIs — 4 h.** Após D02, usar respostas locais paginadas com cursor, repetição, falha temporária e ausência de campo. Simular timeout, limite de tentativas e retorno parcial. **Projeto de coleta** com retomada após a segunda página e prova de que repetir a coleta não duplica eventos.
4. **D04 · SQL e Python — 4 h.** Após D02 e a revisão de SQL, usar conexão local, consulta parametrizada e transação. Comparar filtrar na origem com trazer tudo. Testar rollback de uma carga interrompida. Entregar agregado por estação sem multiplicar viagens por tarifas.
5. **D05 · NumPy — 4 h.** Após D02, inspecionar shape e dtype, usar máscaras, operações vetorizadas e broadcasting. Comparar fatia e cópia. Calcular ocupação com capacidade zero e leitura ausente. Confrontar os resultados com um laço simples em uma amostra pequena.
6. **D06 · pandas — 5 h.** Requer D04 e D05. Selecionar, converter tipos, tratar datas, combinar tabelas, agrupar e usar janelas. Testar cardinalidade de join e horário de verão. **Projeto de conciliação** entre viagens e saldo observado, com relatório das estações que não fecham.
7. **D07 · Arrow e Parquet — 4 h.** Após D06, declarar esquema, inspecionar metadados, escolher colunas, comparar compressão e particionamento. Exercício com um mês de tipos divergentes. Entregar arquivos relidos, comparar nulos e demonstrar o efeito de particionar por uma chave de alta cardinalidade.
8. **D08 · Polars e planos de execução — 4 h.** Após D07, portar uma transformação, comparar execução imediata e lazy, localizar filtros e projeções no plano. Verificar igualdade após ordenar, padronizar nulos e declarar tolerâncias numéricas. Justificar a escolha de biblioteca para uma segunda equipe.
9. **D09 · Volume e custo — 4 h.** Após D08, gerar dados em escala configurável, ler em lotes e medir tempo, memória e bytes processados. Comparar média global com média de médias em lotes desiguais. Entregar execução com limite de memória e resultados equivalentes em dois tamanhos.
10. **D10 · Qualidade e observabilidade — 4 h.** Requer D03 e D06. Introduzir atrasos, duplicatas, chaves órfãs e estações silenciosas. Medir cobertura e atraso. Justificar um threshold e demonstrar tanto um alerta excessivo quanto uma falha silenciosa. Entregar decisão de publicar ou reter com evidências.
11. **D11 · Incremental e recuperação — 5 h.** Requer D07, D09 e D10. Definir chave de reprocessamento, marcador de avanço, tratamento de correções e escrita temporária. Interromper entre escrita e confirmação, retomar, verificar idempotência e comparar com a reconstrução completa.
12. **D12 · Projeto de conclusão — 9 h.** Integrar histórico em arquivo, cadastro SQL e eventos paginados. Publicar uma tabela diária em Parquet, uma consulta de conferência e um relatório de intervalos sem cobertura. Receber uma correção tardia, refazer somente o necessário e provar que o histórico indevido não reapareceu. Entregar código, contratos, testes, relatório, instruções de recuperação e limitações da métrica.

### Como praticar a etapa 18

- Na [estação 007](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/01.01/step-2), selecione 08h15 e depois 08h30. Descreva o que sabe em cada horário. Volte à mesma estação em [D10](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/10.01/step-2) para decidir se há cobertura suficiente.
- No [coletor P03](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/P03/step-2), interrompa a segunda página e retome. Em [P06](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/P06/step-2), entregue uma lista de exceções que outra equipe consiga investigar.
- Os 25 editores usam Python no navegador. O [kit do curso](http://127.0.0.1:19487/content/pt/applied-python-data/2026.12/bikes.zip) contém exemplos completos e os arquivos dos projetos. Siga o [roteiro](tools/courses/bikes/pt.md) para usar os pacotes de análise e gravar o relatório localmente.
- Em [P12](http://127.0.0.1:19487/#/pt/applied-python-data/2026.12/P12/step-2), percorra as cinco mensagens. Compare a previsão do editor com a versão que outra pessoa conseguir executar no computador. O [piloto](PILOTO.md#python-para-dados--rede-de-bicicletas) inclui uma variação sem solução pronta.

**Dois tamanhos de laboratório.** Uma amostra determinística pequena permite inspeção manual e correção automática. Um gerador local oferece escala ajustável para medir desempenho. Apresentar o tamanho, as versões e o computador usados. Avaliar equivalência, limites e justificativas. A velocidade de um equipamento específico não define a aprovação.

## Critérios de aprendizagem e publicação

- **Antes de programar** · Peça uma previsão. No exemplo guiado o aluno vê os operandos e o resultado. No exercício seguinte, uma regra está errada. No projeto ele precisa escolher as etapas, escrever uma explicação e responder a uma mudança que invalida a resposta decorada.
- **Correção automática** · Validar decisões intermediárias, resultados e casos alternativos. Mostrar a primeira diferença com as entradas usadas. Incluir vazios, limites, combinações e uma segunda solução aceitável. Evitar atribuir domínio pela simples execução do exemplo.
- **Revisão dos projetos** · Usar quatro critérios de 0 a 2 pontos cada — clareza da regra, execução correta, cobertura dos testes e adaptação a uma mudança. Zero indica falta de evidência, um indica que houve ajuda e dois indicam trabalho independente. Para recomendar avanço, buscar pelo menos sete pontos, com dois em execução e adaptação. Repetir apenas o exercício associado ao critério frágil. Rubrica para o piloto, sem bloqueio automático ou emissão de certificado.
- **Revisão editorial** · Um segundo autor executa cada projeto a partir do enunciado e revisa as duas línguas. Em seguida, observar iniciantes resolvendo uma variação sem pistas. Registrar em conjunto onde hesitaram, tempo por módulo e que explicação faltou. Não registrar nomes ou respostas individuais neste repositório.
- **Publicação** · Exigir paridade de conteúdo PT/EN, teclado, largura de 320 px, três temas, retomada por perfil e isolamento entre cursos. Manter a edição como prévia até a revisão. Os roteiros e critérios não substituem evidência de uso com alunos.

## Implementação e custo

Cada curso tem manifesto e histórico próprios. As chaves são logic, python-foundations e applied-python-data. A oficina usa python-for-data e preserva seu histórico independente. As unidades usam Markdown nos dois idiomas com atividades compartilhadas em JSON. Novos recursos entram no registro do motor e na galeria de autoria.

Em Lógica, a travessia interpreta regras, os armários executam instruções limitadas e a estante permite comparar percursos sobre listas sintéticas. Os programas Python devem rodar em worker isolado, com interrupção e limites de saída. Começar cada laboratório com dados fictícios locais. Oferecer respostas de API gravadas ou sintéticas e banco local descartável. Para pacotes que não couberem no navegador, testar primeiro uma versão reduzida e distribuir um kit de terminal com dependências fixadas. Validar tamanho, licenças e compatibilidade antes de incluir uma biblioteca no portal. Não exigir conta, chave de API ou nuvem para os exercícios.

O [piloto local de Lógica](PILOTO.md#preparar-a-sessão-de-lógica) está pronto para revisão independente e observação de iniciantes. As 15 h 10 min ainda são uma previsão editorial. Para Fundamentos, revisar os quatro projetos com iniciantes e acompanhar outra pessoa executando a entrega de F12. Para dados, acompanhar a transferência do editor para os arquivos e a revisão de uma correção tardia. Acompanhar cada entrega no [roadmap](ROADMAP.md).
