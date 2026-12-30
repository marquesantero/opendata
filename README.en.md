<p align="right"><a href="README.md">Português</a> · <strong>English</strong></p>

<p align="center">
<a href="https://opendata.intentus.dev/#/en/home">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/cover-en.png">
    <img width="100%" src=".github/readme/day-en.png" alt="Open Data — Logic, Python and data engineering. 5 courses, 182 lessons, 160 lab exercises and 28 projects.">
  </picture>
</a>
</p>

<p align="center">
  <a href="https://github.com/marquesantero/opendata/actions/workflows/pages.yml"><img alt="Tests and deployment on main" src="https://img.shields.io/github/actions/workflow/status/marquesantero/opendata/pages.yml?branch=main&amp;label=CI&amp;logo=github"></a>
  <a href="README.md"><img alt="Courses in Portuguese and English" src="https://img.shields.io/badge/languages-PT%20%C2%B7%20EN-236b79"></a>
  <a href="https://opendata.intentus.dev/#/en/lab"><img alt="Python and SQL lab" src="https://img.shields.io/badge/lab-Python%20%2B%20SQL-146859"></a>
  <a href="LICENSE"><img alt="Code licensed under MIT" src="https://img.shields.io/badge/code-MIT-346590"></a>
  <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en"><img alt="Course material licensed under CC BY-NC-SA 4.0" src="https://img.shields.io/badge/content-CC%20BY--NC--SA%204.0-974628"></a>
  <a href="https://github.com/marquesantero/opendata/issues"><img alt="Open GitHub issues" src="https://img.shields.io/github/issues-raw/marquesantero/opendata?label=issues"></a>
</p>

<p align="center">
  <a href="https://opendata.intentus.dev/#/en/home"><strong>Open the platform →</strong></a> &nbsp; · &nbsp;
  <a href="https://opendata.intentus.dev/#/en/courses">Courses</a> &nbsp; · &nbsp;
  <a href="https://opendata.intentus.dev/#/en/courses/paths">Short&nbsp;paths</a> &nbsp; · &nbsp;
  <a href="https://opendata.intentus.dev/#/en/lab">Lab</a> &nbsp; · &nbsp;
  <a href="https://opendata.intentus.dev/#/en/library">Library</a>
</p>

**Open Data** offers free, hands-on courses in programming and data engineering. You can run **Python and SQL in your browser**, change a value or a rule, and see how it affects the result. No sign-up required.

## Where should I start?

New to programming? Try the ferry challenge. If you already know how conditions and loops work, **First Steps** gives you a short introduction to Python. Choose **Python Fundamentals** if you want more practice writing, debugging, and testing your own programs.

<table>
  <tr>
    <td width="21%"><a href="https://opendata.intentus.dev/#/en/courses/logic/2026.12"><img src=".github/readme/logic.png" width="160" alt="Programming Logic and Computational Thinking"></a></td>
    <td><a href="https://opendata.intentus.dev/#/en/courses/logic/2026.12"><strong>Programming Logic and Computational Thinking</strong></a><br>
      Groups of two, five, and three are waiting for the last ferry. There are six seats, and each group has to travel together. <a href="https://opendata.intentus.dev/#/en/logic/2026.12/01.01">Who gets on board? →</a></td>
  </tr>
  <tr>
    <td width="21%"><a href="https://opendata.intentus.dev/#/en/courses/python-for-data/2026.12"><img src=".github/readme/python-for-data.png" width="160" alt="First Steps with Python"></a></td>
    <td><a href="https://opendata.intentus.dev/#/en/courses/python-for-data/2026.12"><strong>First Steps with Python</strong></a><br>
      Some deliveries appear twice in the Neighborhood Pantry’s records. How many boxes can each team hand out? <a href="https://opendata.intentus.dev/#/en/python-for-data/2026.12/01.01">Add up the first two deliveries →</a></td>
  </tr>
  <tr>
    <td width="21%"><a href="https://opendata.intentus.dev/#/en/courses/python-foundations/2026.12"><img src=".github/readme/python-foundations.png" width="160" alt="Python Fundamentals"></a></td>
    <td><a href="https://opendata.intentus.dev/#/en/courses/python-foundations/2026.12"><strong>Python Fundamentals</strong></a><br>
      Write and test functions that handle everything from ferry tickets to library loans. <a href="https://opendata.intentus.dev/#/en/python-foundations/2026.12/01.01">Check passengers’ tickets →</a></td>
  </tr>
  <tr>
    <td width="21%"><a href="https://opendata.intentus.dev/#/en/courses/applied-python-data/2026.12"><img src=".github/readme/applied-python-data.png" width="160" alt="Python for Data"></a></td>
    <td><a href="https://opendata.intentus.dev/#/en/courses/applied-python-data/2026.12"><strong>Python for Data</strong></a><br>
      Did the station run out of bikes or lose its connection? Use Python and SQL to compare sensor readings with trip records. <a href="https://opendata.intentus.dev/#/en/applied-python-data/2026.12/01.01">Check the first station →</a></td>
  </tr>
  <tr>
    <td width="21%"><a href="https://opendata.intentus.dev/#/en/courses/data-engineering/2026.12"><img src=".github/readme/data-engineering.png" width="160" alt="Data Engineering"></a></td>
    <td><a href="https://opendata.intentus.dev/#/en/courses/data-engineering/2026.12"><strong>Data Engineering</strong></a><br>
      Turn the Farol store’s raw sales files into a data product another team can run. <a href="https://opendata.intentus.dev/#/en/data-engineering/2026.12/01.01">Compare two orders →</a></td>
  </tr>
</table>

Guest progress isn’t saved. Bookmark your lesson and download any files you want to keep before you leave. You can also study on [GitHub Pages](https://marquesantero.github.io/opendata/#/en/home).

## No bikes or no signal?

A sensor was supposed to report how many bikes were at the station four times today. The readings were `[2, 0, None, 1]`. **How many times do we know for sure that the station was empty?**

[![Python example on Open Data. The program counts the zeros in the readings and prints 1.](.github/readme/practice-en.png)](https://opendata.intentus.dev/#/en/home)

On the [home page](https://opendata.intentus.dev/#/en/home), find **Try it in your browser**. Run the Python example, replace `None` with `0`, and run it again.

<details>
<summary><strong>Why did the count change?</strong></summary>

The first run finds **one** zero. The third reading, `None`, means the sensor didn’t report a number. The station could have been empty or full at the time.

After the edit, the program counts **two** zeros. If the dispatch team used that count to decide where to send more bikes, a truck might make an unnecessary trip.

</details>

## Already work with data?

- [**The batch that arrived twice**](https://opendata.intentus.dev/#/en/data-engineering/2026.12/P05) · A partner sent two payment batches again. How do you keep a canceled charge from reappearing on the balance?
- [**The 8:17 a.m. alert**](https://opendata.intentus.dev/#/en/data-engineering/2026.12/08.06) · Every job succeeded, yet the dashboard shows 12% fewer orders. What do you check first?
- [**An interrupted job**](https://opendata.intentus.dev/#/en/data-engineering/2026.12/P07) · The job never received confirmation that the data was published. Simulate a crash just before and just after the write. How do you decide whether to retry?

<details>
<summary><strong>Reproduce failures on your own machine</strong></summary>

- [Lightweight kit](docs/field/light/EN.md) · Check for duplicate charges using Python and SQLite. No services to install.
- [Giro](docs/field/EN.md) · Reconcile trip records with a bank statement. In the optional cluster lab, take a server offline and see how NATS, Dagster, and PostgreSQL handle the failure.
- [Porto](docs/field/porto/EN.md) · Stop and restart a pipeline built with Kafka, Airflow, Spark, and the S3-compatible API in SeaweedFS. The Kubernetes exercise is optional.

</details>

## Contributing

If an explanation left you puzzled or an exercise gave an unexpected result, [tell us what happened](https://github.com/marquesantero/opendata/issues/new?template=report.md). Include the lesson link and the step where you got stuck.

To propose a lesson or course, see the [contribution guide](CONTRIBUTING.md), [editorial guidelines](docs/guia-editorial.md), and [interactive exercise walkthrough](tools/courses/README.md). Some contributor guides are in Portuguese.

<details>
<summary><strong>Run the portal and tests locally</strong></summary>

With Python 3.10+, Node.js 22, and Make installed, run the following command from the repository root. Then open the [local preview](http://127.0.0.1:19487/#/en/home).

```sh
make course-preview
```

Restart the preview after editing lessons. Run `make check` to validate course materials. For browser tests, run `make setup` once, then `make course-check`.

After setup, run `node tools/sql-web/readme-art.mjs` to refresh the banners, catalog counts, and screenshots. The [account pilot](tools/architecture/README.md) has a separate preview with fictional users. Start it with `make preview`.

[Architecture](ARQUITETURA.md) · [Operations and costs](OPERACAO.md) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md)

</details>

---

**Licensing** · Software and code examples use the [MIT license](LICENSE). Original course materials are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en). Third-party materials retain their own terms.
