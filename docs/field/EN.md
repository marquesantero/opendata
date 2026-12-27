# Giro · closing the bike rental ledger

December 27, 2026 edition. Start in a new folder with Python 3.10+. The challenge uses the standard library. Spark is optional.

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
