# Revisar uma prática antes da publicação

Registre no PR o curso, a edição, a unidade e o resultado observado. Use exemplos fictícios. O autor prepara o rascunho e o mantém em revisão até receber a conferência técnica e pedagógica. O status no arquivo registra a decisão editorial. A validação automática não comprova aprovação humana.

Consulte o [índice da segunda revisão da edição 2026.12](REVISAO-2026-12.md) para abrir um exemplo de cada unidade nos dois idiomas.

## Como revisar a condução da aula

Consulte os [exemplos do guia editorial](../../docs/guia-editorial.md#como-uma-aula-do-open-data-deve-soar). Leia a aula uma vez como estudante em cada idioma. Registre em qual etapa precisou de informação que ainda não estava disponível.

- [ ] Qual decisão a pessoa consegue tomar com os dados que vê? Confira se horários, unidades, nomes e quantidades batem entre a história, o painel, a entrada e a saída.
- [ ] Pare antes da primeira previsão. A pergunta ainda faz sentido depois de ler o título, a legenda e o texto alternativo? Confira se já há dados para decidir e se a resposta ficou para depois da tentativa.
- [ ] Leia as duas versões separadamente. O aluno encontra a mesma atividade no mesmo ponto, mesmo quando uma explicação precisou de mais parágrafos em um dos idiomas?
- [ ] Qual erro de raciocínio cada alternativa representa? Marque as incorretas e tente de novo. A mensagem aponta algo concreto que vale rever?
- [ ] Faça o programa acertar um caso e errar outro. Abra a pista do caso que falhou. Ela ajuda a investigar aquele dado sem pressupor a causa do erro?
- [ ] No kit local, o aluno sabe onde executar o comando, o que procurar na saída e quais diferenças em relação ao navegador são intencionais?
- [ ] Mude uma regra ou um dado antes de abrir a conferência. Anote uma resposta aceitável e a evidência necessária para justificá-la. Se houver entrega, é possível distinguir os exemplos resolvidos do que falta entregar?

### O que a verificação automática cobre

Execute `node tools/courses/check-editorial.mjs` na raiz ou rode `make check`. O [verificador](check-editorial.mjs) percorre as edições compiladas em PT e EN. Conta unidades, oficinas adaptadas, escolhas, questões binárias e casos com pistas. As oficinas incorporadas têm seus próprios controles e ficam fora da inspeção interna. Os editores sem casos individuais ficam fora da contagem de pistas.

O teste sinaliza cópia literal de um parágrafo na resposta de uma escolha, repetição da pergunta ou do acerto no editor e pistas idênticas dentro do mesmo programa. A comparação normaliza espaços, maiúsculas e Unicode. Uma sequência de 12 ou mais respostas binárias estritamente alternadas também pede revisão. Esse limiar é uma convenção de manutenção para detectar padrões longos. Não há meta de quantidade de opções, divisão de acertos por posição ou tamanho de texto.

O verificador também avisa quando duas atividades do mesmo curso e idioma repetem o texto do campo `feedback`. A comparação inclui simuladores, exercícios de código e aquecimentos. Os comentários de cada alternativa são verificados separadamente contra os parágrafos da aula. Confira os locais indicados. “Siga para a próxima etapa” deixa passar uma oportunidade de explicar o resultado. Na aula das filas, por exemplo, o aluno pode conferir que o novo bilhete só entrou na cópia. Se a explicação servir aos dois casos, a repetição pode ficar. O aviso não bloqueia a compilação.

Uma formulação diferente pode continuar dando a mesma pista. Leia as mensagens lado a lado e confira os exemplos no navegador. O teste não determina se a explicação está correta, se as traduções têm o mesmo sentido ou se o aluno consegue trabalhar sem ajuda.

## Revisão técnica

- [ ] Conferir autoria, licença e origem de cada recurso. A referência inclui versão. Identificadores e pré-requisitos permanecem válidos.
- [ ] Rodar `make course-check` e `make check`. Abrir os exemplos nos dois idiomas. Verificar que a origem da tabela, a consulta e a correção usam os mesmos dados.
- [ ] Exercitar acerto, erro comum, caso limite e resultado fixo que só acerta o primeiro exemplo. Repetir após trocar de idioma, editar a resposta e sair durante a execução.
- [ ] Conferir carregamento sob demanda e ausência de acessos externos. Não gravar tentativas do visitante. Verificar que conteúdo em revisão impede o pacote público e que o ZIP não contém rascunhos do aluno.

## Revisão pedagógica e acessibilidade

- [ ] Pedir a uma segunda pessoa que explique a tarefa após ler o enunciado. Conferir se a dica ajuda a dar o próximo passo e se o resultado esperado é justificável.
- [ ] Conferir termos, datas, moeda e nomes de colunas em PT e EN, incluindo as mensagens de erro. Separar aprovação automática de justificativa humana.
- [ ] Percorrer a atividade com Tab, Shift+Tab, setas, Enter e Espaço. Testar o editor simples e a saída do editor com realce. Verificar foco visível, zoom de 200%, 320 px e os três temas, inclusive com movimento reduzido.
- [ ] Com leitor de tela, conferir nome, valor e estado dos controles, leitura alternativa do gráfico, ordem dos títulos e anúncio de alteração de resultado. Registrar sistema, navegador, leitor e problemas encontrados.

## Decisão editorial

Promova uma unidade de `draft` para `review` após a primeira conferência. Só marque `published` depois das revisões e da decisão de disponibilizar aquela edição. Preserve uma versão anterior para retorno. Avalie se qualquer mudança de critério exige outra edição. A preparação do pacote é local e separada do envio para hospedagem.
