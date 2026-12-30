# Open Data · Data engineering curriculum

The 12 areas cover 74 interactive lessons, 148 exercises and 12 projects. Run Python and SQL in the browser and reproduce the capstone in a clean folder.

[Open interactive curriculum](https://marquesantero.github.io/opendata/#/en/courses/data-engineering/2026.12) · [Português](grade-curricular.md)

Numbering suggests a sequence. After P01 you may study programming and SQL in parallel. Enter another area through its prerequisite projects. The eight extensions are optional. You can go straight from 03.05 to P03 and revisit the extensions later.

- [01 · Data and quantitative reasoning](#data) — [P01 · Deliveries at Farol](#u-p01)

- [02 · Programming and tooling](#code) — [P02 · An order validator](#u-p02)

- [03 · SQL, databases and storage](#storage) — [P03 · Farol’s sales report](#u-p03)

- [04 · Modeling and metrics](#modeling) — [P04 · Can Sales and Finance agree?](#u-p04)

- [05 · Ingestion and integration](#ingestion) — [P05 · The batch that arrived twice](#u-p05)

- [06 · Processing and distributed systems](#processing) — [P06 · A fast dashboard that accepts corrections](#u-p06)

- [07 · Orchestration and software delivery](#delivery) — [P07 · A job that can survive interruption](#u-p07)

- [08 · Quality and observability](#trust) — [P08 · Release, isolate or block?](#u-p08)

- [09 · Security, privacy and governance](#security) — [P09 · A report safe to share](#u-p09)

- [10 · Cloud, performance and FinOps](#infra) — [P10 · What is a minute worth?](#u-p10)

- [11 · Data architecture and system design](#arch) — [P11 · An architecture under review](#u-p11)

- [12 · Product thinking, communication and capstone](#product) — [P12 · Farol capstone](#u-p12)

## How to study and assess projects

- **01–03 · Check a result** — You get the data and the rule. Repeat the calculation on a new case and show where an error would change your answer.

- **04–06 · Choose a method** — You get the problem. Choose the data to compare, explain your assumptions and design a test that could prove you wrong.

- **07–09 · Take responsibility for a release** — A failure affects other people. Decide what can stay available, recover service and show how you verified the outcome.

- **10–12 · Defend a decision** — Time, cost and risk conflict. Negotiate a realistic commitment, compare options and deliver a system that someone else can operate.

Start with the goal. Before revealing the check, record a prediction, solve the challenge independently and save the result. If it differs, narrow the input down to the first row that explains why.

Each project combines all modules in the area. If you already know the prerequisite material, try its project and check your submission. Revisit modules that cover any gaps. Follow prerequisite links back to the relevant work.

Review four dimensions separately. Does the result match the rule? Does a failure test catch the issue? Can someone else reproduce it? Does the decision explain limits and impact? Mark each as “missing evidence”, “partial” or “demonstrated”. Revisit incomplete work before moving on.

For the capstone, provide evidence for all four dimensions and demonstrate recovery. Duplicate charges, inappropriate disclosure or invalid releases require repair and retesting. If working alone, reproduce the run in a clean directory and record it as a self-assessment.

## The Farol case

Use the synthetic data in a working folder. Keep the originals and inject faults into copies. Exercises that specify other figures or deadlines are independent scenarios. In a CSV, 2026-02-03 means February 3, 2026. The English case uses US dollars (USD). Read amount as dollars and amount_cents as cents. Both editions use the same fictional prices without applying an exchange rate.

Orders and items. Each orders.csv row is an order. Keep store_id as text. A canceled flag of 1 excludes an order from sales and delivery metrics. At the February 8, 2026 cutoff, a delivery on or before due_on is on time. Each items.csv row holds a line total keyed by order_id and line_id.

Cash. Use payments.csv as the independent statement. Receipts are positive and refunds negative. Use posted_on for cash and ordered_on for sales. A refund does not change gross order value.

Events. events.jsonl is independent of the statement even when IDs match. Each line is a JSON object. Read in file order on the same day and in one time zone. UPSERT replaces the amount and DELETE leaves a marker. Accept the first valid payload at the highest version seen per ID. Quarantine conflicting payloads at that version. Ignore exact retries and stale versions when computing balances. Batch and arrival are transport metadata.

Performance. runs.csv is an independent fictional benchmark. Each row is a run. Worker rates are hourly, prorated by the second. Fixed overhead and startup are excluded. Counts help compare workloads but cannot prove that contents match.

## Read and transform data

<a id="data"></a>

### 01 · Data and quantitative reasoning

Show how the choice of denominator changes the delivery rate.

Work in the browser. If you prefer a spreadsheet, import codes as text.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv)

<a id="u-01-01"></a>

#### 01.01 · What does one row mean?

**Prerequisites** — None · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/01.01)

Distinguish orders, items and stores before adding anything.

- **Guided practice** — Open orders.csv as text. Mark the ID and amount of the first two orders.
- **Independent problem** — Find the same IDs in items.csv. Explain what repeats and why.
- **Check** — Identify two orders and three items without counting the two lines of 1001 as separate sales.

<a id="u-01-02"></a>

#### 01.02 · Codes, prices and dates

**Prerequisites** — [01.01 · What does one row mean?](#u-01-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/01.02)

Choose how to represent codes, prices and dates.

- **Guided practice** — Separate additive fields from identifiers and dates.
- **Independent problem** — Propose a key for each file. What goes wrong if you read 007 as a number?
- **Check** — Stores 007 and 7 remain distinct. The pair order_id and line_id identifies each line.

<a id="u-01-03"></a>

#### 01.03 · When a value is missing

**Prerequisites** — [01.02 · Codes, prices and dates](#u-01-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/01.03)

Distinguish an unknown value from an event that does not apply.

- **Guided practice** — Compare orders 1003 and 1007. Both lack delivery dates.
- **Independent problem** — Classify all eight orders as canceled, delivered or open at the end of February 8, 2026.
- **Check** — The groups do not overlap. One canceled, five delivered and two open account for all eight rows.

<a id="u-01-04"></a>

#### 01.04 · Who counts?

**Prerequisites** — [01.03 · When a value is missing](#u-01-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/01.04)

Define who counts and when to stop observing.

- **Guided practice** — Compute the delivered share of noncanceled orders.
- **Independent problem** — Compare on-time rates among delivered orders and among all eligible orders. Include the due date.
- **Check** — Of the 7 eligible orders, 5 arrived. Of those 5 deliveries, 4 were on time. Explain why the on-time rate can be 4/5 or 4/7 depending on the question.

<a id="u-01-05"></a>

#### 01.05 · How long is a typical wait?

**Prerequisites** — [01.04 · Who counts?](#u-01-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/01.05)

Choose a mean, median or percentile to describe waiting time.

- **Guided practice** — Sort 1, 2, 2, 3 and 42 minutes. Compute the mean and median.
- **Independent problem** — Replace 42 with 92. For the 90th percentile round 0.9 × n up to the next rank.
- **Check** — The mean rises from 10 to 20, the median stays at 2 and P90 follows the maximum. Explain the limits of five observations.

<a id="u-01-06"></a>

#### 01.06 · Can a sample tell the whole story?

**Prerequisites** — [01.05 · How long is a typical wait?](#u-01-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/01.06)

Recognize selection bias and the limits of a comparison.

- **Guided practice** — Measure delivery using only the first four rows, excluding cancellations.
- **Independent problem** — Compare with the full file and design a sample across weeks and stores.
- **Check** — Explain why 3/3 does not represent 5/7. Avoid causal claims without evidence.

<a id="u-p01"></a>

#### P01 · Deliveries at Farol

**Prerequisites** — [01.06 · Can a sample tell the whole story?](#u-01-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P01)

Operations reports 80% on-time delivery. Management asks whether that includes open orders.

**Independent challenge**

New week, new orders. Store 007 delivered 9 of 10 orders on time. Store 7 delivered 3 of 5 on time. The manager wants to report a 75% on-time rate across all deliveries. Would you publish it?

<details><summary>Review your answer</summary>

12 of 15 deliveries were on time, or 80%. Averaging 90% and 60% yields 75% by weighting both stores equally. The manager asked about deliveries. Each delivery should have equal weight.

</details>

- **Deliverable** — Submit a metric definition with the cutoff, fields, exclusions and classification of all eight orders. Paper or a spreadsheet is enough.
- **Change of scenario** — In a copy, mark 1007 delivered on February 8. Recalculate both on-time rates and write to management.
- **Acceptance criteria** — Among deliveries, the on-time rate changes from 4/5 to 4/6. Across all eligible orders it stays at 4/7. Explain what happened to order 1007 and which group includes open orders.

<a id="code"></a>

### 02 · Programming and tooling

Write a file reader and a test that detects lost leading zeros.

In-browser Python and a Git simulation. For local practice, use Python 3.10 or later, a shell and Git.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv)

<a id="u-02-01"></a>

#### 02.01 · Your first Python program

**Prerequisites** — [P01 · Deliveries at Farol](#u-p01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/02.01)

Run a program in the browser and find out where it looks for a file.

- **Guided practice** — Check the total for two purchases and switch from orders.csv to items.csv. Look at the path the program prints.
- **Independent problem** — Try an incorrect filename. Include the missing path in the message. You can also repeat the exercise in a terminal on your computer.
- **Check** — The program reads the orders when it finds the file and tells you which path to check when it cannot find it.

<a id="u-02-02"></a>

#### 02.02 · What changed in the code? (extension)

**Prerequisites** — [02.01 · Your first Python program](#u-02-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/02.02)

Explain a change and recover an earlier version.

- **Guided practice** — Initialize a local repository, ignore the environment and commit the script.
- **Independent problem** — Change the error message on a branch. Compare, merge and revert in a new commit.
- **Check** — Both versions are reproducible. No personal data, secrets or generated files are tracked.

<a id="u-02-03"></a>

#### 02.03 · How do you teach Python a rule?

**Prerequisites** — [02.01 · Your first Python program](#u-02-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/02.03)

Optional reading · [02.02 · What changed in the code?](#u-02-02)

Turn a business rule into testable steps.

- **Guided practice** — Write a function that takes a cancellation flag and ISO dates. Handle cancellations first.
- **Independent problem** — Separate on-time, late and open orders. Test delivery on the due date.
- **Check** — Each input gets exactly one label. The function uses neither file access nor the system clock.

<a id="u-02-04"></a>

#### 02.04 · How do you find an order?

**Prerequisites** — [02.03 · How do you teach Python a rule?](#u-02-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/02.04)

Choose lists, sets or dictionaries for a specific question.

- **Guided practice** — For each item, find the matching order in the order list. How many IDs did you have to compare before you found a match?
- **Independent problem** — Build an ID index and compare lookups on a larger sample. Detect duplicate keys before overwriting them.
- **Check** — Distinguish repeated scans from index construction and explain the memory trade-off.

<a id="u-02-05"></a>

#### 02.05 · When a CSV contains errors

**Prerequisites** — [02.04 · How do you find an order?](#u-02-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/02.05)

Stream CSV rows and write JSON without losing precision.

- **Guided practice** — Read the header, keep codes as strings and convert dollars to integer cents using decimal arithmetic.
- **Independent problem** — Add an impossible date and an invalid amount on different rows. Record line numbers and reasons without copying entire rows.
- **Check** — Two rows reach the error output. The others are processed and the source stays intact.

<a id="u-02-06"></a>

#### 02.06 · Does the code still work?

**Prerequisites** — [02.05 · When a CSV contains errors](#u-02-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/02.06)

Separate unit tests from a whole-program check.

- **Guided practice** — Test the classifier with P01 examples. Run the reader in a temporary folder.
- **Independent problem** — Introduce a regression that converts the store code to an integer. Make a test fail and repair the code.
- **Check** — One command runs the suite. The failing case identifies 007 and the fix preserves both codes.

<a id="u-p02"></a>

#### P02 · An order validator

**Prerequisites** — [02.06 · Does the code still work?](#u-02-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P02)

A branch sends faulty files. The team needs a safe way to separate usable rows.

**Independent challenge**

The branch corrected one price and resent the entire file. Can I rerun the validator?

<details><summary>Review your answer</summary>

Compare both outputs. Identify the changed row and show every other row still appears exactly once.

</details>

- **Deliverable** — Deliver a command-line tool, reproducible examples, tests and separate accepted and rejected outputs.
- **Change of scenario** — Append a copy of order 1001 and a new ID with an invalid price. Keep the first valid occurrence. Run twice.
- **Acceptance criteria** — Ten input rows yield eight accepted and two traceable rejections on each run. Rerunning does not append duplicate results.

<a id="storage"></a>

### 03 · SQL, databases and storage

Explain join cardinality and compare two read strategies.

DuckDB in your browser with two sessions, query plans and CSV, JSON and Parquet readers. Public labs query the IBGE and World Bank APIs.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv) · [payments.csv](caso/payments.csv)

<a id="u-03-01"></a>

#### 03.01 · Your first SQL query

**Prerequisites** — [P01 · Deliveries at Farol](#u-p01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.01)

Read the first sales and find out why the database rejects some items.

- **Guided practice** — Use SELECT, ORDER BY and LIMIT to see the first orders. If you’re new to SQL, practice WHERE on three sales before moving on.
- **Independent problem** — Compare store codes 007 and 7. Try reusing an item position and linking an item to an order that does not exist.
- **Check** — The two stores stay distinct. You can explain why a duplicate position and a missing order cause different errors.

<a id="u-03-02"></a>

#### 03.02 · Who is still waiting?

**Prerequisites** — [03.01 · Your first SQL query](#u-03-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.02)

Decide which rows to keep and which columns to show. Match those decisions to WHERE and SELECT.

- **Guided practice** — Use IS NULL to list IDs and due dates for orders with no delivery date.
- **Independent problem** — Exclude cancellations and sort by due date and ID. Distinguish NULL from an empty string.
- **Check** — Only 1007 and 1008 remain, in that order. Explain why equality with NULL fails.

<a id="u-03-03"></a>

#### 03.03 · How do we calculate rates?

**Prerequisites** — [03.02 · Who is still waiting?](#u-03-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.03)

Use GROUP BY, HAVING and conditional aggregation without truncating rates.

- **Guided practice** — Reproduce the three P01 rates using decimal division.
- **Independent problem** — Group by store and simulate a group with no eligible orders. Define the zero-denominator result.
- **Check** — Store counts reconcile to the overall counts. Missing evidence is distinct from a zero rate.

<a id="u-03-04"></a>

#### 03.04 · Why did the join repeat a sale?

**Prerequisites** — [03.03 · How do we calculate rates?](#u-03-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.04)

Predict row multiplication in one-to-many joins.

- **Guided practice** — Join the first two orders to items. Sum the order amount before and after.
- **Independent problem** — Aggregate items by order before joining. Use a left join to detect an order missing its items in a copy.
- **Check** — Explain $320 versus $200 and detect the missing lines without merging equal-value orders.

<a id="u-03-05"></a>

#### 03.05 · Running balances

**Prerequisites** — [03.04 · Why did the join repeat a sale?](#u-03-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.05)

Separate calculation steps and compare rows without losing detail.

- **Guided practice** — Organize payments in a common table expression (CTE). Compute a running balance with SUM OVER and a ROWS frame.
- **Independent problem** — Show changes with LAG. Order by date and ID and explain same-day ties.
- **Check** — The closing balance is $630. Shuffling the source rows does not change the sequence.

<a id="u-03-06"></a>

#### 03.06 · Two people, one database (extension)

**Prerequisites** — [03.05 · Running balances](#u-03-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.06)

Protect two changes that must happen together.

- **Guided practice** — In test tables, update a balance and its ledger entry in one transaction. Force a rollback.
- **Independent problem** — Use two sessions to observe reads before and after commit. Record the isolation level.
- **Check** — After the failure, the balance still agrees with the ledger. Explain how to tell a query that had to wait from one that returned the previous balance.

<a id="u-03-07"></a>

#### 03.07 · When does an index help? (extension)

**Prerequisites** — [03.06 · Two people, one database](#u-03-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.07)

Relate selectivity, statistics and access cost.

- **Guided practice** — Generate a larger table with unique IDs. Inspect a point lookup plan before and after adding an index.
- **Independent problem** — Compare with a filter that reads most rows. Record estimated and actual counts where available.
- **Check** — Both plans preserve results. Justify the index from the plan even if the engine chooses a scan.

<a id="u-03-08"></a>

#### 03.08 · One order or a whole month? (extension)

**Prerequisites** — [03.07 · When does an index help?](#u-03-07) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/03.08)

Distinguish relational storage, NoSQL key lookups and files in object storage.

- **Guided practice** — Model order lookup as a JSON document and a monthly scan as a columnar query.
- **Independent problem** — Use a compatible engine to compare CSV and Parquet with identical projections. Design monthly object prefixes.
- **Check** — Totals agree. Distinguish bytes scanned, storage size and the limitations of key-based lookups.

<a id="u-p03"></a>

#### P03 · Farol’s sales report

**Prerequisites** — [03.05 · Running balances](#u-03-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P03)

Optional reading · [03.08 · One order or a whole month?](#u-03-08)

The retailer needs sales by store and an explanation of the difference from cash received.

**Independent challenge**

The register closed, but one store’s dashboard is $40 short. What would you ask before editing the query?

<details><summary>Review your answer</summary>

Confirm store, period and cancellation rules. Simulate the missing item for 1006 and locate the discrepancy by order. The amount alone cannot prove the cause.

</details>

- **Deliverable** — Deliver a schema, load script, store report and per-order diagnostics. Compare two read strategies.
- **Change of scenario** — Remove an item in a copy. In a separate test insert two fictitious orders at the same price.
- **Acceptance criteria** — The original seven sales total $650. The check catches the missing item and both equal-price sales count.

## Build data products

<a id="modeling"></a>

### 04 · Modeling and metrics

Reconcile sales with cash flow using order and payment dates correctly.

In-browser SQL with an interactive diagram, cutoff simulations and project P03 data.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv) · [payments.csv](caso/payments.csv)

<a id="u-04-01"></a>

#### 04.01 · How do we define a metric?

**Prerequisites** — [P03 · Farol’s sales report](#u-p03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/04.01)

Turn “how much did we sell?” into two measurable questions.

- **Guided practice** — Define sales by order date and cash flow by posting date.
- **Independent problem** — Explain order 1002, paid next month, and the refund on 1001.
- **Check** — Each definition names its grain, filter, sign convention, calendar, cutoff and approver.

<a id="u-04-02"></a>

#### 04.02 · Facts and dimensions

**Prerequisites** — [04.01 · How do we define a metric?](#u-04-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/04.02)

Design tables with unambiguous measures.

- **Guided practice** — Draw order and payment facts sharing store and calendar dimensions.
- **Independent problem** — Add items without repeating order totals by product. Define an unknown-key policy.
- **Check** — Each fact key is unique. Two items and a refund do not inflate order revenue.

<a id="u-04-03"></a>

#### 04.03 · Calendar and cutoff

**Prerequisites** — [04.02 · Facts and dimensions](#u-04-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/04.03)

Separate business dates from the time data became available.

- **Guided practice** — Build a daily calendar including quiet days. Assign each posting to a month.
- **Independent problem** — Have E09 arrive on the 9th with a business date of the 6th. Compare what was known on days 8 and 9.
- **Check** — The earlier view remains reproducible. Distinguish zero activity from a missing delivery.

<a id="u-04-04"></a>

#### 04.04 · A store changes region

**Prerequisites** — [04.03 · Calendar and cutoff](#u-04-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/04.04)

Choose between overwriting an attribute and preserving history with SCD types 1 and 2.

- **Guided practice** — Store 007 changes regions on February 1. Create two versions of its record. Include the start date and exclude the end date of each version.
- **Independent problem** — Assign each order to its region at purchase. Introduce an overlap and a gap.
- **Check** — The change applies on February 1. A check flags both zero and two matches for an order.

<a id="u-04-05"></a>

#### 04.05 · Can you average averages?

**Prerequisites** — [04.04 · A store changes region](#u-04-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/04.05)

Distinguish flows, balances and rates before publishing reusable measures.

- **Guided practice** — Calculate average order value per store using sales and counts.
- **Independent problem** — Recompute the overall result from components. Explain why adding daily balances or averaging rates can mislead.
- **Check** — The overall average is 650/7. It remains correct when store volumes differ.

<a id="u-04-06"></a>

#### 04.06 · Closing and revisions

**Prerequisites** — [04.05 · Can you average averages?](#u-04-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/04.06)

Explain differences between releases while preserving the original.

- **Guided practice** — Publish one edition without E09 and another with the refund. Identify changed keys.
- **Independent problem** — Record the version, cutoff and reason for the change. Reproduce the first edition after the second.
- **Check** — February cash changes by −$20. Gross order sales stay unchanged.

<a id="u-p04"></a>

#### P04 · Can Sales and Finance agree?

**Prerequisites** — [04.06 · Closing and revisions](#u-04-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P04)

The teams report different figures for January and February. Find out whether there is an error.

**Independent challenge**

Management wants one number for February sales and cash received. What would you show?

<details><summary>Review your answer</summary>

Identify which decisions depend on each date. Reconcile amounts using source events and explain what a single measure would hide.

</details>

- **Deliverable** — Deliver a model, definitions, monthly totals and a reconciliation that traces back to source events.
- **Change of scenario** — Start with February orders, add payment for the January purchase and deduct the refund. Simulate a cutoff revision separately.
- **Acceptance criteria** — January sales and cash are $200 and $120. February shows $450 and $510. E02 and E09 explain the $60 difference.

<a id="ingestion"></a>

### 05 · Ingestion and integration

Replay a delivery and prove that no sale was counted twice.

Python and DuckDB in the browser. The World Bank API needs internet access. Farol incidents use synthetic data and a virtual clock.

[events.jsonl](caso/events.jsonl) · [orders.csv](caso/orders.csv)

<a id="u-05-01"></a>

#### 05.01 · Farol’s first batch

**Prerequisites** — [P02 · An order validator](#u-p02) + [P03 · Farol’s sales report](#u-p03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/05.01)

Distinguish a physical delivery from a business event.

- **Guided practice** — Read events.jsonl in file order. Separate batch, arrival, identity and version.
- **Independent problem** — Specify required fields by operation and how to retain the raw input unchanged.
- **Check** — DELETE may omit the amount. An UPSERT without one is rejected with a source line reference.

<a id="u-05-02"></a>

#### 05.02 · Is the file complete?

**Prerequisites** — [05.01 · Farol’s first batch](#u-05-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/05.02)

Recognize complete, empty and missing deliveries.

- **Guided practice** — Create manifests for A and B listing file name, count, size and batch ID.
- **Independent problem** — Compare a retry with a same-name file whose contents changed. Simulate a manifest confirming zero rows.
- **Check** — A has three records and B has five. A confirmed empty delivery is distinct from a missing file.

<a id="u-05-03"></a>

#### 05.03 · How do we resume an API read?

**Prerequisites** — [05.02 · Is the file complete?](#u-05-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/05.03)

Resume pagination without skipping rows.

- **Guided practice** — Mock three local pages of orders with a next-page token. Persist the cursor after a confirmed write.
- **Independent problem** — Replay page 2, simulate HTTP 429 and cap retries with increasing delays.
- **Check** — Collect eight distinct IDs, honor the requested delay and report a persistent failure clearly.

<a id="u-05-04"></a>

#### 05.04 · What changed in the database?

**Prerequisites** — [05.03 · How do we resume an API read?](#u-05-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/05.04)

Compare full snapshots, incremental reads and change data capture (CDC).

- **Guided practice** — Model two rows updated at the same time. Use timestamp and ID to page through a stable read.
- **Independent problem** — Remove one source row. Show why filtering on update time alone misses a hard delete.
- **Check** — Detect the removal with a complete snapshot or a delete event. Define the boundary between history and changes.

<a id="u-05-05"></a>

#### 05.05 · Have we seen this message?

**Prerequisites** — [05.04 · What changed in the database?](#u-05-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/05.05)

Separate read position, event identity and version order.

- **Guided practice** — Process A followed by B. Compare each message with the highest accepted version for its ID.
- **Independent problem** — Keep a deletion marker and isolate different payloads for one version. Separate retries, stale updates and conflicts.
- **Check** — E01 stays deleted. E02 is $90 and E03 is $50. Explain why the $95 message was set aside and check all three IDs after replaying the load.

<a id="u-05-06"></a>

#### 05.06 · The schema changed. Now what?

**Prerequisites** — [05.05 · Have we seen this message?](#u-05-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/05.06)

Distinguish a compatible extension from a broken contract.

- **Guided practice** — Add an optional source field and test an older reader that ignores unknown fields.
- **Independent problem** — Replace the numeric amount with an object. Isolate it, fix the transformation and replay only the rejection.
- **Check** — The raw input remains traceable. The incompatible change creates neither a silent zero nor a duplicate credit.

<a id="u-p05"></a>

#### P05 · The batch that arrived twice

**Prerequisites** — [05.06 · The schema changed. Now what?](#u-05-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P05)

An interruption triggered a resend of both batches. Operations needs a trustworthy current state.

**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.

**Independent challenge**

A supplier calls a resend a correction. The version is unchanged but the amount differs. Would you replace the live value?

<details><summary>Review your answer</summary>

Show the state before and after the conflict. Keep evidence of both values, identify who can resolve it and test a later version.

</details>

- **Deliverable** — Deliver raw input, a per-row decision log, current state and replay instructions. Use the case policy.
- **Change of scenario** — Stop after the delete and restart from the beginning. Show why the older row cannot restore E01.
- **Acceptance criteria** — Active value is 200 after A and 140 after B with the conflict quarantined. Replaying leaves two active keys and one deletion marker.

<a id="processing"></a>

### 06 · Processing and distributed systems

Diagnose a slow task and demonstrate the effect of a late event.

Run Python, SQL and Web Workers in the browser. Queues, network costs and stream time are simulated.

[events.jsonl](caso/events.jsonl) · [orders.csv](caso/orders.csv)

<a id="u-06-01"></a>

#### 06.01 · Where does time go?

**Prerequisites** — [P02 · An order validator](#u-p02) + [P03 · Farol’s sales report](#u-p03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/06.01)

Separate CPU, memory, disk and network effects.

- **Guided practice** — Generate copies of the orders with unique IDs. Time reading, transforming and writing separately.
- **Independent problem** — Compare row streaming with loading everything. Record time, memory and input size.
- **Check** — Outputs match. Distinguish waiting from processing without generalizing beyond the test.

<a id="u-06-02"></a>

#### 06.02 · Partitions and parallelism

**Prerequisites** — [06.01 · Where does time go?](#u-06-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/06.02)

Derive stage duration from task times.

- **Guided practice** — Draw four independent tasks of 2, 2, 2 and 14 seconds starting together.
- **Independent problem** — Simulate two single-slot workers in the listed order, then schedule the longest task first.
- **Check** — With no setup time, four slots finish the work in 14 seconds. With two slots, the original order takes 16 seconds and starting the longest task first takes 14. Use the timeline to explain the two-second difference.

<a id="u-06-03"></a>

#### 06.03 · Shuffle and join strategies

**Prerequisites** — [06.02 · Partitions and parallelism](#u-06-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/06.03)

Identify records that must cross the network.

- **Guided practice** — Simulate two order partitions and a small store directory. Compare repartitioning by key with a broadcast.
- **Independent problem** — Grow the directory until a copy exceeds one worker’s memory. Reconsider your plan.
- **Check** — Logical results match. Explain bytes moved, memory per worker and the limits of the estimate.

<a id="u-06-04"></a>

#### 06.04 · Skew and partial aggregation (extension)

**Prerequisites** — [06.03 · Shuffle and join strategies](#u-06-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/06.04)

Diagnose work concentrated on one key.

- **Guided practice** — Assign 800 of 1,000 rows to one store. Compare maximum and median partition sizes.
- **Independent problem** — Sum locally before regrouping. Explain why partial averages need both sum and count.
- **Check** — Totals stay exact. Show the volume before and after partial aggregation.

<a id="u-06-05"></a>

#### 06.05 · Batch, streaming and windows

**Prerequisites** — [06.03 · Shuffle and join strategies](#u-06-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/06.05)

Optional reading · [06.04 · Skew and partial aggregation](#u-06-04)

Separate event time from arrival time independently of any engine.

- **Guided practice** — Count raw messages in events.jsonl in ten-minute windows, inclusive start and exclusive end.
- **Independent problem** — Regroup by arrival time. Explain why E03 moves windows without changing identity.
- **Check** — Event time gives 5 and 3 messages in the first two windows. Arrival time gives 3, 4 and 1. Retries count here.

<a id="u-06-06"></a>

#### 06.06 · Watermarks, state and recovery

**Prerequisites** — [06.05 · Batch, streaming and windows](#u-06-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/06.06)

Choose when to close a window and how to correct late arrivals.

- **Guided practice** — In this simulation close windows ending at or before the highest event time seen minus five minutes.
- **Independent problem** — Save the offset and counts just after the delete. Resume from the next line, set aside arrivals for closed windows and reconcile with the full read.
- **Check** — At a maximum event time of 10:16 the watermark is 10:11. The first window closed with three messages. The E01 retry and E03 arrival bring the corrected count to five.

<a id="u-p06"></a>

#### P06 · A fast dashboard that accepts corrections

**Prerequisites** — [06.06 · Watermarks, state and recovery](#u-06-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P06)

Operations needs message counts without waiting indefinitely for late arrivals.

**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.

**Independent challenge**

Operations must act within five minutes. Finance cannot lose late messages. How would you serve both?

<details><summary>Review your answer</summary>

Demonstrate what appears at five minutes and after closing. Count corrections and explain the cost of waiting longer.

</details>

- **Deliverable** — Deliver a local simulation with two partitions, provisional windows, closure, batch reconciliation and task profiles.
- **Change of scenario** — Compare delays of 5 and 15 minutes. Stop and resume. Flush remaining windows at the end of the test.
- **Acceptance criteria** — Two messages need correction at five minutes and none at fifteen. After closure, all eight messages count once by source position. Report open state and waiting time for each policy.

## Run reliable systems

<a id="delivery"></a>

### 07 · Orchestration and software delivery

Resume a failed run without duplicating published results.

For coding exercises review Python functions and lists, and SQL filters. Docker and Terraform are optional.

[events.jsonl](caso/events.jsonl)

<a id="u-07-01"></a>

#### 07.01 · From file arrival to publication

**Prerequisites** — [P05 · The batch that arrived twice](#u-p05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/07.01)

Build a directed acyclic graph (DAG) of tasks.

- **Guided practice** — Separate receipt, validation, application and publication in P05. Mark inputs, outputs and side effects.
- **Independent problem** — Add a parallel audit and a barrier before publication.
- **Check** — Distinguish hard dependencies from preferences. An audit failure prevents publication.

<a id="u-07-02"></a>

#### 07.02 · Schedules and parameters

**Prerequisites** — [07.01 · From file arrival to publication](#u-07-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/07.02)

Separate logical interval, actual run time and environment.

- **Guided practice** — Set an inclusive start, exclusive end, time zone and run ID.
- **Independent problem** — Rerun the interval a day later and simulate a concurrent attempt.
- **Check** — Running tomorrow with the same parameters selects the same source interval. Show how to prevent two runs from overwriting each other’s changes to the same partition.

<a id="u-07-03"></a>

#### 07.03 · Retries and partial failure

**Prerequisites** — [07.02 · Schedules and parameters](#u-07-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/07.03)

Distinguish temporary unavailability from permanent failure.

- **Guided practice** — Simulate a failure before writing and another after writing but before acknowledgement.
- **Independent problem** — Bound retries for timeouts and route invalid schemas to an error path.
- **Check** — A retry cannot publish twice. Contract errors cannot trigger an endless loop.

<a id="u-07-04"></a>

#### 07.04 · Backfills and recovery

**Prerequisites** — [07.03 · Retries and partial failure](#u-07-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/07.04)

Rebuild history without changing unrelated deliveries.

- **Guided practice** — Preview the impact of a correction in A on dependent batch B.
- **Independent problem** — Recompute in isolation, compare versions and restore the prior edition.
- **Check** — The source stays intact. Explain why B needs reevaluation.

<a id="u-07-05"></a>

#### 07.05 · Environments, containers and infrastructure (extension)

**Prerequisites** — [07.04 · Backfills and recovery](#u-07-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/07.05)

Separate code, configuration and provisioned resources.

- **Guided practice** — Define a run with pinned dependencies, mounted folders and external parameters. Sketch a container definition.
- **Independent problem** — Model two environments in infrastructure as code. Compare plans without provisioning paid resources.
- **Check** — One artifact targets isolated destinations. No credentials appear in source, images or submitted plans.

<a id="u-07-06"></a>

#### 07.06 · CI/CD and rollback

**Prerequisites** — [07.04 · Backfills and recovery](#u-07-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/07.06)

Optional reading · [07.05 · Environments, containers and infrastructure](#u-07-05)

Decide when to promote or roll back a change.

- **Guided practice** — Build a local continuous integration and delivery workflow with unit tests, integration checks and approval.
- **Independent problem** — Make a version drop the deletion marker. Test promotion and data recovery.
- **Check** — The defective version is blocked. The rollback instructions address code and data separately.

<a id="u-p07"></a>

#### P07 · A job that can survive interruption

**Prerequisites** — [07.06 · CI/CD and rollback](#u-07-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P07)

Publication loses its final acknowledgement. The on-call engineer must decide whether to retry.

**Optional Giro lab** · [When a server goes down](field/EN.md#on-call-at-giro--when-a-server-goes-down). Compare leader loss, loss of a majority and redelivery after commit. Open the project sample or run the local cluster on Linux x86-64.

**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.

**[Three Airflow runs](field/porto/EN.md#p07--three-airflow-runs)** · Check whether the second run happened and explain why two messages changed just one charge.

**[Recover after failure](field/porto/EN.md#p07--recover-after-failure)** · Compare the S3 checkpoint with the Kafka offsets. Decide when to commit and explain why a matching total can hide two incorrect charges.

**Independent challenge**

It’s 7 a.m. The job failed, but its output file exists. Can the team rerun it?

<details><summary>Review your answer</summary>

Use the release record to decide. Show how you would handle a lost acknowledgment and what would make you stop recovery.

</details>

- **Deliverable** — Deliver a locally runnable DAG, parameters, attempt log and recovery guide with stop conditions.
- **Change of scenario** — Inject failures on either side of the write. Rebuild A and recompute B. Show what stayed intact.
- **Acceptance criteria** — Only one edition is active, P05 state is preserved and another person can identify the last confirmed step.

<a id="trust"></a>

### 08 · Quality and observability

Decide whether to release, isolate or block a discrepancy and explain its impact.

Use the CSV workbench, Python, DuckDB and the cost simulator in the browser.

[orders.csv](caso/orders.csv) · [payments.csv](caso/payments.csv) · [events.jsonl](caso/events.jsonl)

<a id="u-08-01"></a>

#### 08.01 · Output contracts and risk

**Prerequisites** — [P04 · Can Sales and Finance agree?](#u-p04) + [P05 · The batch that arrived twice](#u-p05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/08.01)

Connect each rule to a downstream decision.

- **Guided practice** — List who uses the P04 close and P05 balance. Distinguish a financial error from an operational delay.
- **Independent problem** — Define owners, severity, exceptions and routing for suspect rows.
- **Check** — Every check has a consequence. Critical financial conflicts cannot hide in an overall rate.

<a id="u-08-02"></a>

#### 08.02 · Profiling and drift

**Prerequisites** — [08.01 · Output contracts and risk](#u-08-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/08.02)

Separate volume, distribution and schema changes.

- **Guided practice** — Measure missing dates and store frequencies. Record sample size and period.
- **Independent problem** — Merge 007 into 7 in a copy and add an optional column. Compare the signals.
- **Check** — Distinguish lost identity from a compatible extension. Avoid inferring a trend from eight rows.

<a id="u-08-03"></a>

#### 08.03 · Reconciliation and coverage

**Prerequisites** — [08.02 · Profiling and drift](#u-08-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/08.03)

Test presence, uniqueness and amount against independent evidence.

- **Guided practice** — Use payments.csv as reference. In a copy add $10 to E01 and subtract $10 from E02.
- **Independent problem** — Replace one ID with an unknown key while keeping counts and totals unchanged.
- **Check** — Amount checks find both errors. Coverage checks identify both the missing and unexpected keys.

<a id="u-08-04"></a>

#### 08.04 · Thresholds and boundary tests

**Prerequisites** — [08.03 · Reconciliation and coverage](#u-08-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/08.04)

Choose an operator, denominator and policy for missing input.

- **Guided practice** — Block above 2% noncritical defects. Test 9, 10 and 11 out of 500.
- **Independent problem** — Try an unconfirmed empty batch and one critical failure. Change > to ≥ and retest.
- **Check** — Only 11 exceeds the original threshold. Equality exposes the regression. Missing input and critical errors have separate rules.

<a id="u-08-05"></a>

#### 08.05 · Data Quality Tax

**Prerequisites** — [08.04 · Thresholds and boundary tests](#u-08-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/08.05)

Measure the costs of both missed defects and excessive controls.

- **Guided practice** — Compare two monthly checks. Check A costs $100 and misses 8 errors. Check B costs $400 and misses 2. Each error that reaches a customer costs $80.
- **Independent problem** — The team now investigates 10 false alarms a month under check B at $20 each. How much would each missed error have to cost for the two checks to break even?
- **Check** — A costs $740 a month. Investigations raise the cost of B from $560 to $760. Show why the break-even cost per missed error rises from $50 to about $83.33.

<a id="u-08-06"></a>

#### 08.06 · Observability and incidents

**Prerequisites** — [08.05 · Data Quality Tax](#u-08-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/08.06)

Turn signals into a service level objective (SLO) and an operational response.

- **Guided practice** — Measure on-time releases. Compute the error budget for 200 scheduled windows at 99%.
- **Independent problem** — Simulate three delays. Produce an alert with evidence, impact, owner and resolution criteria.
- **Check** — Two delays are allowed. A 98.5% rate needs action. Preserve the breach after recovery.

<a id="u-p08"></a>

#### P08 · Release, isolate or block?

**Prerequisites** — [08.06 · Observability and incidents](#u-08-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P08)

A report balances overall but Operations disputes two payments.

**Independent challenge**

The total matches the bank. Two customers dispute their amounts. Closing is ten minutes away. What do you release?

<details><summary>Review your answer</summary>

Show the difference by payment, identify the safe release and draft an impact notice with a time for the next update.

</details>

- **Deliverable** — Deliver tests, a decision per scenario, cost estimates and an incident note. Keep reference and copy separate.
- **Change of scenario** — Test offsetting errors, a missing file, a delay and a correction. Demonstrate release of a revised edition.
- **Acceptance criteria** — Clean data passes, every planted defect is detected and a critical discrepancy blocks release despite matching totals.

<a id="security"></a>

### 09 · Security, privacy and governance

Trace a sensitive field from source to consumer and justify each grant.

Use the browser simulation, catalog and access history. Python and SQL examples are optional. Use synthetic data only.

[orders.csv](caso/orders.csv)

<a id="u-09-01"></a>

#### 09.01 · Purpose and classification

**Prerequisites** — [P01 · Deliveries at Farol](#u-p01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/09.01)

Decide which data a task actually needs.

- **Guided practice** — Use only synthetic data. Classify IDs, stores, amounts and dates by risk for the intended use.
- **Independent problem** — Add a fictional contact field and design an on-time report without exposing it.
- **Check** — Every retained field has a purpose and an owner. Removing the contact leaves the metric intact.

<a id="u-09-02"></a>

#### 09.02 · Identities and least privilege

**Prerequisites** — [09.01 · Purpose and classification](#u-09-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/09.02)

Distinguish people, service identities and permissions.

- **Guided practice** — Map read, write and approval rights for ingestion, operations and analytics.
- **Independent problem** — Simulate temporary access, expiration and the departure of an analyst.
- **Check** — Each permission supports a task. Demonstrate one allowed and one denied request.

<a id="u-09-03"></a>

#### 09.03 · Secrets and environments

**Prerequisites** — [09.02 · Identities and least privilege](#u-09-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/09.03)

Identify where credentials might appear during everyday work.

- **Guided practice** — Use fictional placeholders to trace a secret reference from environment to job.
- **Independent problem** — Plan rotation and inspect sample logs, notebook output and errors.
- **Check** — Use no real secrets. Show who can rotate the value and how to verify the change.

<a id="u-09-04"></a>

#### 09.04 · Catalog and lineage

**Prerequisites** — [09.03 · Secrets and environments](#u-09-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/09.04)

Trace a metric to its source fields.

- **Guided practice** — Draw the path from due_on and delivered_on to the P01 on-time rate.
- **Independent problem** — Rename due_on in a copy. Identify direct dependencies and indirectly affected reports.
- **Check** — Connect column, transformation, product, owner and consumer. Notify both dependency levels.

<a id="u-09-05"></a>

#### 09.05 · Privacy and retention

**Prerequisites** — [09.04 · Catalog and lineage](#u-09-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/09.05)

Distinguish display masking, minimization and deletion.

- **Guided practice** — Compare a masked screen with an export that omits the contact column.
- **Independent problem** — Apply a fictional 30-day policy to copies, caches and backups, including exceptions.
- **Check** — Define when the clock starts, who approves exceptions and how to verify deletion without exposing data again.

<a id="u-09-06"></a>

#### 09.06 · Audit and review

**Prerequisites** — [09.05 · Privacy and retention](#u-09-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/09.06)

Produce enough evidence to investigate an access decision.

- **Guided practice** — Record time, identity, resource, action and decision without retaining business payloads.
- **Independent problem** — Simulate a read after access expires. Write an investigation and remediation guide.
- **Check** — Distinguish a denied attempt from a successful read and show how to verify revocation.

<a id="u-p09"></a>

#### P09 · A report safe to share

**Prerequisites** — [09.06 · Audit and review](#u-09-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P09)

An external team needs store-level delay information without individual records.

**Optional Giro lab** · [When a server goes down](field/EN.md#on-call-at-giro--when-a-server-goes-down). Compare leader loss, loss of a majority and redelivery after commit. Open the project sample or run the local cluster on Linux x86-64.

**[Statement access in Kubernetes](field/porto/EN.md#p09--statement-access-in-kubernetes)** · Compare 200, 401 and 403 in Statement access. Distinguish OIDC authentication from RBAC authorization.

**Independent challenge**

A partner asks for the network total and one store’s total. Can they infer the other store’s result?

<details><summary>Review your answer</summary>

Test subtraction and the minimum group size. Provide a permitted result or explain why more data is required.

</details>

- **Deliverable** — Deliver an access design, catalog, aggregate report, retention policy and sample audit records. Use synthetic data.
- **Change of scenario** — Apply a fictional rule suppressing groups with fewer than five eligible orders. Check whether totals reveal hidden groups.
- **Acceptance criteria** — Each store has fewer than five eligible orders. Check whether the carrier could infer a store’s figures from the network total and earlier reports. Explain the limits of this safeguard.

## Design and defend solutions

<a id="infra"></a>

### 10 · Cloud, performance and FinOps

Compare two configurations under the same load using cost, latency and bytes read.

Simulate networking, cache and capacity in the browser. Compare deadlines and costs with runs.csv. Python and SQL are optional.

[runs.csv](caso/runs.csv)

<a id="u-10-01"></a>

#### 10.01 · The cloud data path

**Prerequisites** — [P06 · A fast dashboard that accepts corrections](#u-p06) + [P09 · A report safe to share](#u-p09) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/10.01)

Connect region, network, identity, storage and compute.

- **Guided practice** — Draw an object read by a service on a private network. Mark name resolution, routing and authorization.
- **Independent problem** — Simulate a missing route and denied access. Identify the evidence needed for each.
- **Check** — Separate connectivity and authorization. Simulated records suffice for this exercise.

<a id="u-10-02"></a>

#### 10.02 · Units of consumption

**Prerequisites** — [10.01 · The cloud data path](#u-10-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/10.02)

Compute cost per run and per unit of useful work.

- **Guided practice** — In runs.csv multiply workers, seconds and hourly rate, then divide by 3,600.
- **Independent problem** — Sum the three runs for A and B separately. Normalize per million output rows.
- **Check** — A costs $0.95 in total and B costs $1.30. Use 2,997,000 output rows for each setup.

<a id="u-10-03"></a>

#### 10.03 · Controlled benchmarks (extension)

**Prerequisites** — [10.02 · Units of consumption](#u-10-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/10.03)

Compare time, cost and correctness under the same workload.

- **Guided practice** — Calculate median, minimum and maximum run time per setup. Check input and output counts.
- **Independent problem** — Plan more runs alternating A and B. Add a content comparison.
- **Check** — Medians are 190 and 130 seconds. Three runs cannot establish a production 99th percentile.

<a id="u-10-04"></a>

#### 10.04 · File layout, cache and selective reads

**Prerequisites** — [10.02 · Units of consumption](#u-10-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/10.04)

Optional reading · [10.03 · Controlled benchmarks](#u-10-03)

Separate layout improvements from caching effects.

- **Guided practice** — Compare one filter over many small files and fewer consolidated files. Record bytes read and files opened.
- **Independent problem** — Repeat with cold and warm caches. Include the cost of reorganizing data.
- **Check** — Separate per-read savings from setup cost and calculate how many reads would recover it.

<a id="u-10-05"></a>

#### 10.05 · Elasticity and deadlines

**Prerequisites** — [10.04 · File layout, cache and selective reads](#u-10-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/10.05)

Decide when extra capacity is worth paying for.

- **Guided practice** — Count runs meeting a 150-second deadline for each setup.
- **Independent problem** — Add 25 seconds of startup per run and reconsider. Include startup in cost if billed.
- **Check** — B falls from 3/3 to 1/3 on time. A remains at 0/3. State when the clock starts.

<a id="u-10-06"></a>

#### 10.06 · FinOps and allocation

**Prerequisites** — [10.05 · Elasticity and deadlines](#u-10-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/10.06)

Attribute costs without hiding shared capacity.

- **Guided practice** — Split $300 of shared costs between products using 20% and 80% of resources.
- **Independent problem** — Add $40 of unassigned charges. Propose ownership, a budget and an alert. Require an allocation rule.
- **Check** — $60, $240 and $40 pending reconcile to the full bill. Document assumptions.

<a id="u-p10"></a>

#### P10 · What is a minute worth?

**Prerequisites** — [10.06 · FinOps and allocation](#u-10-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P10)

One consumer accepts 210 seconds and another needs 150. The team wants an evidence-based choice.

**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.

**Independent challenge**

Sales wants a contractual guarantee of 150 seconds per run. What can you commit to with the measurements available?

<details><summary>Review your answer</summary>

Compare end-to-end time including startup with the deadline. Distinguish three observations from a future guarantee. Propose a load test.

</details>

- **Deliverable** — Deliver a sheet or script with run cost, unit cost, duration and deadline compliance. Use the fictional rates in the file.
- **Change of scenario** — Recommend a setup for each consumer. Reassess with 25 seconds of startup and specify the next test.
- **Acceptance criteria** — With no startup time, A is the cheapest option for the 210-second deadline. Only B meets the 150-second deadline on all three runs. Once startup is included, neither meets the shorter deadline every time.

<a id="arch"></a>

### 11 · Data architecture and system design

Defend a design and explain when the alternative would win.

Simulate bursts and failures, compare designs and export your decisions. Python and SQL exercises are optional.

[runs.csv](caso/runs.csv) · [events.jsonl](caso/events.jsonl) · [payments.csv](caso/payments.csv)

<a id="u-11-01"></a>

#### 11.01 · Requirements that change a design

**Prerequisites** — [P07 · A job that can survive interruption](#u-p07) + [P08 · Release, isolate or block?](#u-p08) + [P10 · What is a minute worth?](#u-p10) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/11.01)

Turn “near real time” into a measurable target.

- **Guided practice** — Draw creation, ingestion and consumption times. Reserve 4 minutes for processing and publishing within a 15-minute deadline.
- **Independent problem** — Compare polling every 10 and 15 minutes. Add a three-minute retry.
- **Check** — Identify worst cases close to 14 and 19 minutes and explain why the first option can also fail on retry.

<a id="u-11-02"></a>

#### 11.02 · Capacity and bursts

**Prerequisites** — [11.01 · Requirements that change a design](#u-11-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/11.02)

Translate demand into volume, throughput and backlog.

- **Guided practice** — Estimate daily bytes for 100 events per second at 1,000 bytes each. Use decimal units.
- **Independent problem** — For ten minutes, 300 events arrive each second and the system can process 200 per second. Arrivals then drop to 100 per second. When does the queue empty?
- **Check** — Baseline is 8.64 GB per day before copies. The peak creates a 60,000-event queue that takes ten minutes to drain.

<a id="u-11-03"></a>

#### 11.03 · Warehouse, lake or lakehouse?

**Prerequisites** — [11.02 · Capacity and bursts](#u-11-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/11.03)

Compare options by workload and operating responsibilities.

- **Guided practice** — Sketch one design for SQL reporting and another that also retains varied files for replay.
- **Independent problem** — Compare table management, isolation, cost, portability, concurrent reads and recovery. Remove a requirement and choose again.
- **Check** — Name who guarantees consistency and which components become unnecessary when requirements change.

<a id="u-11-04"></a>

#### 11.04 · Domains and consumer interfaces (extension)

**Prerequisites** — [11.03 · Warehouse, lake or lakehouse?](#u-11-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/11.04)

Assign ownership and choose between tables, files, events and APIs.

- **Guided practice** — Separate Orders and Payments. Define keys, currency units, ownership and freshness.
- **Independent problem** — Propose a breaking change and a migration that protects existing consumers.
- **Check** — Justify interfaces for two different consumers and specify how to retire the old version.

<a id="u-11-05"></a>

#### 11.05 · Consistency and outages

**Prerequisites** — [11.03 · Warehouse, lake or lakehouse?](#u-11-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/11.05)

Optional reading · [11.04 · Domains and consumer interfaces](#u-11-04)

Decide which actions tolerate stale information.

- **Guided practice** — Simulate a network partition between replicas. Compare showing a stale dashboard with authorizing a payment.
- **Independent problem** — Design a degraded response, a freshness indicator and reconciliation after recovery.
- **Check** — Name operations that stop and safeguards against duplicate financial decisions. The dashboard shows its cutoff.

<a id="u-11-06"></a>

#### 11.06 · Recovery and decision records

**Prerequisites** — [11.05 · Consistency and outages](#u-11-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/11.06)

Compare recovery point and recovery time objectives (RPO and RTO) with a drill.

- **Guided practice** — Failure occurs at 10:30. The last recoverable point is 10:10 and verification ends at 11:05.
- **Independent problem** — Compare with a 15-minute RPO and 45-minute RTO. Record an alternative, risk and review date.
- **Check** — Losing up to 20 minutes of data exceeds the RPO. Restoring service in 35 minutes meets the RTO. What change could reduce data loss? How would you test it?

<a id="u-p11"></a>

#### P11 · An architecture under review

**Prerequisites** — [11.06 · Recovery and decision records](#u-11-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P11)

Farol needs a dashboard within 15 minutes and an auditable daily close. Use the burst from 11.02.

**Optional Giro lab** · [When a server goes down](field/EN.md#on-call-at-giro--when-a-server-goes-down). Compare leader loss, loss of a majority and redelivery after commit. Open the project sample or run the local cluster on Linux x86-64.

**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.

**Independent challenge**

At peak demand, a source goes down for 40 minutes. The dashboard refreshes every 15 minutes. What will the manager see?

<details><summary>Review your answer</summary>

Show two snapshots with data age and coverage. Estimate catch-up time while new sales continue to arrive.

</details>

- **Deliverable** — Submit two designs, a latency budget, capacity calculations, estimated costs and a recovery plan with owners.
- **Change of scenario** — Lose a source during the peak. Show what remains visible and how to recover without duplicates.
- **Acceptance criteria** — Defend a design with numbers, state when you would switch and identify assumptions that still need measurement.

<a id="product"></a>

### 12 · Product thinking, communication and capstone

Deliver a reproducible product with a runbook and explain one limitation to its users.

Use the browser simulation. For independent review, unzip the kit into a clean folder and use Python 3.10 or later.

[orders.csv](caso/orders.csv) · [items.csv](caso/items.csv) · [payments.csv](caso/payments.csv) · [events.jsonl](caso/events.jsonl) · [runs.csv](caso/runs.csv)

<a id="u-12-01"></a>

#### 12.01 · Who will use the product?

**Prerequisites** — [P11 · An architecture under review](#u-p11) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/12.01)

Discover which decisions the data supports and who owns errors.

- **Guided practice** — Interview mock Operations and Finance users about deadlines, error tolerance and late data.
- **Independent problem** — Resolve tension between a fast dashboard and an exact close. Define exclusions for the first version.
- **Check** — Each requirement names a user, decision, consequence and approver. Assumptions remain open questions.

<a id="u-12-02"></a>

#### 12.02 · Acceptance criteria and test plan

**Prerequisites** — [12.01 · Who will use the product?](#u-12-01) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/12.02)

Turn promises into checks someone else can reproduce.

- **Guided practice** — Write normal, boundary and failure cases for each delivery.
- **Independent problem** — Specify release authority when the dashboard is current but the statement is missing.
- **Check** — For each case, record the input, expected result, what you observed and your decision. If the bank statement is missing, closing stays on hold.

<a id="u-12-03"></a>

#### 12.03 · A thin end-to-end delivery

**Prerequisites** — [12.02 · Acceptance criteria and test plan](#u-12-02) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/12.03)

Build a small first release from ingestion through publication.

- **Guided practice** — Integrate the validator, sales model and reconciliation. Publish an edition with ID and cutoff.
- **Independent problem** — Rerun the same input. Compare keys and contents before comparing totals.
- **Check** — Eight valid records include seven noncanceled orders totaling $650. Explain $630 net cash without mixing in the CDC scenario.

<a id="u-12-04"></a>

#### 12.04 · Documentation and independent review

**Prerequisites** — [12.03 · A thin end-to-end delivery](#u-12-03) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/12.04)

Make the runbook work outside the author’s environment.

- **Guided practice** — Record prerequisites, commands, results, alerts and rollback. Put test data in a clean folder.
- **Independent problem** — Ask another person to reproduce the run or simulate it in a clean environment. State which method you used and fix one gap.
- **Check** — The guide reproduces the first release, identifies outputs and recovers from an error without verbal instructions.

<a id="u-12-05"></a>

#### 12.05 · Incident communication

**Prerequisites** — [12.04 · Documentation and independent review](#u-12-04) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/12.05)

Explain one incident to different audiences.

- **Guided practice** — Inject the offsetting errors from 08.03. Write a brief notice with impact, last safe edition and next update.
- **Independent problem** — Prepare a technical note with timeline, hypothesis, evidence, remedy and prevention. Identify uncertainty.
- **Check** — The notice names the decision on hold. The note reproduces the failure without exposing sensitive data.

<a id="u-12-06"></a>

#### 12.06 · Defense and handover

**Prerequisites** — [12.05 · Incident communication](#u-12-05) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/12.06)

Show how the product behaves as conditions change.

- **Guided practice** — Prepare a ten-minute demonstration of a healthy release, a failure and recovery. Cite evidence from earlier projects.
- **Independent problem** — Change the deadline or volume. Identify the P11 assumption that no longer holds and revise the decision.
- **Check** — Identify an operator, known limits, estimated cost and a verifiable reason for the next improvement.

<a id="u-p12"></a>

#### P12 · Farol capstone

**Prerequisites** — [12.06 · Defense and handover](#u-12-06) · [View on portal](https://marquesantero.github.io/opendata/#/en/data-engineering/2026.12/P12)

Deliver a system to track orders and close cash with evidence for every decision. Use synthetic data and a reproducible local run.

**Optional Giro lab** · [When a server goes down](field/EN.md#on-call-at-giro--when-a-server-goes-down). Compare leader loss, loss of a majority and redelivery after commit. Open the project sample or run the local cluster on Linux x86-64.

**Giro · [From Kafka to release](field/porto/EN.md)** · Follow a failure, an Airflow retry and a Spark run. Verify the file in Kubernetes and decide whether to release the S3 batch. In the third scenario, investigate a Spark retry and two concurrent writers. Use the browser or the local kit.

**Independent challenge**

It’s 5:40 p.m. Finance closes at 6. Two charges are disputed, the total matches and the supplier just resent the file. Do you authorize closing?

<details><summary>Review your answer</summary>

Record your decision at 5:40, the missing information and what finance will see at 6. Reproduce the failure and recovery. Hand over to the next operator with instructions they can test.

</details>

- **Deliverable** — Submit code, tests, contracts, metrics, architecture, access and cost decisions, an operations guide and an executive summary. Keep P05 events as an isolated test. In part 2, build the Giro reconciliation, add two tests and submit your code with reproduction evidence.
- **Change of scenario** — Demonstrate a clean run, replay, offsetting discrepancy and recovery after failure. Show what consumers see at each step.
- **Acceptance criteria** — Replay does not duplicate sales. The discrepancy blocks the affected edition, the last safe release stays accessible and recovery reconciles by key. After the demo, move closing 15 minutes earlier and remove confirmation that the resend replaces the earlier file. Reassess your decision, say who needs an update and when you will review it again. Apply the curriculum rubric.
