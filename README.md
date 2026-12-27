# Open Data

[![Open Data · Engenharia de dados · Data engineering](docs/assets/open-data.png)](https://marquesantero.github.io/opendata/)

**[Estudar em português](https://marquesantero.github.io/opendata/#/pt/home) · [Study in English](https://marquesantero.github.io/opendata/#/en/home)**

Como duas cobranças erradas podem passar pela conferência do caixa? A Rede Farol, uma loja fictícia, acompanha você da leitura de um arquivo até a investigação de um incidente em produção. São 12 áreas, 74 aulas e 12 projetos. Os laboratórios de Python e SQL rodam no navegador, sem cadastro.

- [Primeira aula](https://marquesantero.github.io/opendata/#/pt/grade/01.01) · Descubra o que cada linha de um pedido representa.
- [Grade curricular](https://marquesantero.github.io/opendata/#/pt/grade) · Consulte pré-requisitos, exercícios e projetos.
- [Laboratório](https://marquesantero.github.io/opendata/#/pt/lab) · Escreva consultas SQL e confira os resultados.
- [Plantão das 8h17](https://marquesantero.github.io/opendata/#/pt/grade/08.06) · Investigue uma queda de 12% nos pedidos com todos os jobs verdes.
- [LGPD na prática](https://marquesantero.github.io/opendata/#/pt/grade/09.05) · Decida como encaminhar um pedido de exclusão.
- [Projeto final](https://marquesantero.github.io/opendata/#/pt/grade/P12) · Investigue o fechamento, decida o que publicar e prepare uma entrega para revisão. Em seguida, programe a conciliação da Giro e leve seus testes no ZIP.

Use dados fictícios nos exercícios. Abra **Meu progresso e privacidade** no rodapé para guardar uma cópia dos rascunhos e das cargas locais. Baixe seus projetos antes de limpar os dados do site ou mudar de dispositivo. Os exemplos com APIs públicas dependem dos serviços externos.

## In English

How can two incorrect charges go unnoticed when the cash total is right? Follow Farol, a fictional retailer, from a first look at an order file to a production incident. Work through 12 areas, 74 lessons and 12 projects. Run Python and SQL directly in your browser without signing up.

[First lesson](https://marquesantero.github.io/opendata/#/en/grade/01.01) · [Curriculum](https://marquesantero.github.io/opendata/#/en/grade) · [SQL lab](https://marquesantero.github.io/opendata/#/en/lab) · [Incident investigation](https://marquesantero.github.io/opendata/#/en/grade/08.06) · [Privacy case](https://marquesantero.github.io/opendata/#/en/grade/09.05) · [Final project and Giro coding challenge](https://marquesantero.github.io/opendata/#/en/grade/P12)

Use fictional data. Use **My progress and privacy** in the footer to back up saved drafts and ingestion files. Download your work before switching devices or clearing site data. Live API exercises rely on external services.

## Desenvolvimento local / Local development

Use Python 3.10+ e Node.js 22 para as verificações. Para abrir o portal localmente, basta servir a pasta `docs` com Python.

```sh
python3 -m http.server 18746 --bind 127.0.0.1 --directory docs
```

[Portal local](http://127.0.0.1:18746/navegacao.html) · [Estrutura e testes](docs/estrutura.md) · [Grade em português](docs/grade-curricular.md) · [English curriculum](docs/curriculum.md)

Run `bash tools/check.sh` from the repository root to validate the curriculum, example programs, datasets and project kits. The [Pages workflow](.github/workflows/pages.yml) runs those checks on pull requests and publishes successful builds of `main`. It copies `docs/navegacao.html` to `index.html` in the deployment artifact, keeping both addresses available.

[Como contribuir / Contributing](CONTRIBUTING.md) · [Reportar um problema / Report an issue](https://github.com/marquesantero/opendata/issues) · [Discussões / Discussions](https://github.com/marquesantero/opendata/discussions)


## Evolução e licenças / Roadmap and licenses

[Plano](PLANO.md) · [Roadmap](ROADMAP.md) · [Verificações locais / Local checks](CONTRIBUTING.md)

O [código próprio usa MIT](LICENSE). O [material didático próprio usa CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br). Cite o Open Data e a fonte, indique as alterações, mantenha a mesma licença nas adaptações e respeite a restrição de uso não comercial. Dependências, dados de APIs e cursos externos seguem os respectivos termos.

Original code uses MIT. Original educational content uses [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Credit Open Data, link to the source and license, disclose changes and share adaptations under the same terms for noncommercial use. External materials retain their own terms.
