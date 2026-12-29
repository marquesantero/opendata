# Giro · closing the bike rental ledger

December 27, 2026 edition. Start in a new folder with Python 3.10+. The challenge uses the standard library. Spark is optional.

**Start with one ride.** Find A7 in `trips.csv`. Read its versions in file order. Which version determines the charge? Then open `bank.csv` and check the same ride against the statement.

## Before you start

To try the logic without installing anything, open **Lab → In the browser** in Open Data. For a runnable Python example, choose **With Python → Download lightweight kit**. That separate ZIP includes two in-memory exercises. The P12 programming assignment remains in this kit.

The three-server cluster is optional. It requires x86-64 Linux with namespaces and works without KVM. The Giro tools directory took about 140 MiB in our local test. Python, PostgreSQL and installer caches can use additional space.

## Individual handoff · P12

Giro rents bikes. Offline stations send corrections out of order. Finance will close the day only when each active ride agrees with the bank.

1. Read trips.csv and bank.csv. Amounts are integer cents. One trip can have several versions. CLOSED records a charge and VOID removes the ride. A higher version may reopen it.
2. Implement reconcile in submission.py. Inputs are lists of tuples (trip, version, state, cents) and (trip, cents). Keys and states are strings. Positive versions and nonnegative amounts are integers. Keep the highest version per trip. Ignore identical retries. Raise ValueError for conflicting content under the same key and version, even in older history, for an unknown state or a duplicate bank key.
3. Return a tuple (decision, active total in cents, sorted list of mismatched keys). Include keys missing from either side. Return "publish" for a full match and "hold" otherwise. Leave inputs intact.
4. Run `python acceptance.py`. Save the initial failure and the corrected output. Write two additional tests, one with new keys and one with switched charges that preserve the total. Change the amounts again before handing in your work.
5. At 5:40 PM a supplier sends a replacement file without saying whether it is complete. You have ten minutes. In DECISION.md, record what remains visible, the confirmation you need, who gets notified and when you will reassess. Sketch the flow to the dashboard. Identify the key, contract, lateness metric, replay cost, minimum permission and recovery procedure.
6. Submit code, synthetic inputs, tests, commands, output and the decision. Ask another person to reproduce it in an empty folder. If working alone, mark independent reproduction as pending. Ten passing tests cover the basic contract. Authorship and defense require review.

## Optional practice · areas 05 through 11

Start each experiment in a fresh copy. The sample job illustrates persistence. You still need to build the P12 reconciliation.

- **05 and 07.** Run `python warehouse.py --fail`. Expect exit code 1 and ROLLED BACK 0. Run `python warehouse.py` twice. Five versions enter on the first run and none on the second. The total stays at 2400. The composite key records processed versions. Interrupting after a write tests transaction atomicity.
- **06.** With local Spark installed, run `spark-submit --master 'local[2]' spark_lab.py`. Find the redistribution and window in the plan. Compare ACTIVE CENTS 2400 with SQLite. Run again. Overwrite protection should reject the existing directory. Move it aside before retrying.
- **08.** Append B8,1,CLOSED,1250 to the CSV. The job must reject the conflict. Remove the line, rerun and verify the balance and counts. Keep error messages and timestamps.
- **09.** Find the parameterized query. Replace a key with O'Neil and run in another folder. Verify the name is treated as data. Produce a view containing only the total. A view does not isolate someone with access to the entire database file.
- **10.** Compare the size of trips.sqlite and the files under active_trips. Separate session startup from processing. Measure three times. This sample cannot predict production prices.
- **11.** Stop the job. Rebuild the database from original inputs in another folder. Time recovery and compare keys and amounts as well as the total. Which failure could a database backup alone fail to address?

## Testing before release · dbt and DuckDB

In a fresh copy, create and activate a Python 3.11 environment. Install with `python -m pip install dbt-duckdb==1.12.0`. Run `dbt build --profiles-dir .` in the kit directory. The local profile writes giro.duckdb there. Expect two models and two tests to pass.

Read models/stg_events.sql. DISTINCT removes identical retries. It cannot resolve conflicting versions. Append B8,1,CLOSED,1250 to trips.csv and build again. The conflict test should return one key and prevent the dependent model from rebuilding. An existing view can still read the edited CSV. For an atomic release, validate an isolated copy before switching readers.

Restore the CSV, rebuild and read target/run_results.json. Record duration, status and each step’s identifier. Now shift 100 cents from one ride to another. Can the total test detect it? Write a per-key test without changing the bank file. Include the SQL and result in your handoff.

## The write succeeded. Did the station get the acknowledgment?

A station sends six messages. Audit needs every delivery. Finance only wants the latest version of each trip. Should both counts grow when the station resends a batch?

Open a terminal in a fresh copy of the extracted kit. Use Python 3.11 or later. The lab uses the standard library and creates `dispatch.sqlite` in the same directory. Run one command at a time.

1. Run `python dispatch.py load`. The log receives six messages in CSV order. An **offset** is a position in the log. The version in the CSV tells you which update takes precedence for a trip. Notice that the first message for A7 is version 2.
2. Run `python dispatch.py crash`. Expect a nonzero exit. The process stops after storing A7 but before acknowledging delivery. Run `python dispatch.py status`. Audit reached offset 6. Finance has acknowledged nothing, even though the database contains one version. No total has been published.
3. Predict how many messages Finance will receive on restart. Run `python dispatch.py run`, then `python dispatch.py status`. Finance receives six messages and Audit receives zero. Five distinct versions remain because B8 arrived twice. C9 was voided. A7 and B8 add up to 2,400 cents. Publication waits for both consumers and checks each key against the statement.
4. Repeat `run` without loading anything. Next repeat `load` and `run`. The log now contains twelve messages. Why did the total stay the same? Use both offsets and the version count as evidence.
5. Run `python dispatch.py read`. The read connection can see the published total. Both attempts to read internal tables should fail. Find the rule in `reader()` that permits access through the view and denies direct access to the same column.
6. In a working copy, append `B8,1,CLOSED,1250` to the CSV. Repeat `load` and `run`. The same version now has two amounts. Use `status` to verify that the last release is still available and the offsets differ. Does fixing the CSV remove a message already in the log? Describe how you would handle the conflict while preserving history.

**Hand in** the status after the crash, replay and conflict. Include task order, what you would tell Finance and one case where a correct total could hide an incorrect charge.

SQLite serves as the durable log in this single-process simulation. The graph in `run()` determines task order. Authorization applies only to the connection opened by `reader()`. Anyone who controls the file can open a separate connection. A distributed broker, production scheduler and infrastructure identity management require additional controls.

## On call at Giro · when a server goes down

**Optional lab for areas 07, 09, 11 and 12.** Allow 45 to 75 minutes. Start with the exercise in `dispatch.py`. Read the CSV in order and identify the key for a trip and the key for a version. You will need to distinguish a database transaction from a message acknowledgment.

The station sent three events. The server that acknowledged the third went down. Can Finance receive the fourth? What if the database already stored a charge when the consumer crashed before acknowledging it?

### Start in the browser

In the project, open **On call at Giro** and select **View sample run**. The report comes from a local run. Compare the scenarios and answer the questions. The browser reads the evidence. Services run on the computer where you launch the kit.

### Prepare your computer

Use Linux x86-64, a regular user, Python 3.11 or later, [uv](https://docs.astral.sh/uv/getting-started/installation/), the `unshare` and `ip` commands, and PostgreSQL 16, 17 or 18 server binaries under `/usr/lib/postgresql/<version>/bin`. Your kernel must support unprivileged user and network namespaces. We tested on Ubuntu with PostgreSQL 18. No Docker, cloud account or running database is required.

Extract the ZIP into a new folder. Open a terminal in the folder containing `trips.csv`. Keep the original inputs to compare with the reference results.

```bash
python3 cluster/lab.py setup
python3 cluster/lab.py normal
```

Setup uses the internet to download NATS Server 2.15.4 and Python packages verified by hash. The uv tool may also download Python 3.14 for the isolated environment. The tools and reports live in `.venv/giro`. Each run creates a loopback-only network, three JetStream servers with separate storage directories and a temporary PostgreSQL server on a private socket. Dagster launches two consumer processes in sequence. Each receives credentials for its own role. Processes and temporary data are removed at the end.

If you see `Operation not permitted`, check the isolation requirements. Avoid sudo and keep your computer’s protections enabled. Use the browser sample if your environment lacks support. If PostgreSQL is missing, check the binary directory above. Never supply an existing database connection.

### Follow a message

1. The station publishes to the subject `giro.trips`. [JetStream](https://docs.nats.io/learn/topologies/jetstream-in-a-cluster) keeps three replicas of the `TRIPS` stream. The producer ACK confirms that the stream accepted the event.
2. Two [durable consumers](https://docs.nats.io/nats-concepts/jetstream/consumers) keep independent positions. Audit records each position. Finance records each trip and version pair. The consumer sends an ACK only after the PostgreSQL commit.
3. [Dagster](https://dagster.io/docs/api/dagster/ops) waits for both tasks. Reconciliation compares active trips with the statement by key. If a conflict appears, the final step preserves the previous release of 1,800 cents.
4. The analyst queries a view. Read `cluster/access.sql` to find out why the analyst can see the total without querying the source tables.

### Five experiments

Run each scenario separately or use `python3 cluster/lab.py all`. Each scenario begins with a fresh database. Leader names vary because the cluster elects them during the run.

- **normal** · Six positions, five versions and two billable trips. Explain why positions 2 and 5 have the same financial effect. The analyst should see 2,400 cents.
- **failure** · Run `python3 cluster/lab.py failure`. The leader fails after the third ACK. Two nodes elect a new leader and receive the remaining events. The third node rejoins and catches up. Then the Finance consumer exits abruptly after the first commit. Dagster retries only that task. Look for `delivery = 2` at the first Finance position and compare it with Audit. Why didn’t the amount double?
- **quorum** · Run `python3 cluster/lab.py quorum`. Two nodes go down. The survivor accepts a connection but cannot acknowledge event 4. A majority requires two of three. With two servers available again, the producer retries with the same `Nats-Msg-Id`. Broker deduplication has a time limit. Explain why the database still needs a key.
- **conflict** · Run `python3 cluster/lab.py conflict`. Message seven changes B8 without increasing the version. Compare the quarantined row with the identical repeat at position 5. Why does Finance still see 1,800 cents?
- **mismatch** · Run `python3 cluster/lab.py mismatch`. The statement shows 1,300 cents for A7 and 1,100 for B8. The total matches. Publication is on hold. Which customer would overpay if validation checked only the sum?

### Permissions and evidence

The lab checks [NATS subject permissions](https://docs.nats.io/running-a-nats-service/configuration/securing_nats/authorization) and [PostgreSQL privileges](https://www.postgresql.org/docs/18/sql-grant.html). The station cannot subscribe to trip events. Audit cannot publish them. In the database, the analyst cannot read the versions or releases tables. Audit cannot read versions, Finance cannot read arrivals, and the publisher cannot delete versions. The line `blocked PG/NATS 5 2` means all seven restrictions worked.

Choose **Open my JSON report** in the portal and select `.venv/giro/evidence-all.json` or the file for your scenario. On Linux, Ctrl+H usually reveals hidden folders. The browser reads the positions, attempts, decisions and counts locally. Each successful run replaces the report for that scenario. If the command fails, a previous report does not represent the current attempt.

**Hand in** a comparison of losing the leader and losing the majority. State what the producer knows, what the database has already stored and when the published figure can change. Explain why retrying a task cannot settle a dispute over amounts. Identify a permission you would keep separate in production.

**Scope.** The processes and access controls are real. All nodes share one machine and physical storage. PostgreSQL runs as a single instance. Dagster runs an on-demand local job. This exercise cannot establish resilience to losing an entire machine, enterprise identity management, database high availability or production performance.
