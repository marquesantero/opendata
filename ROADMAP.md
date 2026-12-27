# Roadmap do Open Data

[Plano e critérios](PLANO.md) · Base dca5e92 · Cada linha registra o que pode ser conferido. Atualize no mesmo commit da entrega. Uma tarefa parcial permanece aberta.

## Entregas locais

- [x] A1 · Makefile, tools/browser.py e workflows de PR, publicação e APIs. Runtimes conferidos com duas distribuições do Node 22.22.1. O SQL usa SHA-256 do WebAssembly descompactado para separar o conteúdo da variação do gzip.
- [x] A2 · LICENSE, Dependabot e make kits. Doze pacotes regenerados e conferidos.
- [x] B1 · Política de conteúdo, foco e busca. check-portal passa com três temas, dados de CSV e navegação por teclado.
- [x] B2 · Backup com replay de checkpoint e carregamento de oficinas sob demanda. A página inicial preserva o farol.
- [x] C1 · Seis práticas Python e quatro SQL. check-study executa as respostas nos dois idiomas.
- [x] C2 · Doze diagnósticos, seis atalhos, 61 referências e estimativas editoriais por aula e projeto.
- [x] D1 · Dezesseis cenários nos quatro projetos de fechamento de bloco e retomada após três dias.
- [x] D2 · Caso LGPD, capturas públicas e kit local. SQLite confirmou rollback e replay. Spark local somou 2400. dbt passou nos quatro passos e bloqueou o conflito.
- [x] D3 · Giro no P12. check-field reproduziu a falha inicial, a solução e a entrega dos dois idiomas.
- [x] E1 · Ficha para impressão e respostas comentadas na grade. [Protocolo de piloto](PILOTO.md) preparado.
- [x] E2 · Validação local integrada em cinco grupos de navegador, incluindo a investigação das 8h17. Exercícios do IBGE e do Banco Mundial verificados com dados públicos e cópias locais.

## Publicação

[![CI e publicação da main](https://github.com/marquesantero/opendata/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/marquesantero/opendata/actions/workflows/pages.yml?query=branch%3Amain)

O indicador acompanha a última execução da main. [Histórico dos deploys](https://github.com/marquesantero/opendata/deployments) · [Abrir a grade publicada](https://marquesantero.github.io/opendata/#/pt/grade)

## Acompanhar depois da entrega

- [ ] Observar um iniciante, um analista e um profissional experiente. Registrar ajuda solicitada, tempo e resultado em outro dia, com consentimento.
- [ ] Ajustar a duração editorial e a sequência com base nas observações. Registrar tamanho da amostra, faixa e edição.
- [ ] Medir demanda por indexação individual, tecnologias adicionais e materiais de turma antes de expandir.


## Próximas decisões de engenharia

- [ ] Avaliar carregamento por área após medir o primeiro acesso à oficina. A primeira separação adia as oficinas em conjunto.
- [ ] Ampliar a coleção de laboratórios opcionais com broker de streaming, orquestrador e IAM em ambiente delimitado. O kit Giro cobre SQLite, Spark, dbt e DuckDB.
- [ ] Ampliar testes de acessibilidade com leitores de tela reais e validar as respostas abertas em duplas.
- [ ] Revisar as dependências compartilhadas entre enunciados e dados do caso a cada troca de edição. Manter resultados de referência calculados de forma independente.
