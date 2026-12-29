# Where did the bike go?

Dispatch needs your shift report at 9 AM. One station went silent. A correction arrived the following day. Read the seven rows in history.csv and mark the zero you think might change. Keep your prediction until D12.

**Checking a correction.** Write the station code, time slot and revision next to your prediction. If the bike count changes, you can trace it back to the reading that was replaced and explain why the report changed.

## Setup

Extract the ZIP into a new directory and open a terminal there. Use 64-bit Python 3.14. We tested Linux x86-64. If wheels are unavailable for your system, continue in the browser and use collect.py and scale.py with the standard library. Installation downloads public packages. All exercises then run locally.

On Linux or macOS run one line at a time.

    python3.14 -m venv .venv
    source .venv/bin/activate

In Windows PowerShell create and activate your environment.

    py -3.14 -m venv .venv
    .\.venv\Scripts\Activate.ps1

If activation is blocked, replace python with .\.venv\Scripts\python.exe in each command. Keep the kit files together.

    python -V
    python collect.py
    python -m pip install --only-binary=:all: -r requirements.txt

The collector works before installation. The numbers in requirements.txt pin the versions. The ZIP contains the course material and example code. Libraries retain their own licenses.

On Linux with limited memory, reduce the thread count before running the examples. If the system cannot start more threads, use the browser exercises while adjusting the environment.

    export MALLOC_ARENA_MAX=2 ARROW_DEFAULT_MEMORY_POOL=system
    export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 POLARS_MAX_THREADS=1

## D01 through D04 · Check the source

1. Read stations.sql and history.csv. Keep 007 as text. The sample shift uses UTC−3. Each slot expects a reading at 8:00, 8:15, 8:30 or 8:45 AM. Draw a three-station grid with four slots. Leave missing cells blank.
2. In a copy of history.csv add a record with an empty bikes field. Reject it before loading. Write JSON Lines with file, line and reason. Verify received = accepted + rejected. Restore the file before the reference checks.
3. P03 uses trip pages to practice recovery. Change collect(saved, 2) to collect(saved, 1). Predict which assertion fails first. Restore 2 and check cursors 2, 3 and 4 with three, four and four distinct IDs. The file and cursor are replaced together. The separate pages.json file contains D12 readings.
4. In audit.sql COUNT(*) counts daily rows. Before adding readings, check that date and station form a unique key. Find PRIMARY KEY in network.py. Compare with the repeated charge in D04.

## D05 through D08 · Change tools, keep the question

    python tables.py
    python storage.py

- In occupancy, np.divide writes only where mask is true. Remove out and explain why unwritten positions cannot be trusted. Restore the vector initialized with NaN. Check the first ratio of 0.5, a valid zero and two missing values.
- In tables.py compare the offsets for the two 1:30 AM readings. The last row is three hours later. The two-row window ends at 3 and the two-hour window at 5. Move the last reading closer and predict the new result.
- P06 starts with reconcile. Hide the implementation and write your own. Report 007 with missing closing stock and A with residual +1. Compare a station with no trips against an orphan trip. Only the latter should stop the report. The example already includes B with no trips.
- In storage.py normalize rejects June’s third row. Compare a null bikes field with invalid text. Check bytes, two row groups and file counts in two temporary directories. Set a breakpoint inside run to inspect the files.
- Find SCAN, PROJECT and SELECTION in the Polars plan. Compare station B in pandas and Polars. Try month 05 in both filters and revise your prediction. Sorting by trip aligns the numbers. An absolute tolerance of 1e−9 applies to ratios, never IDs.

## D09 and D10 · Measure before deciding

    python scale.py --rows 10003
    python scale.py --rows 100003
    python scale.py --rows 10003 --budget 1

The last run should stop with MemoryError. The guard checks after each batch. It measures allocations traced by Python and cannot enforce an operating system quota. Record machine, versions, input bytes, time and peak for both sizes. Batches of 17 and 1024 rows must give equal means for the same input. Reduce the volume if necessary. Speed does not determine the grade.

Try 0%, 75% and 100% thresholds on the portal. Document one noisy alert and one silent station that would slip through. What action would you take?

## D11 and D12 · Independent handoff

Keep the data, both SQL files and verify.py in a second folder. Write your own network.py before reading the reference. Use apply to resolve revisions, gaps for missing intervals, publish for writes, read for the committed report and audit to query the rows. Check their calls in verify.py. Assume a single local writer, fixed directory, immutable initial history and append-only pages. stop limits how many pages have arrived. A reading is keyed by local date, station and slot. Stock must be a nonnegative integer. Conflicting values for an equal revision stop the load.

Run these commands in order in a folder without report. Extract a fresh copy to start over.

    python network.py 2
    python network.py 3 --interrupt
    python network.py 3
    python network.py 4
    python verify.py

1. Open report/current.json. The page with code 7 registered a rejection. Station 007 stays distinct. Each day covers three stations. On May 1 the network shows five readings and three zeros.
2. Interruption leaves pending.json and an unreferenced Parquet file. The report still has five readings. List files for investigation but read only those named in current.json.
3. The May 1 correction changes 007’s 8 AM zero to 2 and fills 8:45 AM. The network now shows six readings and two zeros that day. The May 2 file is unchanged.
4. Replay creates no new partition. Verify B’s gap from 8:15 to 8:45 AM on the first day. C was silent on both days. The 75% threshold applies per station. The status describes coverage, not availability.
5. verify.py uses new temporary directories to compare full and incremental loads. Repeat with a fifth page of your own, including a previously silent station. Update expectations before running it. Local file replacement cannot guarantee atomicity on distributed storage.

Submit your contract, code, data, tests, query, daily output with gaps, limitations and recovery instructions. Ask someone else to reproduce the run and identify slots where zero stock was actually observed. Record where they needed help. Running the example alone does not establish mastery.
