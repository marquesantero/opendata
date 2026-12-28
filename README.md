# Open Data

[![Open Data · Engenharia de dados · Data engineering](docs/assets/open-data.png)](https://marquesantero.github.io/opendata/)

**[Estudar em português](https://marquesantero.github.io/opendata/#/pt/home) · [Study in English](https://marquesantero.github.io/opendata/#/en/home)**

[Testar a próxima versão](https://marquesantero.github.io/opendata/rc/#/pt/home) · [Try the release candidate](https://marquesantero.github.io/opendata/rc/#/en/home)

Na versão de teste, você estuda como visitante. Baixe os projetos que quiser guardar. As contas fazem parte de um ensaio separado e fechado.

The release candidate is open to guests. Download the projects you want to keep. Accounts are limited to a separate, private test.

Como duas cobranças erradas podem passar pela conferência do caixa? A Rede Farol, uma loja fictícia, acompanha você da leitura de um arquivo até a investigação de um incidente em produção. São 12 áreas, 74 aulas e 12 projetos. Os laboratórios de Python e SQL rodam no navegador, sem cadastro.

- [Primeira aula](https://marquesantero.github.io/opendata/#/pt/grade/01.01) · Descubra o que cada linha de um pedido representa.
- [Grade curricular](https://marquesantero.github.io/opendata/#/pt/grade) · Consulte pré-requisitos, exercícios e projetos.
- [Laboratório](https://marquesantero.github.io/opendata/#/pt/lab) · Escreva consultas SQL e confira os resultados.
- [Plantão das 8h17](https://marquesantero.github.io/opendata/#/pt/grade/08.06) · Investigue uma queda de 12% nos pedidos com todos os jobs verdes.
- [LGPD na prática](https://marquesantero.github.io/opendata/#/pt/grade/09.05) · Decida como encaminhar um pedido de exclusão.
- [Plantão na Giro](docs/field/PT.md#plantão-na-giro--quando-um-servidor-cai) · Derrube o líder de um cluster NATS, acompanhe o retry no Dagster e confira o fechamento no PostgreSQL. O projeto P07 também traz uma execução de exemplo.
- [Giro · do Kafka à publicação](docs/field/porto/PT.md) · Por que segurar um lote se a soma bateu? Compare dois extratos e investigue a queda de um worker no navegador ou execute Kafka, Airflow, Spark, SeaweedFS e Kubernetes na sua máquina.
- [Três ciclos do Airflow](docs/field/porto/PT.md#p07--três-ciclos-do-airflow) e [acesso ao extrato no Kubernetes](docs/field/porto/PT.md#p09--acesso-ao-extrato-no-kubernetes) · Investigue um painel que parou de mudar e um pedido de acesso negado.
- [Retomar após a falha](docs/field/porto/PT.md#p07--retomar-após-a-falha) · O arquivo foi salvo, mas o Kafka ainda espera a confirmação. Descubra como retomar sem descontar duas vezes.
- [Projeto final](https://marquesantero.github.io/opendata/#/pt/grade/P12) · Investigue o fechamento, decida o que publicar e prepare uma entrega para revisão. Em seguida, programe a conciliação da Giro e leve seus testes no ZIP.

Aulas, laboratórios e projetos estão abertos sem cadastro. Como visitante, você pode praticar, mas não cria um histórico. No piloto, entre com uma conta convidada para salvar o progresso e personalizar seu perfil. A matrícula é opcional.

Use dados fictícios. Baixe o código e os arquivos que quiser guardar antes de fechar a aba. A cópia de **Meu aprendizado** inclui somente as marcações das aulas. Os exemplos com APIs públicas dependem dos serviços externos.

## In English

How can two incorrect charges go unnoticed when the cash total is right? Follow Farol, a fictional retailer, from a first look at an order file to a production incident. Work through 12 areas, 74 lessons and 12 projects. Run Python and SQL directly in your browser without signing up.

[First lesson](https://marquesantero.github.io/opendata/#/en/grade/01.01) · [Curriculum](https://marquesantero.github.io/opendata/#/en/grade) · [SQL lab](https://marquesantero.github.io/opendata/#/en/lab) · [Incident investigation](https://marquesantero.github.io/opendata/#/en/grade/08.06) · [Privacy case](https://marquesantero.github.io/opendata/#/en/grade/09.05) · [Final project and Giro coding challenge](https://marquesantero.github.io/opendata/#/en/grade/P12)

[Giro · from Kafka to release](docs/field/porto/EN.md) · Why hold a batch when totals match? Compare two statements and investigate a worker failure in your browser or run Kafka, Airflow, Spark, SeaweedFS and Kubernetes locally.

[Three Airflow runs](docs/field/porto/EN.md#p07--three-airflow-runs) and [statement access in Kubernetes](docs/field/porto/EN.md#p09--statement-access-in-kubernetes) · Investigate a dashboard that stopped changing and a denied read request.

[Recover after failure](docs/field/porto/EN.md#p07--recover-after-failure) · The file was saved but Kafka still expects a commit. Resume without applying the discount twice.

[On call at Giro](docs/field/EN.md#on-call-at-giro--when-a-server-goes-down) · Stop the leader of a NATS cluster, follow the Dagster retry and verify the PostgreSQL release. P07 includes a sample run.

Lessons, labs and projects are open without an account. Guests can practice without creating a study history. During the pilot, sign in with an invited account to save progress and customize your profile. Enrollment is optional.

Use fictional data. Download code and files you want to keep before closing the tab. **My learning** backups contain only lesson progress. Live API exercises rely on external services.

## Desenvolvimento local / Local development

Use `make preview` para abrir o [laboratório de duas sessões](tools/architecture/README.md) e o portal em uma única origem local. O laboratório usa contas fictícias e não acessa serviços hospedados.

Run `make preview` to serve the portal and a two-device simulation locally. Test accounts exist only in the simulation and never contact hosted services.

Use Python 3.10+ e Node.js 22 para as verificações. Para abrir o portal localmente, basta servir a pasta `docs` com Python.

```sh
python3 -m http.server 18746 --bind 127.0.0.1 --directory docs
```

[Portal local](http://127.0.0.1:18746/navegacao.html) · [Estrutura e testes](docs/estrutura.md) · [Grade em português](docs/grade-curricular.md) · [English curriculum](docs/curriculum.md)

Run `bash tools/check.sh` from the repository root to validate the curriculum, example programs, datasets and project kits. The [Pages workflow](.github/workflows/pages.yml) runs those checks on pull requests and publishes successful builds of `main`. It copies `docs/navegacao.html` to `index.html` in the deployment artifact, keeping both addresses available.

[Como contribuir / Contributing](CONTRIBUTING.md) · [Reportar um problema / Report an issue](https://github.com/marquesantero/opendata/issues) · [Discussões / Discussions](https://github.com/marquesantero/opendata/discussions)


## Evolução e licenças / Roadmap and licenses

[Plano](PLANO.md) · [Roadmap](ROADMAP.md) · [Verificações locais / Local checks](CONTRIBUTING.md)

[Arquitetura proposta / Proposed architecture](ARQUITETURA.md) · [Capacidade e operação / Capacity and operations](OPERACAO.md)

O [código próprio usa MIT](LICENSE). O [material didático próprio usa CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br). Cite o Open Data e a fonte, indique as alterações, mantenha a mesma licença nas adaptações e respeite a restrição de uso não comercial. Dependências, dados de APIs e cursos externos seguem os respectivos termos.

Original code uses MIT. Original educational content uses [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Credit Open Data, link to the source and license, disclose changes and share adaptations under the same terms for noncommercial use. External materials retain their own terms.
