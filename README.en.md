<p align="right"><a href="README.md">Português</a> · <strong>English</strong></p>

[![Open Data — Hands-on data engineering. 12 areas, 74 lessons, 148 exercises and 12 projects.](.github/readme/cover-en.png)](https://marquesantero.github.io/opendata/rc/#/en/home)

<p align="center">
  <a href="https://marquesantero.github.io/opendata/rc/#/en/grade/01.01"><strong>First&nbsp;lesson →</strong></a> ·
  <a href="https://marquesantero.github.io/opendata/rc/#/en/grade">Curriculum</a> ·
  <a href="https://marquesantero.github.io/opendata/rc/#/en/lab">SQL&nbsp;lab</a>
</p>

Open Data is a free, hands-on data engineering course. You'll investigate problems like this one using **Python and SQL in your browser**. There's nothing to install to get started.

[![A JOIN turns two orders into three rows. Order 1001 appears once for each item. Open the experiment to compare the two views.](.github/readme/join-en.png)](https://marquesantero.github.io/opendata/rc/#/en/join)

[Open the experiment](https://marquesantero.github.io/opendata/rc/#/en/join) and switch between **Before JOIN** and **After JOIN**. Follow order 1001. How many times does its value get counted?

> The [Intentus portal](https://opendata.intentus.dev/#/en/home) and the [GitHub Pages release candidate](https://marquesantero.github.io/opendata/rc/#/en/home) offer the same lessons to guests. Your progress isn't saved. Bookmark the lesson and download your files before closing the tab. Sign-in is still being tested locally. [Previous version on GitHub Pages](https://marquesantero.github.io/opendata/#/en/home)

## Where should I start?

**I've never written code.**

Start with [two purchases at Farol](https://marquesantero.github.io/opendata/rc/#/en/grade/01.01). All you need to do is compare two files. After the [first project](https://marquesantero.github.io/opendata/rc/#/en/grade/P01), choose [Python](https://marquesantero.github.io/opendata/rc/#/en/grade/02.01) or [SQL](https://marquesantero.github.io/opendata/rc/#/en/grade/03.01).

**I already work with data.**

Try [the batch that arrived twice](https://marquesantero.github.io/opendata/rc/#/en/grade/P05). The totals match. How would you prove that no order was counted twice?

**I want to practice making decisions.**

It's [8:17 a.m.](https://marquesantero.github.io/opendata/rc/#/en/grade/08.06). Every job succeeded, but the dashboard shows 12% fewer orders. What would you check before calling the sales team?

## How the work changes as you go

- **01–03 · Data, Python and SQL.** Read the store's files, write an order validator and build your first sales report.
- **04–06 · Modeling, ingestion and processing.** Define what counts as a sale and handle late arrivals, replays and corrections.
- **07–09 · Orchestration, quality and security.** Recover an interrupted run, investigate alerts and decide who can see the report.
- **10–12 · Costs, architecture and product.** Weigh the trade-offs and hand off a [capstone project](https://marquesantero.github.io/opendata/rc/#/en/grade/P12) someone else can operate.

[See all 74 lessons, prerequisites and project review criteria →](docs/curriculum.md)

## A production incident

A bike rental company corrected the fare for a ride. The pipeline saved the discount, then crashed before committing the Kafka offset. **How would you restart it without applying the discount twice?**

[![Kafka and S3 disagree about partition P1. Choose how to resume processing.](.github/readme/recovery-en.png)](https://marquesantero.github.io/opendata/rc/#/en/grade/P07)

**On a low-spec computer**, open [Lab](https://marquesantero.github.io/opendata/rc/#/en/lab) and choose **Start simulation**. In four steps, check a repeated charge and follow a late correction. To run the code, choose **With Python** and download the [lightweight kit](docs/field/light/EN.md). It uses Python and SQLite, takes about 11 KiB and needs no servers.

**In your browser**, open [project 07](https://marquesantero.github.io/opendata/rc/#/en/grade/P07), expand **Giro · from Kafka to release** and choose **Recover after failure**. You'll compare records from an actual run.

**On your machine**, reproduce the failure with the [Porto kit](docs/field/porto/EN.md). It uses Kafka, Airflow, Spark and SeaweedFS with an S3-compatible API. Kubernetes is optional. To investigate a server outage with NATS, Dagster and PostgreSQL, try the [Giro kit](docs/field/EN.md).

## Want to contribute?

Was a step confusing? [Tell us where you got stuck](https://github.com/marquesantero/opendata/issues/new?template=report.md) and include a link to the lesson. To propose an exercise or a new topic, see the [contributing guide](CONTRIBUTING.md#english).

<details>
<summary><strong>Run the portal locally and check your changes</strong></summary>

Run this command from the repository root and open the [local portal](http://127.0.0.1:18746/navegacao.html#/en/home).

```sh
python3 -m http.server 18746 --bind 127.0.0.1 --directory docs
```

Use Python 3.10+ and Node.js 22 to run `make check`. For browser tests, run `make setup` followed by `make browser`. After setup, run `node tools/sql-web/readme-art.mjs` to refresh the images in this guide.

The [account pilot](tools/architecture/README.md) runs separately from the public portal. Use `make preview` to simulate two sessions with fictional data.

Technical notes in Portuguese · [Architecture](ARQUITETURA.md) · [Operations and costs](OPERACAO.md) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md)

</details>

[![Tests and deployment](https://github.com/marquesantero/opendata/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/marquesantero/opendata/actions/workflows/pages.yml)

[MIT code license](LICENSE) · [CC BY-NC-SA 4.0 course materials](https://creativecommons.org/licenses/by-nc-sa/4.0/) · [Terms of use](LICENSE)
