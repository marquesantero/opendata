# Revisar uma prática antes da publicação

Registre no PR o curso, a edição, a unidade e o resultado observado. Use exemplos fictícios. O autor prepara o rascunho e o mantém em revisão até receber a conferência técnica e pedagógica. O status no arquivo registra a decisão editorial. A validação automática não comprova aprovação humana.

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
