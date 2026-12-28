<p align="right"><strong>Português</strong> · <a href="README.en.md">English</a></p>

[![Open Data — Engenharia de dados na prática. 12 áreas, 74 aulas, 148 exercícios e 12 projetos.](.github/readme/cover-pt.png)](https://marquesantero.github.io/opendata/rc/#/pt/home)

<p align="center">
  <a href="https://marquesantero.github.io/opendata/rc/#/pt/grade/01.01"><strong>Primeira&nbsp;aula →</strong></a> ·
  <a href="https://marquesantero.github.io/opendata/rc/#/pt/grade">Grade</a> ·
  <a href="https://marquesantero.github.io/opendata/rc/#/pt/lab">Laboratório&nbsp;SQL</a>
</p>

O Open Data é uma formação gratuita em engenharia de dados. Você aprende a investigar problemas como este, com **Python e SQL no navegador**, sem instalar nada para começar.

[![Dois pedidos viram três linhas depois do JOIN. O pedido 1001 aparece duas vezes, uma por item. Abra o experimento para comparar.](.github/readme/join-pt.png)](https://marquesantero.github.io/opendata/rc/#/pt/join)

[Abra o experimento](https://marquesantero.github.io/opendata/rc/#/pt/join) e alterne entre **Antes do JOIN** e **Depois do JOIN**. Acompanhe o pedido 1001. Quantas vezes o valor dele entra na soma?

> O [portal da Intentus](https://opendata.intentus.dev/#/pt/home) e a [versão de teste no GitHub Pages](https://marquesantero.github.io/opendata/rc/#/pt/home) oferecem as mesmas aulas para visitantes. O progresso não fica salvo. Guarde o link da aula e baixe seus arquivos antes de fechar a aba. O login ainda está em teste local. [Versão anterior no GitHub Pages](https://marquesantero.github.io/opendata/#/pt/home)

## Por onde começar?

**Nunca programei.**

Comece com [duas compras da Farol](https://marquesantero.github.io/opendata/rc/#/pt/grade/01.01). Basta comparar os dois arquivos. Depois do [primeiro projeto](https://marquesantero.github.io/opendata/rc/#/pt/grade/P01), você pode seguir por [Python](https://marquesantero.github.io/opendata/rc/#/pt/grade/02.01) ou [SQL](https://marquesantero.github.io/opendata/rc/#/pt/grade/03.01).

**Já trabalho com dados.**

Tente resolver [o lote que chegou duas vezes](https://marquesantero.github.io/opendata/rc/#/pt/grade/P05). Se o total fechar, como você vai provar que nenhum pedido entrou em duplicidade?

**Quero testar minhas decisões.**

São [8h17 da manhã](https://marquesantero.github.io/opendata/rc/#/pt/grade/08.06). Todos os jobs terminaram sem erro, mas o painel mostra 12% menos pedidos. O que você verifica antes de avisar o time de vendas?

## O que muda ao longo do curso

- **01–03 · Dados, Python e SQL.** Leia os arquivos da loja, escreva um validador e monte o primeiro relatório de vendas.
- **04–06 · Modelagem, ingestão e processamento.** Defina o que conta como venda e trate atrasos, reenvios e correções.
- **07–09 · Orquestração, qualidade e segurança.** Recupere uma execução interrompida, investigue alertas e decida quem pode acessar o relatório.
- **10–12 · Custos, arquitetura e produto.** Compare soluções e entregue um [projeto final](https://marquesantero.github.io/opendata/rc/#/pt/grade/P12) que outra pessoa consiga operar.

[Consultar as 74 aulas, os pré-requisitos e os critérios de cada projeto →](docs/grade-curricular.md)

## Um desafio de produção

Uma viagem de bicicleta teve o preço corrigido. O arquivo com o desconto foi salvo, mas o processo caiu antes de confirmar a leitura no Kafka. **Como retomar sem dar o desconto duas vezes?**

[![O Kafka e o S3 indicam posições diferentes na partição P1. A atividade pede que você escolha como retomar o processamento.](.github/readme/recovery-pt.png)](https://marquesantero.github.io/opendata/rc/#/pt/grade/P07)

**Em um computador com poucos recursos**, abra [Laboratório](https://marquesantero.github.io/opendata/rc/#/pt/lab) e escolha **Começar a simulação**. Em quatro passos, você confere uma cobrança repetida e acompanha uma correção atrasada. Para executar o código, escolha **Com Python** e baixe o [kit leve](docs/field/light/PT.md). São cerca de 11 KiB, com Python e SQLite, sem servidores.

**No navegador**, abra o [projeto 07](https://marquesantero.github.io/opendata/rc/#/pt/grade/P07), expanda **Giro · do Kafka à publicação** e escolha **Retomar após a falha**. Você vai comparar registros de uma execução real.

**Na sua máquina**, reproduza a falha com o [kit Porto](docs/field/porto/PT.md). Ele usa Kafka, Airflow, Spark e SeaweedFS com API S3. A etapa de Kubernetes é opcional. Para investigar a queda de um servidor com NATS, Dagster e PostgreSQL, use o [kit Giro](docs/field/PT.md).

## Quer contribuir?

Uma explicação ficou confusa? [Conte onde travou](https://github.com/marquesantero/opendata/issues/new?template=report.md) e inclua o link da aula. Para propor um exercício ou uma nova área, veja o [guia de contribuição](CONTRIBUTING.md).

<details>
<summary><strong>Rodar o portal localmente e conferir os testes</strong></summary>

Na raiz do repositório, execute o comando abaixo e abra o [portal local](http://127.0.0.1:18746/navegacao.html#/pt/home).

```sh
python3 -m http.server 18746 --bind 127.0.0.1 --directory docs
```

Use Python 3.10+ e Node.js 22 para validar o material com `make check`. Para testar o navegador, rode `make setup` e depois `make browser`. Para atualizar as imagens deste guia, execute `node tools/sql-web/readme-art.mjs` após o setup.

O [piloto de contas](tools/architecture/README.md) é separado do portal público. Use `make preview` para simular duas sessões com dados fictícios.

[Arquitetura](ARQUITETURA.md) · [Operação e custos](OPERACAO.md) · [Roadmap](ROADMAP.md) · [Segurança](SECURITY.md)

</details>

[![Testes e publicação](https://github.com/marquesantero/opendata/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/marquesantero/opendata/actions/workflows/pages.yml)

[Código sob MIT](LICENSE) · [Conteúdo sob CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br) · [Termos de uso](LICENSE)
