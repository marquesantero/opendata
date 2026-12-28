# Como escrever para quem está aprendendo engenharia de dados

[Voltar à proposta de estrutura](estrutura.md)

Imagine uma conversa entre colegas diante do mesmo resultado. O leitor pode conhecer SQL e estar vendo streaming pela primeira vez. Diga exatamente o que ele precisa saber para acompanhar aquela aula.

## A unidade mínima de aprendizagem

1. **Comece por uma situação.** “Dois pedidos somam R$ 200. Depois de juntar pedidos e itens, a consulta mostra R$ 320. O que entrou duas vezes?”
2. **Mostre o dado que falta para raciocinar.** “O pedido 1001 custa R$ 120 e tem dois itens. O pedido 1002 custa R$ 80 e tem um.”
3. **Convide a prever.** “Quantas vezes o total de cada pedido vai aparecer depois do JOIN?”
4. **Apresente o conceito no momento em que ele ajuda.** “A tabela passou a ter uma linha por item. O total do pedido 1001 aparece nas duas linhas. Chamamos essa multiplicação de linhas de fanout.”
5. **Dê um teste que possa contrariar a primeira solução.** “Agora imagine dois pedidos diferentes de R$ 120. O que SUM(DISTINCT valor) faria?” A resposta deve explicar por que a identidade do pedido importa.
6. **Mude o contexto.** “Uma assinatura pode ter várias cobranças. Como contar assinaturas sem contar a mesma duas vezes?” Peça uma justificativa antes de oferecer a referência.

O conceito termina com uma pergunta que o aluno consegue testar. Na consulta rápida, ofereça a definição e o exemplo de imediato. Na trilha, preserve o caminho para a próxima etapa.

## Português técnico, sem perder o leitor

- Prefira “Compare os valores por pedido” a “Proceda à validação da consistência dos montantes”.
- Escreva “Se a consulta retornar zero linhas, nenhum pedido ficou de fora” apenas se a consulta realmente testar a cobertura. Diga qual fonte serviu de referência.
- Use o termo profissional e explique seu efeito na primeira ocorrência. “O threshold é o valor que muda a decisão. Aqui, a publicação para quando a taxa passa de 2%.”
- Preserve termos como JOIN, schema, threshold, backfill, drift, watermark, shuffle e skew quando ajudarem a conversar com a equipe ou localizar a documentação. Cadastre sinônimos em português na busca.
- Desenvolva siglas no primeiro uso de uma página que possa ser lida sozinha. “Change Data Capture (CDC) registra mudanças na origem para atualizar o destino.”
- Diga o que a pessoa vai fazer. Troque “É fácil” por uma orientação concreta. Troque “Incorreto” por “Essa conta exclui os três pedidos ainda em aberto. Quais pedidos deveriam entrar no total?”
- Dê nomes de ação aos botões, como “Comparar as versões”, “Abrir o notebook” e “Rever a regra”. Sinalize quando o aluno vai sair do portal.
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

