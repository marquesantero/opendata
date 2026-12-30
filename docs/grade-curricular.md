# Open Data · Grade curricular de engenharia de dados

São 12 áreas com 74 aulas interativas, 148 exercícios e 12 projetos. Você pode executar Python e SQL no navegador e reproduzir a entrega final em uma pasta limpa.

[Abrir a grade interativa](https://marquesantero.github.io/opendata/#/pt/courses/data-engineering/2026.12) · [English](curriculum.md)

A numeração sugere uma ordem. Depois de P01, programação e SQL podem avançar em paralelo. Para entrar em outra área diretamente, consulte os projetos indicados como pré-requisitos. As oito extensões são opcionais. Você pode ir de 03.05 ao projeto P03 e voltar às extensões depois.

- [01 · Dados e raciocínio quantitativo](#data) — [P01 · As entregas da Farol](#u-p01)

- [02 · Programação e ferramentas](#code) — [P02 · Um validador de pedidos](#u-p02)

- [03 · SQL, bancos e armazenamento](#storage) — [P03 · O relatório de vendas da Farol](#u-p03)

- [04 · Modelagem e métricas](#modeling) — [P04 · Vendas e Financeiro conseguem concordar?](#u-p04)

- [05 · Ingestão e integração](#ingestion) — [P05 · O lote que chegou duas vezes](#u-p05)

- [06 · Processamento e sistemas distribuídos](#processing) — [P06 · Um painel rápido que aceita correções](#u-p06)

- [07 · Orquestração e entrega de software](#delivery) — [P07 · Um job que pode ser interrompido](#u-p07)

- [08 · Qualidade e observabilidade](#trust) — [P08 · Publicar, isolar ou bloquear?](#u-p08)

- [09 · Segurança, privacidade e governança](#security) — [P09 · Um relatório que pode ser compartilhado](#u-p09)

- [10 · Nuvem, desempenho e FinOps](#infra) — [P10 · Quanto vale um minuto?](#u-p10)

- [11 · Arquitetura de dados e system design](#arch) — [P11 · Uma arquitetura sob revisão](#u-p11)

- [12 · Produto, comunicação e projeto final](#product) — [P12 · Projeto final da Rede Farol](#u-p12)

## Como estudar e avaliar os projetos

- **01–03 · Conferir uma conta** — Você recebe os dados e a regra. Refaça a conta em um caso novo e mostre onde um erro mudaria a resposta.

- **04–06 · Escolher o método** — Você recebe o problema. Decida quais dados comparar, explique suas suposições e crie um teste que possa mostrar que sua ideia estava errada.

- **07–09 · Responder por uma entrega** — Uma falha afeta outras pessoas. Decida o que pode continuar disponível, recupere o serviço e mostre como verificou o resultado.

- **10–12 · Defender uma decisão** — Prazo, custo e risco entram em conflito. Negocie o que pode prometer, compare alternativas e entregue uma solução que outra pessoa consiga operar.

Comece pelo objetivo. Antes de abrir a conferência, registre sua previsão, resolva o desafio sem copiar a prática guiada e guarde o resultado. Se ele divergir, reduza a entrada até encontrar a primeira linha que explica a diferença.

Cada projeto reúne todos os módulos da área. Se já domina um pré-requisito, tente o respectivo projeto e compare sua entrega com os critérios. Retome os módulos relacionados às lacunas. Os links de dependência mostram o caminho para trás.

Para revisar cada projeto, marque quatro pontos separadamente. O resultado confere com a regra? O teste de falha detecta o problema? Outra pessoa consegue reproduzir? A decisão explica limites e impacto? Para cada ponto use “falta evidência”, “parcial” ou “demonstrado”. Revise os pontos parciais antes de seguir.

No projeto final, reúna evidência das quatro dimensões e demonstre a recuperação. Duplicidade financeira, exposição indevida ou publicação de edição inválida exigem correção e novo teste. Se trabalhar sozinho, faça a reprodução em uma pasta limpa e registre que foi uma autoavaliação.

## O caso da Rede Farol

Use dados sintéticos em uma pasta de trabalho. Guarde os originais e injete falhas em cópias. Os exercícios que propõem outros números ou prazos são cenários independentes. Nos CSVs, 2026-02-03 significa 3 de fevereiro de 2026. Os valores da edição em português estão em reais (BRL). O campo amount traz o valor em reais e amount_cents, em centavos.

Pedidos e itens. Em orders.csv cada linha é um pedido. store_id é texto. canceled igual a 1 exclui o pedido das vendas e entregas. No corte de 8 de fevereiro de 2026, uma entrega até due_on, inclusive, é pontual. Em items.csv cada linha traz o valor total de um item, identificado pelo par order_id e line_id.

Caixa. payments.csv representa o extrato independente. Valores positivos são recebimentos e negativos são devoluções. Para conciliar, use posted_on para caixa e ordered_on para vendas. O estorno não altera o valor bruto da compra.

Eventos. events.jsonl é uma simulação separada do extrato, mesmo quando os IDs coincidem. Cada linha é um objeto JSON. Leia na ordem física, em um mesmo dia e fuso. UPSERT substitui o valor e DELETE deixa um marcador. Aceite a primeira ocorrência válida da maior versão vista por ID. Isole conteúdo divergente na mesma versão. Ignore reenvios idênticos e versões antigas no saldo. Lote e chegada não fazem parte do conteúdo de negócio.

Desempenho. runs.csv é um benchmark fictício independente. Cada linha é uma execução. A tarifa por trabalhador é horária, com cobrança proporcional por segundo. Não há custo fixo nem inicialização incluída. As contagens ajudam a comparar a carga, mas não provam igualdade de conteúdo.

## Ler e transformar dados

<a id="data"></a>

### 01 · Dados e raciocínio quantitativo

Mostre como a escolha do denominador muda a taxa de entregas.

Faça as atividades no navegador. Se preferir uma planilha, importe os códigos como texto.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv)

<a id="u-01-01"></a>

#### 01.01 · O que uma linha representa?

**Pré-requisitos** — Nenhum · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/01.01)

Distinguir pedido, item e loja antes de somar.

- **Prática guiada** — Abra orders.csv como texto. Marque o código e o valor de cada um dos dois primeiros pedidos.
- **Desafio individual** — Procure os mesmos códigos em items.csv. Descreva o que se repete e por quê.
- **Conferência** — Você identifica dois pedidos e três itens, sem tratar as duas linhas de 1001 como vendas distintas.

<a id="u-01-02"></a>

#### 01.02 · Códigos, preços e datas

**Pré-requisitos** — [01.01 · O que uma linha representa?](#u-01-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/01.02)

Escolher a representação de um código, de um preço e de uma data.

- **Prática guiada** — Separe campos que aceitam soma de campos que servem para identificar ou ordenar.
- **Desafio individual** — Proponha uma chave para cada arquivo. Explique o risco de ler 007 como número.
- **Conferência** — As lojas 007 e 7 permanecem distintas. O par order_id e line_id identifica cada item.

<a id="u-01-03"></a>

#### 01.03 · Quando falta um valor

**Pré-requisitos** — [01.02 · Códigos, preços e datas](#u-01-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/01.03)

Diferenciar um dado desconhecido de um evento que não se aplica.

- **Prática guiada** — Compare os pedidos 1003 e 1007. Ambos estão sem data de entrega.
- **Desafio individual** — Classifique os oito pedidos no fim de 08/02/2026 em cancelados, entregues e em aberto.
- **Conferência** — As categorias não se sobrepõem. Um cancelado, cinco entregues e dois em aberto explicam as oito linhas.

<a id="u-01-04"></a>

#### 01.04 · Quem entra na conta?

**Pré-requisitos** — [01.03 · Quando falta um valor](#u-01-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/01.04)

Definir quem entra na conta e qual é a data de corte.

- **Prática guiada** — Calcule a fração entregue entre pedidos não cancelados.
- **Desafio individual** — Compare a pontualidade entre entregues e entre todos os pedidos elegíveis. Conte o último dia do prazo.
- **Conferência** — Dos 7 pedidos válidos, 5 chegaram. Dos 5 entregues, 4 chegaram no prazo. Explique por que a pontualidade pode ser 4/5 ou 4/7, dependendo da pergunta.

<a id="u-01-05"></a>

#### 01.05 · Quanto tempo é normal esperar?

**Pré-requisitos** — [01.04 · Quem entra na conta?](#u-01-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/01.05)

Escolher entre média, mediana e percentil para descrever espera.

- **Prática guiada** — Ordene os tempos 1, 2, 2, 3 e 42 minutos. Calcule média e mediana.
- **Desafio individual** — Substitua 42 por 92. Para o percentil 90 use o posto 0,9 × n arredondado para cima.
- **Conferência** — A média passa de 10 a 20, a mediana fica em 2 e o P90 acompanha o máximo. Você explica por que cinco observações são poucas.

<a id="u-01-06"></a>

#### 01.06 · Uma parte conta a história toda?

**Pré-requisitos** — [01.05 · Quanto tempo é normal esperar?](#u-01-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/01.06)

Reconhecer viés de seleção e limites de uma comparação.

- **Prática guiada** — Meça a taxa de entrega usando apenas os quatro primeiros registros e exclua cancelados.
- **Desafio individual** — Compare com o arquivo inteiro e planeje uma amostra de várias semanas e lojas.
- **Conferência** — Você explica por que 3/3 não representa 5/7 e evita atribuir a diferença a uma causa sem evidência.

<a id="u-p01"></a>

#### P01 · As entregas da Farol

**Pré-requisitos** — [01.06 · Uma parte conta a história toda?](#u-01-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P01)

A equipe de entregas anuncia 80% de pontualidade. A direção quer saber se isso inclui pedidos em aberto.

**Desafio sem roteiro**

Outra semana, outros pedidos. A loja 007 fez 9 das 10 entregas no prazo. A loja 7 fez 3 de 5. A gerente quer anunciar 75% de pontualidade nas entregas da rede. Você publicaria esse número?

<details><summary>Como revisar sua resposta</summary>

São 12 entregas no prazo em 15, ou 80%. Os 75% vêm da média de 90% e 60%, que dá o mesmo peso às lojas. A gerente perguntou pelas entregas. Cada entrega deve ter o mesmo peso.

</details>

- **Entrega** — Entregue uma ficha da métrica com corte, campos, exclusões e a classificação dos oito pedidos. Papel ou planilha bastam.
- **Mudança de cenário** — Em uma cópia, registre a entrega de 1007 em 08/02. Refaça os dois indicadores de pontualidade e escreva uma mensagem à direção.
- **Critérios de aceite** — Entre as entregas, a pontualidade passa de 4/5 para 4/6. Entre todos os pedidos válidos, fica em 4/7. Explique o que aconteceu com o pedido 1007 e qual grupo inclui os pedidos em aberto.

<a id="code"></a>

### 02 · Programação e ferramentas

Escreva um leitor de arquivos e um teste que detecte a perda de zeros à esquerda.

Python no navegador e simulação de Git. Para repetir no computador, use Python 3.10 ou mais recente, terminal e Git local.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv)

<a id="u-02-01"></a>

#### 02.01 · Seu primeiro programa em Python

**Pré-requisitos** — [P01 · As entregas da Farol](#u-p01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/02.01)

Executar um programa no navegador e descobrir onde ele procura um arquivo.

- **Prática guiada** — Confira o total de duas compras e troque orders.csv por items.csv. Observe o caminho que o programa mostra.
- **Desafio individual** — Teste um nome de arquivo incorreto. Faça a mensagem mostrar o caminho que faltou. Se quiser, repita o exercício no terminal do seu computador.
- **Conferência** — O programa lê os pedidos quando encontra o arquivo e informa qual caminho conferir quando ele está errado.

<a id="u-02-02"></a>

#### 02.02 · O que mudou no código? (extensão)

**Pré-requisitos** — [02.01 · Seu primeiro programa em Python](#u-02-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/02.02)

Explicar o que mudou e recuperar uma versão anterior.

- **Prática guiada** — Inicie um repositório local, ignore o ambiente e registre o script com Git.
- **Desafio individual** — Crie uma branch que altere a mensagem de erro. Compare, integre e reverta a mudança em um novo commit.
- **Conferência** — O histórico permite reproduzir as duas versões. Não há dados pessoais, segredos nem arquivos gerados.

<a id="u-02-03"></a>

#### 02.03 · Como ensinar uma regra ao Python?

**Pré-requisitos** — [02.01 · Seu primeiro programa em Python](#u-02-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/02.03)

Leitura opcional · [02.02 · O que mudou no código?](#u-02-02)

Transformar uma regra de negócio em passos verificáveis.

- **Prática guiada** — Escreva uma função que receba o indicador de cancelamento e as datas em formato ISO. Trate primeiro os cancelados.
- **Desafio individual** — Separe entrega no prazo, atrasada e em aberto. Teste o dia exato do vencimento.
- **Conferência** — Cada entrada recebe uma única classificação. A função não lê arquivos nem depende do relógio da máquina.

<a id="u-02-04"></a>

#### 02.04 · Como encontrar um pedido?

**Pré-requisitos** — [02.03 · Como ensinar uma regra ao Python?](#u-02-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/02.04)

Escolher listas, conjuntos ou dicionários conforme a pergunta.

- **Prática guiada** — Para cada item, localize o pedido correspondente na lista de pedidos. Quantos códigos você precisou comparar até encontrar o pedido certo?
- **Desafio individual** — Crie um índice por ID, repita os dados em escala e compare o número de consultas. Detecte chaves duplicadas antes de sobrescrever.
- **Conferência** — Você diferencia a varredura repetida do custo de construir o índice e explica o consumo extra de memória.

<a id="u-02-05"></a>

#### 02.05 · Quando o CSV vem com erros

**Pré-requisitos** — [02.04 · Como encontrar um pedido?](#u-02-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/02.05)

Ler CSV linha a linha e gravar JSON sem perder precisão.

- **Prática guiada** — Leia o cabeçalho, preserve códigos como texto e converta reais para centavos inteiros usando aritmética decimal.
- **Desafio individual** — Insira uma data impossível e um valor inválido em linhas diferentes. Registre número da linha e motivo sem copiar o registro inteiro.
- **Conferência** — Duas linhas vão para a saída de erros. As demais são processadas e o arquivo original permanece intacto.

<a id="u-02-06"></a>

#### 02.06 · Como saber se o código ainda funciona?

**Pré-requisitos** — [02.05 · Quando o CSV vem com erros](#u-02-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/02.06)

Separar testes unitários de uma verificação do programa inteiro.

- **Prática guiada** — Teste a função de classificação com exemplos de P01. Execute o leitor em uma pasta temporária.
- **Desafio individual** — Introduza uma regressão que converta o código da loja em inteiro. Faça o teste falhar e repare o código.
- **Conferência** — Um único comando roda os testes. A falha identifica o caso 007 e o reparo preserva os dois códigos.

<a id="u-p02"></a>

#### P02 · Um validador de pedidos

**Pré-requisitos** — [02.06 · Como saber se o código ainda funciona?](#u-02-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P02)

Uma filial envia arquivos com erros. A equipe precisa de uma forma segura de separar as linhas aproveitáveis.

**Desafio sem roteiro**

A filial corrigiu só o preço de um pedido e reenviou o arquivo inteiro. Posso rodar o validador de novo?

<details><summary>Como revisar sua resposta</summary>

Compare as saídas antes e depois. Mostre qual linha mudou e prove que as demais continuam aparecendo uma única vez.

</details>

- **Entrega** — Entregue uma ferramenta de terminal, exemplos para reproduzir a execução, testes e saídas de registros aceitos e rejeitados.
- **Mudança de cenário** — Adicione uma cópia da linha de 1001 e outra linha com ID novo e preço inválido. Preserve a primeira ocorrência válida. Rode duas vezes.
- **Critérios de aceite** — Dez entradas geram oito registros aceitos e duas rejeições identificáveis por execução. O segundo comando não acumula resultados.

<a id="storage"></a>

### 03 · SQL, bancos e armazenamento

Explique a cardinalidade de um JOIN e compare duas estratégias de leitura.

DuckDB no navegador, com duas sessões, planos de consulta e leitura de CSV, JSON e Parquet. Os laboratórios públicos consultam as APIs do IBGE e do Banco Mundial.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv) · [payments.csv](caso/payments.csv)

<a id="u-03-01"></a>

#### 03.01 · Sua primeira consulta SQL

**Pré-requisitos** — [P01 · As entregas da Farol](#u-p01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.01)

Ler as primeiras vendas e entender por que o banco rejeita alguns itens.

- **Prática guiada** — Use SELECT, ORDER BY e LIMIT para ver os primeiros pedidos. Se SQL for novidade, pratique WHERE com três vendas antes de seguir.
- **Desafio individual** — Compare os códigos de loja 007 e 7. Tente repetir a posição de um item e associar um item a um pedido inexistente.
- **Conferência** — As lojas continuam distintas. Você consegue explicar por que uma posição repetida e um pedido inexistente causam erros diferentes.

<a id="u-03-02"></a>

#### 03.02 · Quem espera a entrega?

**Pré-requisitos** — [03.01 · Sua primeira consulta SQL](#u-03-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.02)

Escolha quais linhas devem entrar no resultado e quais colunas quer mostrar. Relacione essas escolhas a WHERE e SELECT.

- **Prática guiada** — Liste IDs e prazos dos pedidos sem entrega com IS NULL.
- **Desafio individual** — Exclua cancelamentos e ordene por prazo e ID. Explique a diferença entre NULL e uma string vazia.
- **Conferência** — Restam 1007 e 1008, nessa ordem. Você explica por que uma comparação de igualdade com NULL falha.

<a id="u-03-03"></a>

#### 03.03 · Como calcular as taxas?

**Pré-requisitos** — [03.02 · Quem espera a entrega?](#u-03-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.03)

Usar GROUP BY, HAVING e agregação condicional sem truncar uma taxa.

- **Prática guiada** — Reproduza as três taxas de P01 em SQL com divisão decimal.
- **Desafio individual** — Calcule por loja e simule um grupo sem elegíveis. Defina o resultado de uma divisão por zero.
- **Conferência** — Os numeradores por loja somam os do conjunto. A ausência de base fica explícita e não vira taxa zero.

<a id="u-03-04"></a>

#### 03.04 · Por que o JOIN repetiu a venda?

**Pré-requisitos** — [03.03 · Como calcular as taxas?](#u-03-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.04)

Prever a multiplicação de linhas em relações de um para muitos.

- **Prática guiada** — Junte os dois primeiros pedidos aos itens. Some o valor do pedido antes e depois.
- **Desafio individual** — Agregue os itens por pedido antes do JOIN. Use LEFT JOIN para detectar um pedido sem item em uma cópia.
- **Conferência** — Você explica R$ 320 contra R$ 200 e encontra a ausência sem eliminar pedidos de mesmo valor.

<a id="u-03-05"></a>

#### 03.05 · O saldo a cada lançamento

**Pré-requisitos** — [03.04 · Por que o JOIN repetiu a venda?](#u-03-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.05)

Separar etapas de cálculo e comparar linhas sem perder o detalhe.

- **Prática guiada** — Use uma expressão de tabela comum (CTE) para organizar pagamentos. Calcule o saldo acumulado com SUM OVER e quadro ROWS.
- **Desafio individual** — Use LAG para mostrar a variação. Ordene por data e ID e explique o desempate no mesmo dia.
- **Conferência** — O último saldo é R$ 630. Reordenar fisicamente a entrada não muda a sequência.

<a id="u-03-06"></a>

#### 03.06 · Duas pessoas no mesmo banco (extensão)

**Pré-requisitos** — [03.05 · O saldo a cada lançamento](#u-03-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.06)

Proteger duas alterações que precisam acontecer juntas.

- **Prática guiada** — Em tabelas de teste, grave uma entrada de saldo e seu lançamento na mesma transação. Force ROLLBACK.
- **Desafio individual** — Em duas sessões, observe o que outra leitura enxerga antes e depois de COMMIT. Registre o isolamento usado.
- **Conferência** — Depois da falha, o saldo e os lançamentos continuam coerentes. Explique como distinguir uma consulta que ficou esperando de outra que mostrou o saldo anterior.

<a id="u-03-07"></a>

#### 03.07 · Quando um índice ajuda? (extensão)

**Pré-requisitos** — [03.06 · Duas pessoas no mesmo banco](#u-03-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.07)

Relacionar seletividade, estatísticas e custo de acesso.

- **Prática guiada** — Gere uma tabela maior com IDs únicos. Leia o plano de um filtro pontual antes e depois de criar um índice.
- **Desafio individual** — Compare com um filtro que lê quase toda a tabela. Registre linhas estimadas e medidas quando disponíveis.
- **Conferência** — As consultas retornam os mesmos dados. A conclusão sobre o índice usa evidências do plano, mesmo que o motor escolha varredura.

<a id="u-03-08"></a>

#### 03.08 · Um pedido ou um mês inteiro? (extensão)

**Pré-requisitos** — [03.07 · Quando um índice ajuda?](#u-03-07) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/03.08)

Distinguir banco relacional, acesso NoSQL por chave e arquivos em armazenamento de objetos.

- **Prática guiada** — Modele a busca de um pedido como documento JSON e a leitura mensal como consulta colunar.
- **Desafio individual** — Em um motor compatível, compare CSV e Parquet com a mesma projeção. Desenhe prefixos de objetos por mês.
- **Conferência** — A soma é idêntica. Você separa bytes lidos, tamanho armazenado e limitações de uma consulta por chave.

<a id="u-p03"></a>

#### P03 · O relatório de vendas da Farol

**Pré-requisitos** — [03.05 · O saldo a cada lançamento](#u-03-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P03)

Leitura opcional · [03.08 · Um pedido ou um mês inteiro?](#u-03-08)

A loja quer publicar valor vendido por loja e explicar a diferença para o caixa.

**Desafio sem roteiro**

O caixa fechou, mas o painel de uma loja mostra R$ 40 a menos. Que informação você pediria antes de corrigir a consulta?

<details><summary>Como revisar sua resposta</summary>

Confirme loja, período e regra de cancelamento. Simule a ausência do item de 1006 e localize a diferença por pedido. O valor sozinho não prova a causa.

</details>

- **Entrega** — Entregue esquema, script de carga, relatório por loja e consultas de diagnóstico por pedido. Compare duas estratégias de leitura.
- **Mudança de cenário** — Faça um item desaparecer em uma cópia e adicione dois pedidos fictícios de mesmo preço em outro teste.
- **Critérios de aceite** — Na base intacta, sete vendas somam R$ 650. O controle detecta a falta e a métrica conta as duas vendas de mesmo valor.

## Construir produtos de dados

<a id="modeling"></a>

### 04 · Modelagem e métricas

Reconcilie vendas e caixa sem confundir a data do pedido com a data do pagamento.

SQL no navegador com diagrama interativo, simulações de corte e dados do projeto P03.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv) · [payments.csv](caso/payments.csv)

<a id="u-04-01"></a>

#### 04.01 · Como definir uma métrica?

**Pré-requisitos** — [P03 · O relatório de vendas da Farol](#u-p03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/04.01)

Transformar “quanto vendemos?” em duas perguntas mensuráveis.

- **Prática guiada** — Escreva contratos de vendas por data do pedido e caixa por data do lançamento.
- **Desafio individual** — Explique o tratamento de 1002, pago no mês seguinte, e da devolução de 1001.
- **Conferência** — Cada contrato especifica grão, filtro, sinal, calendário, corte e responsável pela aprovação.

<a id="u-04-02"></a>

#### 04.02 · Fatos e dimensões

**Pré-requisitos** — [04.01 · Como definir uma métrica?](#u-04-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/04.02)

Projetar tabelas em que medidas tenham uma interpretação única.

- **Prática guiada** — Desenhe fatos de pedido e pagamento com dimensões de loja e calendário.
- **Desafio individual** — Inclua itens sem repetir o total do pedido em cada produto. Defina uma regra para chaves desconhecidas.
- **Conferência** — As chaves de cada fato são únicas. Um pedido com dois itens e um estorno não multiplica a receita.

<a id="u-04-03"></a>

#### 04.03 · Calendário e data de corte

**Pré-requisitos** — [04.02 · Fatos e dimensões](#u-04-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/04.03)

Separar a data do negócio da data em que a informação ficou disponível.

- **Prática guiada** — Crie um calendário diário com dias sem movimento e derive o mês de cada lançamento.
- **Desafio individual** — Simule E09 chegando no dia 9 com data de negócio no dia 6. Compare as visões conhecidas nos dias 8 e 9.
- **Conferência** — A visão antiga permanece reproduzível. Você distingue um dia sem evento de uma carga ausente.

<a id="u-04-04"></a>

#### 04.04 · A loja mudou de região

**Pré-requisitos** — [04.03 · Calendário e data de corte](#u-04-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/04.04)

Escolher entre corrigir um atributo e preservar seu histórico com SCD tipos 1 e 2.

- **Prática guiada** — Em 1º de fevereiro, a loja 007 muda de região. Crie duas versões do cadastro. Cada uma vale desde a data inicial até a véspera da data final.
- **Desafio individual** — Atribua cada pedido à região vigente na compra. Introduza uma sobreposição e uma lacuna.
- **Conferência** — A mudança vale desde 01/02. Um teste sinaliza tanto zero quanto duas versões para um pedido.

<a id="u-04-05"></a>

#### 04.05 · A média das médias funciona?

**Pré-requisitos** — [04.04 · A loja mudou de região](#u-04-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/04.05)

Distinguir fluxos, saldos e taxas antes de publicar medidas reutilizáveis.

- **Prática guiada** — Calcule o ticket médio por loja a partir da receita e do número de vendas.
- **Desafio individual** — Recalcule o total usando os componentes. Demonstre por que somar saldos diários ou tirar média simples de taxas pode enganar.
- **Conferência** — O ticket global é 650/7. O indicador continua correto quando uma loja tem mais pedidos.

<a id="u-04-06"></a>

#### 04.06 · Fechamento e revisão

**Pré-requisitos** — [04.05 · A média das médias funciona?](#u-04-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/04.06)

Explicar variações entre duas edições sem apagar a publicação anterior.

- **Prática guiada** — Publique uma edição sem E09 e outra com o estorno. Identifique as linhas alteradas por chave.
- **Desafio individual** — Registre a versão, o corte e a razão da mudança. Reproduza a primeira edição depois da segunda.
- **Conferência** — A diferença é de −R$ 20 no caixa de fevereiro. A receita bruta de pedidos continua igual.

<a id="u-p04"></a>

#### P04 · Vendas e Financeiro conseguem concordar?

**Pré-requisitos** — [04.06 · Fechamento e revisão](#u-04-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P04)

As equipes mostram valores diferentes para janeiro e fevereiro. Descubra se existe erro.

**Desafio sem roteiro**

A diretoria quer um único número para vendas e dinheiro recebido em fevereiro. O que você colocaria no painel?

<details><summary>Como revisar sua resposta</summary>

Mostre quais decisões dependem de cada data. Reconcilie os valores a partir dos eventos e explique o que se perde ao escolher uma única medida.

</details>

- **Entrega** — Entregue modelo, contratos, totais mensais e uma ponte de reconciliação com acesso aos eventos de origem.
- **Mudança de cenário** — Parta das vendas de fevereiro, inclua o pagamento da compra de janeiro e desconte o estorno. Simule a revisão de corte em separado.
- **Critérios de aceite** — Janeiro tem vendas de R$ 200 e caixa de R$ 120. Fevereiro tem R$ 450 e R$ 510. Os R$ 60 de diferença ficam explicados por E02 e E09.

<a id="ingestion"></a>

### 05 · Ingestão e integração

Reprocesse uma entrega e prove que nenhuma venda entrou duas vezes.

Python e DuckDB no navegador. A API do Banco Mundial requer internet. Os incidentes da Farol usam dados sintéticos e um relógio virtual.

[events.jsonl](caso/events.jsonl) · [orders.csv](caso/orders.csv)

<a id="u-05-01"></a>

#### 05.01 · O primeiro lote da Farol

**Pré-requisitos** — [P02 · Um validador de pedidos](#u-p02) + [P03 · O relatório de vendas da Farol](#u-p03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/05.01)

Distinguir a entrega física do evento de negócio.

- **Prática guiada** — Leia events.jsonl na ordem do arquivo. Separe lote, instante de chegada, identidade e versão.
- **Desafio individual** — Especifique campos obrigatórios por operação e como armazenar a entrada original sem alteração.
- **Conferência** — DELETE pode vir sem valor. Um UPSERT sem valor é rejeitado com referência à linha original.

<a id="u-05-02"></a>

#### 05.02 · O arquivo chegou inteiro?

**Pré-requisitos** — [05.01 · O primeiro lote da Farol](#u-05-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/05.02)

Reconhecer entregas completas, vazias e ausentes.

- **Prática guiada** — Monte manifestos com nome, contagem, tamanho e identificador de lote para A e B.
- **Desafio individual** — Compare arquivo reenviado com outro de mesmo nome e conteúdo diferente. Simule um manifesto que confirma zero linhas.
- **Conferência** — A tem três registros e B tem cinco. Uma entrega vazia confirmada não passa por arquivo desaparecido.

<a id="u-05-03"></a>

#### 05.03 · Como retomar a coleta da API?

**Pré-requisitos** — [05.02 · O arquivo chegou inteiro?](#u-05-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/05.03)

Fazer paginação sem perder linhas ao retomar uma extração.

- **Prática guiada** — Simule três páginas locais de pedidos com um token para a página seguinte. Registre o cursor depois da escrita confirmada.
- **Desafio individual** — Repita a página 2, simule uma resposta HTTP 429 e limite as tentativas com espera progressiva.
- **Conferência** — A coleta produz oito IDs distintos, respeita a espera informada e para com um erro claro se a falha persistir.

<a id="u-05-04"></a>

#### 05.04 · O que mudou no banco?

**Pré-requisitos** — [05.03 · Como retomar a coleta da API?](#u-05-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/05.04)

Comparar snapshot completo, carga incremental e Change Data Capture (CDC).

- **Prática guiada** — Modele duas linhas com o mesmo instante de alteração. Use data e ID para desempatar a paginação de uma leitura estável.
- **Desafio individual** — Remova uma linha na origem. Mostre por que consultar apenas datas de atualização não revela a exclusão física.
- **Conferência** — Você detecta a remoção com snapshot completo ou evento de exclusão e documenta a fronteira entre histórico e mudanças.

<a id="u-05-05"></a>

#### 05.05 · Essa mensagem já passou aqui?

**Pré-requisitos** — [05.04 · O que mudou no banco?](#u-05-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/05.05)

Separar posição de leitura, identidade do evento e ordem da versão.

- **Prática guiada** — Percorra A seguido de B. Compare cada mensagem com a maior versão aceita para o ID.
- **Desafio individual** — Mantenha um marcador de exclusão e isole conteúdos diferentes para a mesma versão. Separe repetição, atraso e conflito.
- **Conferência** — E01 continua excluído. E02 vale R$ 90 e E03 vale R$ 50. Explique por que a mensagem de R$ 95 ficou isolada e confira os três IDs depois de repetir a carga.

<a id="u-05-06"></a>

#### 05.06 · O formato mudou. E agora?

**Pré-requisitos** — [05.05 · Essa mensagem já passou aqui?](#u-05-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/05.06)

Distinguir uma extensão compatível de uma quebra de contrato.

- **Prática guiada** — Inclua um campo opcional de origem e teste um consumidor antigo que ignora campos extras.
- **Desafio individual** — Troque o valor numérico por um objeto. Isole a mensagem, corrija a transformação e reprocesse só a rejeição.
- **Conferência** — O original é rastreável. A mudança incompatível não produz um zero silencioso nem um segundo crédito.

<a id="u-p05"></a>

#### P05 · O lote que chegou duas vezes

**Pré-requisitos** — [05.06 · O formato mudou. E agora?](#u-05-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P05)

Uma interrupção fez a origem reenviar os dois lotes. A operação precisa saber qual estado pode usar.

**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.

**Desafio sem roteiro**

O fornecedor chama o reenvio de “correção”, mas o registro tem a mesma versão e outro valor. Você substituiria o que está em produção?

<details><summary>Como revisar sua resposta</summary>

Mostre o estado antes e depois do conflito. Preserve as duas evidências, indique quem pode resolver a divergência e teste a chegada de uma versão posterior.

</details>

- **Entrega** — Entregue arquivo bruto, histórico de decisões por linha, estado atual e instruções de replay. Use a política descrita no caso.
- **Mudança de cenário** — Interrompa depois do DELETE e retome do começo. Demonstre por que a linha antiga não restaura E01.
- **Critérios de aceite** — Após A o saldo ativo é 200. Após B é 140, com o conflito em quarentena. Repetir mantém duas chaves ativas e uma exclusão registrada.

<a id="processing"></a>

### 06 · Processamento e sistemas distribuídos

Diagnostique uma tarefa lenta e mostre o efeito de receber um evento atrasado.

Use Python, SQL e Web Workers no navegador. As filas, a rede e o relógio do fluxo são simulados.

[events.jsonl](caso/events.jsonl) · [orders.csv](caso/orders.csv)

<a id="u-06-01"></a>

#### 06.01 · Onde o tempo é gasto?

**Pré-requisitos** — [P02 · Um validador de pedidos](#u-p02) + [P03 · O relatório de vendas da Farol](#u-p03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/06.01)

Separar CPU, memória, disco e rede em uma medição.

- **Prática guiada** — Gere várias cópias dos pedidos com IDs únicos. Meça leitura, transformação e escrita separadamente.
- **Desafio individual** — Compare processamento linha a linha e carga integral. Anote tempo, memória e tamanho da entrada.
- **Conferência** — O resultado é igual nas duas versões. Você distingue tempo de espera de processamento sem extrapolar além do teste.

<a id="u-06-02"></a>

#### 06.02 · Partições e paralelismo

**Pré-requisitos** — [06.01 · Onde o tempo é gasto?](#u-06-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/06.02)

Calcular a duração de uma etapa a partir das tarefas.

- **Prática guiada** — Desenhe quatro tarefas independentes de 2, 2, 2 e 14 segundos iniciadas juntas.
- **Desafio individual** — Simule dois executores de uma vaga cada, na ordem dada, e depois comece pela tarefa maior.
- **Conferência** — Sem tempo extra de preparação, quatro vagas bastam para terminar em 14 segundos. Com duas vagas, a ordem original leva 16 segundos e começar pela tarefa mais longa leva 14. Mostre na linha do tempo de onde vêm os dois segundos.

<a id="u-06-03"></a>

#### 06.03 · Shuffle e estratégias de JOIN

**Pré-requisitos** — [06.02 · Partições e paralelismo](#u-06-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/06.03)

Identificar quais dados precisam atravessar a rede.

- **Prática guiada** — Simule duas partições de pedidos e um cadastro pequeno de lojas. Compare redistribuição por chave e broadcast.
- **Desafio individual** — Aumente o cadastro até que a cópia exceda a memória de um executor. Reavalie o plano.
- **Conferência** — O resultado lógico não muda. A escolha explicita bytes enviados, memória por executor e limites da estimativa.

<a id="u-06-04"></a>

#### 06.04 · Skew e agregação parcial (extensão)

**Pré-requisitos** — [06.03 · Shuffle e estratégias de JOIN](#u-06-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/06.04)

Diagnosticar concentração de trabalho em uma única chave.

- **Prática guiada** — Atribua 800 de mil linhas a uma loja. Compare máximo e mediana de linhas por partição.
- **Desafio individual** — Some localmente antes de reagrupar. Mostre por que uma média parcial precisa transportar soma e contagem.
- **Conferência** — O total permanece exato e a comparação mostra o volume antes e depois da redução.

<a id="u-06-05"></a>

#### 06.05 · Batch, streaming e janelas

**Pré-requisitos** — [06.03 · Shuffle e estratégias de JOIN](#u-06-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/06.05)

Leitura opcional · [06.04 · Skew e agregação parcial](#u-06-04)

Separar hora do evento e hora de chegada sem depender de um motor específico.

- **Prática guiada** — Conte mensagens físicas de events.jsonl em janelas de dez minutos, com início inclusivo e fim exclusivo.
- **Desafio individual** — Refaça por hora de chegada. Explique por que E03 muda de janela sem mudar de identidade.
- **Conferência** — Por evento há 5 e 3 mensagens nas duas primeiras janelas. Por chegada há 3, 4 e 1. Aqui até reenvios contam.

<a id="u-06-06"></a>

#### 06.06 · Watermark, estado e retomada

**Pré-requisitos** — [06.05 · Batch, streaming e janelas](#u-06-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/06.06)

Definir quando encerrar uma janela e como corrigir atrasos.

- **Prática guiada** — Na simulação, feche janelas cujo fim seja menor ou igual ao maior horário de evento visto menos cinco minutos.
- **Desafio individual** — Salve a posição e a contagem logo após o DELETE. Retome da próxima linha, separe as mensagens de janelas fechadas e reconcilie com a leitura completa.
- **Conferência** — Quando o maior horário chega a 10h16, a referência é 10h11. A primeira janela já fechou com três mensagens. O reenvio de E01 e a chegada de E03 elevam a contagem corrigida para cinco.

<a id="u-p06"></a>

#### P06 · Um painel rápido que aceita correções

**Pré-requisitos** — [06.06 · Watermark, estado e retomada](#u-06-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P06)

A operação quer acompanhar volume de mensagens sem esperar indefinidamente por atrasos.

**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.

**Desafio sem roteiro**

A operação precisa agir em cinco minutos. O financeiro não aceita perder mensagens atrasadas. Como atender aos dois?

<details><summary>Como revisar sua resposta</summary>

Demonstre o que aparece aos cinco minutos e depois do fechamento. Meça as correções e explique o custo de esperar mais.

</details>

- **Entrega** — Entregue uma simulação local com duas partições, janelas provisórias, fechamento, reconciliação batch e perfil de tarefas.
- **Mudança de cenário** — Compare tolerâncias de 5 e 15 minutos. Interrompa e retome a execução. Feche as janelas restantes no fim do teste.
- **Critérios de aceite** — Com cinco minutos, duas mensagens exigem correção. Com quinze, nenhuma. Após o fechamento, as oito mensagens entram uma vez por posição. Mostre o custo em estado aberto e a espera de cada política.

## Operar com confiança

<a id="delivery"></a>

### 07 · Orquestração e entrega de software

Recupere uma execução interrompida sem repetir a parte já publicada.

Para os exercícios de código, revise funções e listas em Python e filtros em SQL. Docker e Terraform são opcionais.

[events.jsonl](caso/events.jsonl)

<a id="u-07-01"></a>

#### 07.01 · Da chegada dos arquivos à publicação

**Pré-requisitos** — [P05 · O lote que chegou duas vezes](#u-p05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/07.01)

Construir um grafo de tarefas sem ciclos (DAG).

- **Prática guiada** — Separe recebimento, validação, aplicação e publicação de P05. Marque entradas, saídas e efeitos externos.
- **Desafio individual** — Inclua uma auditoria que possa rodar em paralelo e uma barreira antes da publicação.
- **Conferência** — Você distingue ordem obrigatória de mera preferência. Uma falha na auditoria impede a publicação.

<a id="u-07-02"></a>

#### 07.02 · Agendamento e parâmetros

**Pré-requisitos** — [07.01 · Da chegada dos arquivos à publicação](#u-07-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/07.02)

Separar intervalo lógico, horário real e ambiente de execução.

- **Prática guiada** — Defina início inclusivo, fim exclusivo, fuso e identificador para cada execução.
- **Desafio individual** — Rode o mesmo intervalo no dia seguinte e simule uma segunda instância concorrente.
- **Conferência** — Executar amanhã com os mesmos parâmetros seleciona o mesmo intervalo de origem. Mostre como impedir que duas execuções sobrescrevam as mudanças uma da outra na mesma partição.

<a id="u-07-03"></a>

#### 07.03 · Retries e falha parcial

**Pré-requisitos** — [07.02 · Agendamento e parâmetros](#u-07-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/07.03)

Separar indisponibilidade temporária de erro permanente.

- **Prática guiada** — Simule uma falha antes da gravação e outra depois da escrita, antes da confirmação.
- **Desafio individual** — Defina tentativas limitadas para timeout e uma saída de erro para schema inválido.
- **Conferência** — O retry não gera segunda publicação. Um erro de contrato não entra em repetição infinita.

<a id="u-07-04"></a>

#### 07.04 · Backfill e recuperação

**Pré-requisitos** — [07.03 · Retries e falha parcial](#u-07-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/07.04)

Refazer o passado sem alterar entregas alheias.

- **Prática guiada** — Gere uma prévia dos lotes afetados por uma correção em A. Considere a dependência de B.
- **Desafio individual** — Recalcule em área isolada, compare versões e pratique a volta à edição anterior.
- **Conferência** — A execução preserva os dados de entrada e justifica por que B precisa ser reavaliado.

<a id="u-07-05"></a>

#### 07.05 · Ambientes, containers e infraestrutura (extensão)

**Pré-requisitos** — [07.04 · Backfill e recuperação](#u-07-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/07.05)

Separar código, configuração e recursos provisionados.

- **Prática guiada** — Descreva a execução com dependências fixadas, pastas montadas e parâmetros externos. Esboce uma definição de container.
- **Desafio individual** — Modele dois ambientes em infraestrutura como código. Compare o plano sem criar recursos pagos.
- **Conferência** — O mesmo artefato usa destinos separados. Nenhuma credencial aparece no código, imagem ou plano entregue.

<a id="u-07-06"></a>

#### 07.06 · CI/CD e rollback

**Pré-requisitos** — [07.04 · Backfill e recuperação](#u-07-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/07.06)

Leitura opcional · [07.05 · Ambientes, containers e infraestrutura](#u-07-05)

Decidir quando promover uma alteração e quando recuar.

- **Prática guiada** — Monte uma rotina local de integração e entrega contínuas com testes unitários, integração e aprovação.
- **Desafio individual** — Faça uma versão descartar o marcador de exclusão. Teste a promoção e a recuperação do dado publicado.
- **Conferência** — A versão defeituosa é barrada. A instrução de rollback cobre código e dados separadamente.

<a id="u-p07"></a>

#### P07 · Um job que pode ser interrompido

**Pré-requisitos** — [07.06 · CI/CD e rollback](#u-07-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P07)

O processo de publicação perde a confirmação final. Quem está de plantão precisa saber se deve repetir a carga.

**Laboratório opcional da Giro** · [Quando um servidor cai](field/PT.md#plantão-na-giro--quando-um-servidor-cai). Compare a queda do líder, a perda de maioria e a reentrega de um evento depois do commit. Use a execução de exemplo no projeto ou rode o cluster local em Linux x86-64.

**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.

**[Três ciclos do Airflow](field/porto/PT.md#p07--três-ciclos-do-airflow)** · Confira se o segundo ciclo rodou e descubra por que duas mensagens mudaram uma única cobrança.

**[Retomar após a falha](field/porto/PT.md#p07--retomar-após-a-falha)** · Compare o checkpoint no S3 com os offsets do Kafka. Decida quando é seguro confirmar a leitura e explique por que uma soma correta pode esconder duas cobranças erradas.

**Desafio sem roteiro**

São 7h. O job terminou com erro, mas o arquivo já apareceu. A equipe pode rodar de novo?

<details><summary>Como revisar sua resposta</summary>

Use o registro da publicação para decidir. Mostre o que faria se a confirmação tivesse se perdido e em que condição interromperia a retomada.

</details>

- **Entrega** — Entregue DAG executável localmente, parâmetros, registro de tentativas e roteiro de retomada com critérios de parada.
- **Mudança de cenário** — Injete falhas nos dois lados da escrita. Refaça o lote A e recalcule B. Mostre o que foi preservado.
- **Critérios de aceite** — Uma única edição fica ativa, o estado final de P05 se mantém e outra pessoa identifica o último passo confirmado.

<a id="trust"></a>

### 08 · Qualidade e observabilidade

Diante de uma divergência, decida se publica, isola ou bloqueia e comunique o impacto.

Use a bancada de CSV, Python, DuckDB e o simulador de custos no navegador.

[orders.csv](caso/orders.csv) · [payments.csv](caso/payments.csv) · [events.jsonl](caso/events.jsonl)

<a id="u-08-01"></a>

#### 08.01 · Contrato de saída e risco

**Pré-requisitos** — [P04 · Vendas e Financeiro conseguem concordar?](#u-p04) + [P05 · O lote que chegou duas vezes](#u-p05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/08.01)

Relacionar cada regra à decisão que depende dela.

- **Prática guiada** — Liste quem usa o fechamento de P04 e o saldo de P05. Diferencie erro financeiro de atraso operacional.
- **Desafio individual** — Defina responsáveis, severidade, exceções e destino de registros suspeitos.
- **Conferência** — Cada teste tem consequência explícita. Um conflito financeiro crítico não é diluído na taxa geral.

<a id="u-08-02"></a>

#### 08.02 · Perfil e drift

**Pré-requisitos** — [08.01 · Contrato de saída e risco](#u-08-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/08.02)

Separar mudanças de volume, distribuição e schema.

- **Prática guiada** — Calcule falta de datas e frequência por loja. Guarde o tamanho da amostra e o período.
- **Desafio individual** — Simule a conversão de 007 para 7 e a chegada de uma coluna opcional. Compare os sinais.
- **Conferência** — Você distingue perda de identidade de evolução compatível e evita inferir tendência com oito linhas.

<a id="u-08-03"></a>

#### 08.03 · Reconciliação e cobertura

**Pré-requisitos** — [08.02 · Perfil e drift](#u-08-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/08.03)

Testar presença, unicidade e valor usando uma referência independente.

- **Prática guiada** — Use payments.csv como referência. Na cópia, some R$ 10 a E01 e tire R$ 10 de E02.
- **Desafio individual** — Troque um ID por outro inexistente sem alterar o número de linhas nem o total.
- **Conferência** — O teste por valor identifica os dois erros e o de cobertura encontra a chave ausente e a inesperada.

<a id="u-08-04"></a>

#### 08.04 · Thresholds e testes de fronteira

**Pré-requisitos** — [08.03 · Reconciliação e cobertura](#u-08-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/08.04)

Escolher operador, denominador e regra para ausência de entrada.

- **Prática guiada** — A regra bloqueia acima de 2% de inválidos não críticos. Teste 9, 10 e 11 em 500.
- **Desafio individual** — Simule lote vazio sem confirmação e uma única falha crítica. Troque > por ≥ e rode novamente.
- **Conferência** — Só 11 excede o threshold inicial. A igualdade detecta a regressão. Ausência e falha crítica têm decisões próprias.

<a id="u-08-05"></a>

#### 08.05 · Data Quality Tax

**Pré-requisitos** — [08.04 · Thresholds e testes de fronteira](#u-08-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/08.05)

Medir tanto o custo de deixar passar erros quanto o de controlar demais.

- **Prática guiada** — Compare dois controles mensais. O controle A custa R$ 100 e deixa passar 8 erros. O B custa R$ 400 e deixa passar 2. Cada erro que chega ao cliente custa R$ 80.
- **Desafio individual** — A equipe agora investiga 10 alertas falsos por mês no controle B. Cada investigação custa R$ 20. Quanto teria de custar cada erro que passa despercebido para os dois controles empatarem?
- **Conferência** — A custa R$ 740 por mês. B passa de R$ 560 para R$ 760 com as investigações. Mostre por que o ponto de equilíbrio passa de R$ 50 para cerca de R$ 83,33 por erro que chega ao cliente.

<a id="u-08-06"></a>

#### 08.06 · Observabilidade e incidentes

**Pré-requisitos** — [08.05 · Data Quality Tax](#u-08-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/08.06)

Converter sinais em um objetivo de serviço (SLO) e uma resposta operacional.

- **Prática guiada** — Defina entregas pontuais como indicador. Com 200 janelas previstas e meta de 99%, calcule o orçamento de falhas.
- **Desafio individual** — Simule três atrasos. Produza um alerta com evidência, impacto, responsável e critério para encerrar o incidente.
- **Conferência** — O orçamento permite dois atrasos. A taxa de 98,5% exige ação. Registre o descumprimento mesmo depois da correção.

<a id="u-p08"></a>

#### P08 · Publicar, isolar ou bloquear?

**Pré-requisitos** — [08.06 · Observabilidade e incidentes](#u-08-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P08)

Um relatório fecha no total, mas a operação contesta dois pagamentos.

**Desafio sem roteiro**

O total bate com o banco. Dois clientes contestaram os valores. Faltam dez minutos para o fechamento. O que você libera?

<details><summary>Como revisar sua resposta</summary>

Mostre a diferença por pagamento, identifique a edição segura e redija o aviso com impacto e horário da próxima atualização.

</details>

- **Entrega** — Entregue suíte de testes, decisão por cenário, estimativa de custo e comunicado de incidente. Use fonte e cópia separadas.
- **Mudança de cenário** — Teste os erros compensados, ausência de arquivo, atraso e correção. Demonstre a liberação de uma edição revisada.
- **Critérios de aceite** — A versão íntegra passa, todas as falhas plantadas são detectadas e uma divergência crítica impede a publicação mesmo com saldo correto.

<a id="security"></a>

### 09 · Segurança, privacidade e governança

Rastreie uma coluna sensível da origem ao consumo e justifique cada acesso.

Use a loja simulada, o catálogo e o histórico de acessos no navegador. Os exemplos em Python e SQL são opcionais. Use só dados fictícios.

[orders.csv](caso/orders.csv)

<a id="u-09-01"></a>

#### 09.01 · Finalidade e classificação

**Pré-requisitos** — [P01 · As entregas da Farol](#u-p01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/09.01)

Decidir quais dados uma tarefa realmente precisa.

- **Prática guiada** — Use apenas a base fictícia. Classifique ID, loja, valor e data conforme os riscos do uso proposto.
- **Desafio individual** — Acrescente um campo fictício de contato e desenhe um relatório de pontualidade sem expô-lo.
- **Conferência** — Cada campo mantido tem finalidade e responsável. A remoção do contato não altera o indicador.

<a id="u-09-02"></a>

#### 09.02 · Identidades e acesso mínimo

**Pré-requisitos** — [09.01 · Finalidade e classificação](#u-09-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/09.02)

Distinguir identidade humana, serviço e autorização.

- **Prática guiada** — Desenhe uma matriz de leitura, escrita e aprovação para ingestão, operação e análise.
- **Desafio individual** — Simule pedidos de acesso temporário, vencimento e desligamento de um analista.
- **Conferência** — Cada permissão se justifica por uma tarefa. Você demonstra uma solicitação permitida e outra recusada.

<a id="u-09-03"></a>

#### 09.03 · Segredos e ambientes

**Pré-requisitos** — [09.02 · Identidades e acesso mínimo](#u-09-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/09.03)

Identificar onde credenciais poderiam ser expostas no trabalho diário.

- **Prática guiada** — Com marcadores fictícios, desenhe a passagem de uma referência de segredo do ambiente para o job.
- **Desafio individual** — Planeje a troca do segredo e revise exemplos de log, notebook e mensagem de erro.
- **Conferência** — Nenhum segredo real é usado. A evidência mostra quem pode trocar o valor e como validar a troca.

<a id="u-09-04"></a>

#### 09.04 · Catálogo e lineage

**Pré-requisitos** — [09.03 · Segredos e ambientes](#u-09-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/09.04)

Rastrear um indicador até seus campos de origem.

- **Prática guiada** — Desenhe o caminho de due_on e delivered_on até a taxa de pontualidade de P01.
- **Desafio individual** — Simule a renomeação de due_on. Identifique dependentes diretos e relatórios afetados indiretamente.
- **Conferência** — O catálogo liga coluna, transformação, produto, responsável e consumidor. O alerta chega aos dois níveis.

<a id="u-09-05"></a>

#### 09.05 · Privacidade e retenção

**Pré-requisitos** — [09.04 · Catálogo e lineage](#u-09-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/09.05)

Distinguir mascaramento na leitura, minimização e descarte.

- **Prática guiada** — Compare uma tela mascarada e uma exportação sem a coluna de contato.
- **Desafio individual** — Para uma política fictícia de 30 dias, inclua cópias, caches e backups no plano de descarte e exceções.
- **Conferência** — A regra cita quando o prazo começa, quem autoriza exceções e como verificar o descarte sem reexpor dados.

<a id="u-09-06"></a>

#### 09.06 · Auditoria e revisão

**Pré-requisitos** — [09.05 · Privacidade e retenção](#u-09-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/09.06)

Produzir evidência suficiente para investigar uma decisão de acesso.

- **Prática guiada** — Monte um registro com horário, identidade, recurso, ação e decisão, sem gravar dados de negócio.
- **Desafio individual** — Simule uma leitura após a expiração do acesso. Escreva o roteiro de investigação e correção.
- **Conferência** — A trilha distingue tentativa recusada de leitura efetiva e aponta como confirmar a revogação.

<a id="u-p09"></a>

#### P09 · Um relatório que pode ser compartilhado

**Pré-requisitos** — [09.06 · Auditoria e revisão](#u-09-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P09)

Uma equipe externa precisa acompanhar atrasos por loja, sem consultar registros individuais.

**Laboratório opcional da Giro** · [Quando um servidor cai](field/PT.md#plantão-na-giro--quando-um-servidor-cai). Compare a queda do líder, a perda de maioria e a reentrega de um evento depois do commit. Use a execução de exemplo no projeto ou rode o cluster local em Linux x86-64.

**[Acesso ao extrato no Kubernetes](field/porto/PT.md#p09--acesso-ao-extrato-no-kubernetes)** · Compare respostas 200, 401 e 403 na atividade Acesso ao extrato. Separe autenticação via OIDC de autorização via RBAC.

**Desafio sem roteiro**

O parceiro pediu só o total da rede e o de uma loja. Ele consegue descobrir o resultado da outra por diferença?

<details><summary>Como revisar sua resposta</summary>

Teste a subtração e a regra de tamanho mínimo. Apresente uma saída permitida ou justifique por que é preciso esperar mais dados.

</details>

- **Entrega** — Entregue desenho de acesso, catálogo, relatório agregado, política de retenção e exemplos de auditoria. Use dados fictícios.
- **Mudança de cenário** — Aplique a regra simulada de ocultar grupos com menos de cinco pedidos elegíveis. Verifique se o total permite inferir grupos ocultos.
- **Critérios de aceite** — Cada loja tem menos de cinco pedidos elegíveis. Confira se o parceiro consegue deduzir o resultado de uma loja a partir do total da rede e dos relatórios anteriores. Explique os limites dessa proteção.

## Projetar e justificar soluções

<a id="infra"></a>

### 10 · Nuvem, desempenho e FinOps

Compare duas configurações sob a mesma carga, com custo, latência e volume lido.

Simule rede, cache e capacidade no navegador. Compare prazos e custos com runs.csv. Python e SQL são opcionais.

[runs.csv](caso/runs.csv)

<a id="u-10-01"></a>

#### 10.01 · O caminho dos dados na nuvem

**Pré-requisitos** — [P06 · Um painel rápido que aceita correções](#u-p06) + [P09 · Um relatório que pode ser compartilhado](#u-p09) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/10.01)

Relacionar região, rede, identidade, armazenamento e compute.

- **Prática guiada** — Desenhe uma leitura de objetos por um serviço em uma rede privada. Marque resolução de nome, rota e autorização.
- **Desafio individual** — Simule falta de rota e acesso negado. Indique qual evidência pedir em cada caso.
- **Conferência** — O diagnóstico separa conectividade e permissão. Todas as medições podem ser feitas com registros simulados.

<a id="u-10-02"></a>

#### 10.02 · Unidades de consumo

**Pré-requisitos** — [10.01 · O caminho dos dados na nuvem](#u-10-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/10.02)

Calcular custo por execução e por unidade útil.

- **Prática guiada** — Em runs.csv, multiplique trabalhadores, segundos e tarifa horária e divida por 3.600.
- **Desafio individual** — Some as três execuções de A e B separadamente. Normalize por milhão de linhas de saída.
- **Conferência** — A custa R$ 0,95 no total e B R$ 1,30. O denominador é 2.997.000 linhas úteis por configuração.

<a id="u-10-03"></a>

#### 10.03 · Benchmark controlado (extensão)

**Pré-requisitos** — [10.02 · Unidades de consumo](#u-10-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/10.03)

Comparar tempo, custo e correção com a mesma carga.

- **Prática guiada** — Calcule mediana, mínimo e máximo de duração por configuração. Confira as contagens de entrada e saída.
- **Desafio individual** — Proponha mais repetições alternando a ordem de A e B. Acrescente uma comparação de conteúdo.
- **Conferência** — As medianas são 190 e 130 segundos. Três medições não sustentam afirmações sobre o percentil 99 em produção.

<a id="u-10-04"></a>

#### 10.04 · Arquivos, cache e leitura seletiva

**Pré-requisitos** — [10.02 · Unidades de consumo](#u-10-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/10.04)

Leitura opcional · [10.03 · Benchmark controlado](#u-10-03)

Separar ganho de layout de ganho por cache.

- **Prática guiada** — Compare o mesmo filtro em muitos arquivos pequenos e poucos arquivos consolidados. Registre bytes lidos e arquivos abertos.
- **Desafio individual** — Repita com cache frio e quente. Inclua o custo de reorganizar os dados.
- **Conferência** — O relatório distingue o benefício por leitura do custo inicial e dá o número de leituras necessário para compensá-lo.

<a id="u-10-05"></a>

#### 10.05 · Elasticidade e prazo

**Pré-requisitos** — [10.04 · Arquivos, cache e leitura seletiva](#u-10-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/10.05)

Decidir quando a capacidade extra tem valor.

- **Prática guiada** — Para prazo de 150 segundos, conte quantas execuções de cada configuração terminam a tempo.
- **Desafio individual** — Some 25 segundos de inicialização a cada medição e refaça a decisão. Inclua esse tempo no custo se for faturado.
- **Conferência** — B passa de 3/3 para 1/3 dentro do prazo. A permanece em 0/3. A recomendação declara quando começa o relógio.

<a id="u-10-06"></a>

#### 10.06 · FinOps e rateio

**Pré-requisitos** — [10.05 · Elasticidade e prazo](#u-10-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/10.06)

Atribuir custos sem esconder capacidade compartilhada.

- **Prática guiada** — Distribua R$ 300 compartilhados entre dois produtos que consomem 20% e 80% dos recursos.
- **Desafio individual** — Acrescente R$ 40 sem identificação e proponha dono, orçamento e alerta. Não rateie sem uma regra aprovada.
- **Conferência** — R$ 60, R$ 240 e R$ 40 pendentes reconciliam a conta inteira. As hipóteses são explícitas.

<a id="u-p10"></a>

#### P10 · Quanto vale um minuto?

**Pré-requisitos** — [10.06 · FinOps e rateio](#u-10-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P10)

Um consumidor aceita 210 segundos e outro exige 150. A equipe quer escolher uma configuração com base em evidência.

**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.

**Desafio sem roteiro**

O comercial quer garantir 150 segundos por execução no contrato. Com as medições disponíveis, o que você pode prometer?

<details><summary>Como revisar sua resposta</summary>

Compare o tempo completo, incluindo inicialização, com o prazo. Separe o observado em três execuções de uma garantia futura. Proponha como testar sob carga.

</details>

- **Entrega** — Entregue uma planilha ou script com custo por execução, custo unitário, duração e cumprimento de prazo. Use as tarifas fictícias do arquivo.
- **Mudança de cenário** — Recomende uma opção para cada consumidor. Reavalie com inicialização de 25 segundos e descreva o próximo teste.
- **Critérios de aceite** — Sem tempo de inicialização, A é a opção mais barata para o prazo de 210 segundos. Só B cumpre o de 150 segundos nas três medições. Ao incluir a inicialização, nenhuma cumpre o prazo menor nas três tentativas.

<a id="arch"></a>

### 11 · Arquitetura de dados e system design

Defenda uma arquitetura e mostre em que cenário a alternativa seria melhor.

Simule picos e falhas, compare dois desenhos e exporte as decisões. Os exercícios de Python e SQL são opcionais.

[runs.csv](caso/runs.csv) · [events.jsonl](caso/events.jsonl) · [payments.csv](caso/payments.csv)

<a id="u-11-01"></a>

#### 11.01 · Requisitos que mudam o desenho

**Pré-requisitos** — [P07 · Um job que pode ser interrompido](#u-p07) + [P08 · Publicar, isolar ou bloquear?](#u-p08) + [P10 · Quanto vale um minuto?](#u-p10) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/11.01)

Transformar “quase em tempo real” em uma meta verificável.

- **Prática guiada** — Desenhe a linha do tempo entre criação, ingestão e uso. Reserve 4 minutos para processar e publicar dentro de um prazo de 15.
- **Desafio individual** — Compare coletas a cada 10 e 15 minutos e simule uma tentativa extra de 3 minutos.
- **Conferência** — Você identifica o pior caso próximo de 14 ou 19 minutos e explica por que a primeira opção também pode falhar no retry.

<a id="u-11-02"></a>

#### 11.02 · Dimensionamento e picos

**Pré-requisitos** — [11.01 · Requisitos que mudam o desenho](#u-11-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/11.02)

Converter demanda de negócio em volume, vazão e fila.

- **Prática guiada** — Estime bytes por dia para 100 eventos por segundo de 1.000 bytes cada. Use unidades decimais.
- **Desafio individual** — Durante dez minutos, chegam 300 eventos por segundo e o sistema processa até 200 por segundo. Depois, a chegada volta a 100 por segundo. Quando a fila fica vazia?
- **Conferência** — A base é 8,64 GB por dia antes de cópias. O pico cria fila de 60 mil eventos que leva dez minutos para drenar.

<a id="u-11-03"></a>

#### 11.03 · Warehouse, lake ou lakehouse?

**Pré-requisitos** — [11.02 · Dimensionamento e picos](#u-11-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/11.03)

Comparar alternativas pelo padrão de uso e pelas responsabilidades operacionais.

- **Prática guiada** — Desenhe uma solução para relatórios SQL e outra que também preserve arquivos variados para reprocessamento.
- **Desafio individual** — Compare gestão de tabelas, isolamento, custo, portabilidade, leitura concorrente e recuperação. Remova uma exigência e refaça a escolha.
- **Conferência** — Você explica quem garante consistência e quais recursos seriam dispensáveis se o requisito mudasse.

<a id="u-11-04"></a>

#### 11.04 · Domínios e interfaces de consumo (extensão)

**Pré-requisitos** — [11.03 · Warehouse, lake ou lakehouse?](#u-11-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/11.04)

Delimitar responsabilidades por produto de dados e escolher entre tabela, arquivo, evento e API.

- **Prática guiada** — Separe Pedidos e Pagamentos. Defina chaves, unidade monetária, responsável e expectativa de atualização.
- **Desafio individual** — Proponha uma alteração incompatível no contrato e uma migração que preserve consumidores antigos.
- **Conferência** — Dois consumidores com necessidades diferentes têm interfaces justificadas e um plano para desativar a versão anterior.

<a id="u-11-05"></a>

#### 11.05 · Consistência e indisponibilidade

**Pré-requisitos** — [11.03 · Warehouse, lake ou lakehouse?](#u-11-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/11.05)

Leitura opcional · [11.04 · Domínios e interfaces de consumo](#u-11-04)

Definir quais decisões toleram informação desatualizada.

- **Prática guiada** — Simule uma falha de comunicação entre duas réplicas. Compare mostrar um painel atrasado e autorizar um pagamento.
- **Desafio individual** — Desenhe uma resposta degradada, sinalização de atraso e reconciliação após o retorno.
- **Conferência** — O desenho explicita quais operações param e como evitar decisões financeiras duplicadas. O painel mostra seu último corte.

<a id="u-11-06"></a>

#### 11.06 · Recuperação e decisão registrada

**Pré-requisitos** — [11.05 · Consistência e indisponibilidade](#u-11-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/11.06)

Confrontar perda tolerável (RPO) e tempo de recuperação (RTO) com um ensaio.

- **Prática guiada** — A falha ocorre às 10h30. O último ponto recuperável é 10h10 e a validação termina às 11h05.
- **Desafio individual** — Compare com RPO de 15 minutos e RTO de 45. Escreva um registro de decisão com alternativa, risco e data de revisão.
- **Conferência** — Com até 20 minutos de dados perdidos, o ensaio ultrapassa o RPO. A volta em 35 minutos respeita o RTO. Que mudança reduziria a perda de dados? Como você a testaria?

<a id="u-p11"></a>

#### P11 · Uma arquitetura sob revisão

**Pré-requisitos** — [11.06 · Recuperação e decisão registrada](#u-11-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P11)

A Rede Farol precisa de um painel em 15 minutos e fechamento financeiro diário auditável. Use o pico do módulo 11.02.

**Laboratório opcional da Giro** · [Quando um servidor cai](field/PT.md#plantão-na-giro--quando-um-servidor-cai). Compare a queda do líder, a perda de maioria e a reentrega de um evento depois do commit. Use a execução de exemplo no projeto ou rode o cluster local em Linux x86-64.

**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.

**Desafio sem roteiro**

No pico de vendas, uma origem fica indisponível por 40 minutos. O painel precisa atualizar a cada 15. O que o gerente verá?

<details><summary>Como revisar sua resposta</summary>

Mostre a tela em dois instantes, com a idade dos dados e a cobertura. Estime quanto tempo levará para recuperar o atraso enquanto novas vendas chegam.

</details>

- **Entrega** — Entregue dois desenhos, orçamento de latência, cálculo de capacidade, custo estimado e plano de recuperação com responsabilidades.
- **Mudança de cenário** — Simule a perda de uma origem durante o pico. Mostre o que continua visível e como recuperar sem duplicar.
- **Critérios de aceite** — Defenda uma opção com números e declare quando trocaria de desenho. Identifique hipóteses que ainda precisam de medição.

<a id="product"></a>

### 12 · Produto, comunicação e projeto final

Entregue um produto reproduzível com instruções de operação e explique uma limitação a quem usa o dado.

Use a simulação no navegador. Para a revisão independente, extraia o kit em uma pasta limpa e use Python 3.10 ou posterior.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv) · [payments.csv](caso/payments.csv) · [events.jsonl](caso/events.jsonl) · [runs.csv](caso/runs.csv)

<a id="u-12-01"></a>

#### 12.01 · Quem vai usar o produto?

**Pré-requisitos** — [P11 · Uma arquitetura sob revisão](#u-p11) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/12.01)

Descobrir qual decisão o dado deve apoiar e quem responde pelos erros.

- **Prática guiada** — Simule conversas com Operações e Financeiro. Pergunte sobre prazo, tolerância a erro e ação diante de atraso.
- **Desafio individual** — Resolva o conflito entre painel rápido e fechamento exato. Escreva o que a primeira versão deixa de fora.
- **Conferência** — Cada requisito cita usuário, decisão, consequência e aprovador. Suposições aparecem como questões em aberto.

<a id="u-12-02"></a>

#### 12.02 · Critérios de aceite e plano de teste

**Pré-requisitos** — [12.01 · Quem vai usar o produto?](#u-12-01) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/12.02)

Transformar promessas em condições que outra pessoa consiga verificar.

- **Prática guiada** — Escreva um exemplo normal, um de fronteira e um de falha para cada entrega.
- **Desafio individual** — Defina quem autoriza a publicação se o painel estiver atualizado, mas o extrato estiver ausente.
- **Conferência** — Para cada caso, registre a entrada, o resultado esperado, o que observou e a decisão. Se o extrato do banco faltar, o fechamento fica pendente.

<a id="u-12-03"></a>

#### 12.03 · Uma entrega de ponta a ponta

**Pré-requisitos** — [12.02 · Critérios de aceite e plano de teste](#u-12-02) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/12.03)

Montar uma primeira versão pequena, da leitura à publicação.

- **Prática guiada** — Integre o validador, o modelo de vendas e a conciliação. Exponha uma edição com ID e data de corte.
- **Desafio individual** — Rode novamente a mesma entrada. Compare os registros por chave e o conteúdo antes de comparar totais.
- **Conferência** — Há oito registros válidos, dos quais sete vendas não canceladas somam R$ 650. O caixa líquido de R$ 630 é explicado sem misturar o cenário de CDC.

<a id="u-12-04"></a>

#### 12.04 · Documentação e revisão independente

**Pré-requisitos** — [12.03 · Uma entrega de ponta a ponta](#u-12-03) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/12.04)

Entregar um roteiro que funcione fora da máquina do autor.

- **Prática guiada** — Registre requisitos, comandos, resultados, alertas e reversão. Prepare dados de teste em uma pasta limpa.
- **Desafio individual** — Peça uma reprodução por outra pessoa ou simule em ambiente novo. Registre qual modalidade usou e feche uma lacuna encontrada.
- **Conferência** — O roteiro reproduz a primeira edição, identifica os artefatos e recupera um erro sem instruções orais.

<a id="u-12-05"></a>

#### 12.05 · Comunicação de incidente

**Pré-requisitos** — [12.04 · Documentação e revisão independente](#u-12-04) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/12.05)

Explicar o mesmo problema para públicos diferentes.

- **Prática guiada** — Injete os erros compensados de 08.03. Escreva um aviso curto com impacto, última edição segura e próxima atualização.
- **Desafio individual** — Produza uma nota técnica com linha do tempo, hipótese, evidência, correção e prevenção. Separe o que ainda é incerto.
- **Conferência** — O aviso diz qual decisão suspender. A nota permite reproduzir a falha sem expor dados sensíveis.

<a id="u-12-06"></a>

#### 12.06 · Defesa e passagem para operação

**Pré-requisitos** — [12.05 · Comunicação de incidente](#u-12-05) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/12.06)

Demonstrar que o produto continua confiável quando mudam as condições.

- **Prática guiada** — Prepare uma demonstração de dez minutos com versão saudável, falha e recuperação. Aponte evidências dos projetos anteriores.
- **Desafio individual** — Receba uma mudança de prazo ou de volume. Explique qual premissa de P11 deixou de valer e revise a decisão.
- **Conferência** — Há um responsável pela operação, limites conhecidos, custo estimado e uma justificativa verificável para a próxima melhoria.

<a id="u-p12"></a>

#### P12 · Projeto final da Rede Farol

**Pré-requisitos** — [12.06 · Defesa e passagem para operação](#u-12-06) · [Ver no portal](https://marquesantero.github.io/opendata/#/pt/data-engineering/2026.12/P12)

Entregue uma solução que permita acompanhar pedidos e fechar o caixa com evidência de cada decisão. Use dados sintéticos e execução local reproduzível.

**Laboratório opcional da Giro** · [Quando um servidor cai](field/PT.md#plantão-na-giro--quando-um-servidor-cai). Compare a queda do líder, a perda de maioria e a reentrega de um evento depois do commit. Use a execução de exemplo no projeto ou rode o cluster local em Linux x86-64.

**Giro · [Do Kafka à publicação](field/porto/PT.md)** · Acompanhe uma falha, o retry do Airflow e o processamento Spark. Confira o arquivo no Kubernetes e decida se o lote no S3 pode ser publicado. No terceiro cenário, investigue uma releitura do Spark e duas publicações concorrentes. Use o navegador ou o kit local.

**Desafio sem roteiro**

São 17h40. O financeiro fecha às 18h. Duas cobranças foram contestadas, o saldo total confere e o fornecedor acabou de reenviar o arquivo. Você autoriza o fechamento?

<details><summary>Como revisar sua resposta</summary>

Registre a decisão às 17h40, os dados que faltam e o que o financeiro verá às 18h. Reproduza a falha e a recuperação. Entregue o plantão a outra pessoa com instruções que ela consiga testar.

</details>

- **Entrega** — Entregue código, testes, contratos, indicadores, arquitetura, decisões de acesso e custo, roteiro de operação e resumo executivo. Mantenha os eventos de P05 como teste isolado. Na parte 2, implemente a conciliação da Giro, crie dois testes adicionais e entregue o código com as evidências de reprodução.
- **Mudança de cenário** — Demonstre uma execução limpa, um replay, uma divergência que se anula no total e uma retomada após falha. Mostre o que o consumidor vê em cada etapa.
- **Critérios de aceite** — O replay não duplica vendas. A divergência bloqueia a edição afetada, a última edição segura permanece acessível e a recuperação reconcilia por chave. Depois da demonstração, antecipe o fechamento em 15 minutos e retire a confirmação de que o reenvio substitui o arquivo anterior. Reavalie sua decisão, diga quem avisaria e quando voltaria a avaliar. Aplique a rubrica da grade.
