## Did the filter reach the scan?

Maintenance only needs to know which stations were empty in June. The file also contains May records and a long notes column.

Projection chooses columns. Filtering chooses rows. Lazy execution defers work until you request results. A plan shows whether the library can move these choices closer to the scan.

:::predict

## In your browser

Each row holds month, code, stock and note. Print sorted unique codes with zero stock for the requested month. Exclude nulls.

**When does the work start?**

Compare `pl.read_parquet(file)` with `pl.scan_parquet(file)`. The latter prepares a query. Use `plan.explain()` to inspect steps and `plan.collect()` to request results.

:::bike-plan

## Your turn

In storage.py compare read_parquet with scan_parquet. Locate the scan, predicate and projection in explain. Which column can the reader skip?

:::review
