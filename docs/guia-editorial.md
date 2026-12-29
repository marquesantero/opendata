# Como escrever para quem está aprendendo no Open Data

[Voltar à proposta de estrutura](estrutura.md)

Imagine uma conversa entre colegas diante do mesmo resultado. O leitor pode conhecer SQL e estar vendo streaming pela primeira vez. Diga exatamente o que ele precisa saber para acompanhar aquela aula.

## A unidade mínima de aprendizagem

Use as etapas abaixo para planejar o percurso. Elas podem ocupar uma demonstração curta ou várias aulas. Se o aluno já conhece a regra, vale começar direto pelo caso que põe a regra em dúvida.

1. **Comece por uma situação.** “Dois pedidos somam R$ 200. Depois de juntar pedidos e itens, a consulta mostra R$ 320. O que entrou duas vezes?”
2. **Mostre o dado que falta para raciocinar.** “O pedido 1001 custa R$ 120 e tem dois itens. O pedido 1002 custa R$ 80 e tem um.”
3. **Convide a prever.** “Quantas vezes o total de cada pedido vai aparecer depois do JOIN?”
4. **Apresente o conceito no momento em que ele ajuda.** “A tabela passou a ter uma linha por item. O total do pedido 1001 aparece nas duas linhas. Chamamos essa multiplicação de linhas de fanout.”
5. **Dê um teste que possa contrariar a primeira solução.** “Agora imagine dois pedidos diferentes de R$ 120. O que SUM(DISTINCT valor) faria?” A resposta deve explicar por que a identidade do pedido importa.
6. **Mude o contexto.** “Uma assinatura pode ter várias cobranças. Como contar assinaturas sem contar a mesma duas vezes?” Peça uma justificativa antes de oferecer a referência.

O conceito termina com uma pergunta que o aluno consegue testar. Na consulta rápida, ofereça a definição e o exemplo de imediato. Na trilha, preserve o caminho para a próxima etapa.

## Como uma aula do Open Data deve soar

Imagine que a pessoa ao seu lado acabou de executar o exemplo e apontou para a tela. O que ela precisa enxergar para entender o resultado? Comece por aí. Se o texto servir para qualquer aula depois de trocar o nome da ferramenta, procure o dado ou a decisão que está faltando.

### Um exemplo do começo ao fim

**A situação.** “Às 08h15, Lia encontrou a estação vazia. Às 08h30, o painel mostrou um ponto de interrogação. Você avisaria a um colega que ainda não há bicicletas?”

**A leitura do dado.** Mostre os quatro horários de uma estação e a lista `[2, 0, None, 1]`. Pergunte quantas leituras chegaram e em quantas havia zero bicicletas. Deixe o aluno selecionar os horários antes de mostrar a conta.

**A explicação.** A saída `3 1` tem dois números porque fazemos duas perguntas. Às 08h15 o zero entra nas duas contagens. Às 08h30 a ausência de sinal fica fora das duas. Esse é o momento de mostrar as duas condições no programa.

**A experiência.** Convide a trocar `count == 0` por `not count`. Peça uma previsão para o caso sem sinal, deixe a pessoa executar e indique como recuperar a comparação original. Valorize também quem encontra outra solução válida.

**Outra decisão.** “Um colega registrou meia hora sem bicicletas. Quais medições sustentam essa duração?” Um bom fechamento explica o que os dados permitem afirmar e onde termina a evidência.

A conversa muda conforme a experiência do aluno. Em uma aula avançada, a leitura inicial pode ser uma divergência entre dois relatórios. Dê autonomia para escolher a investigação e mantenha as fontes disponíveis para conferência.

### Quando explicar e quando esperar

Na [aula sobre a fila de reservas](../courses/python-foundations/2026.12/04.02/pt.md), a atendente escreve `teste = fila` e acrescenta um bilhete a `teste`. Se o título disser “Por que a fila original mudou?”, a pergunta seguinte sobre o destino do bilhete perde o sentido. Antes da previsão, mostre o que a atendente fez e pergunte em quais telas o bilhete vai aparecer.

Depois da escolha, dê tempo para comparar os números das listas. Agora dá para explicar o termo. “Os dois nomes levam à lista de mesmo número. Ao incluir C pelo nome `teste`, você alterou a lista que o balcão consulta pelo nome `fila`. Essa alteração na própria lista se chama mutação.”

Na revisão, leia a aula até a primeira escolha, incluindo o título, a legenda e o texto alternativo. A pessoa tem os dados para decidir? Alguma dessas partes já revelou a resposta? Repita a leitura depois de escolher uma alternativa errada. O aluno sabe o que conferir na próxima tentativa?

### O que dizer em cada momento da prática

- **Antes de executar**, proponha uma decisão com os dados necessários à vista. Se houver uma escolha, escreva uma alternativa para cada raciocínio plausível. Duas bastam quando há duas decisões defensáveis. Leia as opções em voz alta e procure pistas involuntárias, como a única frase detalhada ser sempre a certa.
- **Ao responder**, explique a consequência da escolha. Para quem contou duas faltas, pergunte “Você incluiu o horário em que a estação ficou sem sinal?”. Para quem contou três, pergunte “Dessas três leituras, quantas mostram pelo menos uma bicicleta?”. Evite repetir o enunciado.
- **No editor**, dê uma pergunta que ajude a elaborar o algoritmo. Reserve a pista geral para a regra e a pista do caso para um dado que merece inspeção. Um caso pode falhar por vários motivos. Use “Confira se…” quando a execução só permite ver uma diferença na saída.
- **Depois do acerto**, ajude a interpretar a saída e indique o próximo uso da ideia. Se houver uma entrega fora do editor, deixe claro o que falta produzir. O programa passar nos casos disponíveis é uma evidência limitada.
- **Na conferência**, dê ao aluno uma maneira de refazer a conta e verificar uma mudança de regra. Se uma resposta exigir julgamento, apresente os critérios e uma justificativa possível.

### Do navegador para o computador

Dê a cada etapa um título que permita reencontrar a tarefa. “Confira o plano de leitura no Polars” ajuda a retomar uma atividade dias depois. Identifique a pasta, a preparação, o comando, o dado que mudou e a parte da saída que interessa. Explique o que o navegador executa e o que depende do kit.

Na aula sobre projeção, A e B têm saldo zero na amostra do navegador. No arquivo do kit, A ficou sem leitura. Um aluno que encontrou só B no Polars precisa conseguir descobrir por que os resultados diferem. Para comparar o desempenho de duas ferramentas, use o mesmo arquivo e registre as condições da medição.

Ao revisar as duas línguas, refaça o caminho em cada uma delas. “Sem sinal” e “Offline” identificam o mesmo caso. Um aluno que busca o controle pela palavra do texto deve encontrá-lo na tela. Preserve os identificadores do programa que a pessoa realmente executa.

## Português técnico, sem perder o leitor

- Prefira “Compare os valores por pedido” a “Proceda à validação da consistência dos montantes”.
- Escreva “Se a consulta retornar zero linhas, nenhum pedido ficou de fora” apenas se a consulta realmente testar a cobertura. Diga qual fonte serviu de referência.
- Use o termo profissional e explique seu efeito na primeira ocorrência. “O threshold é o valor que muda a decisão. Aqui, a publicação para quando a taxa passa de 2%.”
- Preserve termos como JOIN, schema, threshold, backfill, drift, watermark, shuffle e skew quando ajudarem a conversar com a equipe ou localizar a documentação. Cadastre sinônimos em português na busca.
- Desenvolva siglas no primeiro uso de uma página que possa ser lida sozinha. “Change Data Capture (CDC) registra mudanças na origem para atualizar o destino.”
- Diga o que a pessoa vai fazer. Troque “É fácil” por uma orientação concreta. Troque “Incorreto” por “Essa conta exclui os três pedidos ainda em aberto. Quais pedidos deveriam entrar no total?”
- Dê nomes de ação aos botões, como “Comparar as versões”, “Pasta do curso no GitHub” e “Rever a regra”. Sinalize quando o aluno vai sair do portal.
- Use “simulação” para uma representação e “executar” quando o código realmente roda. Informe o ambiente e possíveis custos antes do primeiro passo que cria recursos.

## Textos da interface

- Dê ao botão o nome da ação. **Entrar** abre as opções de login. **Salvar** confirma a edição do perfil. Em inglês, use **Sign in** e **Save**.
- Se houver duas ações parecidas na mesma tela, diga o que cada uma altera. **Restaurar consulta** troca o texto do editor. **Restaurar banco de dados** reinicia o ambiente SQL.
- Use o mesmo nome no botão, na dica e nas instruções. Nos exercícios, a opção **Verificar resposta** corresponde a **Check answer** em inglês.
- Explique a consequência antes de excluir ou substituir dados. Diga o que será mantido e ofereça uma forma de cancelar.
- Em caso de erro, indique o que aconteceu e como continuar. Se a conexão cair depois de uma gravação, oriente o aluno a verificar o resultado antes de repetir a operação.
- Confira os textos com o perfil de visitante e com uma conta conectada. Só ofereça ações disponíveis naquela tela. Teste também o singular, o plural e os nomes lidos por leitores de tela.

## Uma aula, duas línguas

O caso, as chaves, a ordem dos eventos e o critério de sucesso precisam coincidir. Escreva cada idioma com naturalidade. Na Farol, os preços são fictícios. Use R$ 200 (BRL) em português e $200 (USD) em inglês. Os números do exercício são os mesmos nas duas edições, sem conversão de câmbio. Confira também os gráficos, contratos, testes e arquivos para download. Em dados de fontes reais, preserve a moeda e a unidade de origem.

Compare as versões pelos passos que o aluno consegue dar. Um parágrafo em inglês pode virar dois em português, e vice-versa. Preserve a posição de cada atividade e o ponto em que a explicação fica disponível. Leia uma versão inteira sem olhar a outra antes de comparar os exemplos. Contar frases ou medir seu tamanho ajuda a escolher trechos para reler, mas não diz se a explicação funciona.

Ao traduzir uma aula, execute também o exemplo. Se a função em inglês devolve `on_time`, a explicação, o teste e o gabarito precisam usar essa mesma grafia. Confira o terminal, as mensagens de erro, os nomes dos arquivos baixados e os comandos do README. Preserve nomes próprios e chaves de APIs externas. Explique em inglês o significado das chaves quando necessário.

Escreva a mesma data como 03/02/2026 em português e Feb 3, 2026 em inglês. Em títulos curtos, use 03/02 e Feb 3. Mantenha 2026-02-03 em código, dados brutos e arquivos de intercâmbio. Uma data de calendário deve continuar no mesmo dia em qualquer fuso horário.

- Em português, “O lote fechou no total, mas dois pedidos estão errados. Você liberaria os dados?”
- Em inglês, “The batch total matches, but two orders are wrong. Would you release the data?”
- Para “grão”, use “grain” no contexto de modelagem. Para “receita”, use “revenue” em vendas. Para “estorno”, verifique se o evento é um refund, reversal ou chargeback. O contexto decide.
- Faça a revisão técnica com os dados dos dois exemplos. Em seguida leia cada versão isoladamente. Registre qual idioma foi revisado e deixe claro quando só o original estiver disponível.

## Revisão antes de publicar

- A página diz o que o aluno vai aprender, o que já precisa saber e como conferir o resultado?
- A explicação depende de um parágrafo escondido em outro módulo? Acrescente contexto ou um link para o pré-requisito.
- O exemplo cobre uma falha plausível? O gabarito explica o raciocínio inclusive para as respostas erradas?
- É possível distinguir código demonstrativo, código executado, resultado esperado e resultado medido?
- A resposta permanece legível sem cores, sem movimento e com teclado? Há equivalente textual para o diagrama?
- As duas versões voltam ao mesmo ponto? Os dados, referências, permissões, versão da ferramenta e data da revisão foram conferidos?
- Uma pessoa que não escreveu a aula conseguiu completar a tarefa e explicar uma decisão com as próprias palavras?

A última pergunta exige um teste real com leitores. Os testes automáticos cobrem navegação e consistência, não compreensão.

## Como aumentar a exigência sem dificultar a leitura

A linguagem continua simples até o fim. A dificuldade cresce com as decisões que passam para o aluno. Nas aulas de um tema novo, resolva um exemplo, ofereça uma variação com pistas opcionais e, no fim, mude os dados ou o contexto. O aluno precisa poder explicar a decisão sem repetir o exemplo.

- **Áreas 01 a 03.** Mostre a regra e peça que o aluno confira outro caso. A resposta inclui uma conta ou consulta, um exemplo que poderia dar errado e uma frase para quem fez a pergunta.
- **Áreas 04 a 06.** Entregue o problema antes do roteiro. O aluno escolhe como representar os dados e testa a escolha diante de uma mudança. Peça uma alternativa que também parecia razoável e a razão para descartá-la.
- **Áreas 07 a 09.** Interrompa uma execução ou conteste um resultado dentro do laboratório. O aluno identifica o impacto, decide o que pode continuar disponível e reúne provas da recuperação. O aviso a quem usa os dados faz parte da entrega.
- **Áreas 10 a 12.** Apresente objetivos em conflito e informações incompletas. O aluno registra as perguntas que faria, assume limites explícitos e defende uma decisão com números. Uma segunda pessoa deve conseguir operar a solução com o material entregue.

### Como saber se o aluno consegue fazer sozinho

Registre separadamente o que resolveu com ajuda e o que refez sem consultar a solução. Se precisou de uma pista, proponha uma nova variação que cobre a mesma habilidade. Evite repetir valores do gabarito. Se duas decisões forem defensáveis, explique em quais condições cada uma funciona.

No projeto final, faça uma segunda rodada após a entrega. Por exemplo, o financeiro antecipa o fechamento e a origem não confirma se o arquivo substitui ou complementa a carga anterior. Peça ao aluno que mostre o que liberaria, em qual evidência se apoia e o que o faria mudar de decisão. Aceite suspender a publicação quando faltar uma informação essencial. Exija que o aluno diga como vai obtê-la, quem precisa ser avisado e quando haverá nova avaliação.

Os desafios da Farol são simulações. Identifique perguntas de entrevistas ou incidentes reais somente quando houver fonte e autorização para o uso. A conferência automática cobre os resultados objetivos. Use revisão humana para avaliar justificativas, código e comunicação.

