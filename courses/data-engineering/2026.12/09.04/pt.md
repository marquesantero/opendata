## Qual é a data prometida ao cliente?

Uma equipe nova quer reproduzir a taxa de pontualidade. Abra as fichas de due_on e delivered_on. Veja a definição, o responsável, o tipo e como interpretar uma data ausente.

:::step-1

Imagine que outra pessoa precise calcular a taxa amanhã. Pelo catálogo, ela deve conseguir localizar a data prometida e saber quem pode esclarecer uma mudança na definição. Registre também os filtros e a data de corte para que ela consiga repetir a conta.

## Quem depende dessa coluna?

Selecione um campo de origem e siga as etapas até o consumidor. Compare due_on com contact. Que equipe precisa receber um aviso se o prazo mudar de nome?

:::step-2

O lineage descreve o caminho que o dado percorreu. Um catálogo automatizado pode não enxergar uma planilha baixada. Complete o inventário com os consumidores que recebem cópias.

## Podemos trocar due_on amanhã?

A origem vai chamar o prazo de promised_on. Teste a troca direta e depois uma transição com um nome compatível. Avise o time que calcula a pontualidade e os dois consumidores finais. Confira se o indicador continua igual.

:::step-3

O alias ajuda enquanto a equipe migra. Combine a retirada com os consumidores, registre a data e confira se ainda há consultas usando o nome antigo.

## Quantos passos separam a coluna do painel?

A tabela edges guarda cada ligação uma vez. A consulta inicial mostra só o primeiro nível. Percorra todos os níveis a partir de due_on e retorne o nome do ativo e a menor distância. Ordene por distância e nome.

:::step-4

on_time lê a coluna. daily_kpi consome a classificação. O painel e o relatório dependem do indicador. Em grafos desconhecidos, trate ciclos e limite a profundidade antes de percorrer os caminhos.
