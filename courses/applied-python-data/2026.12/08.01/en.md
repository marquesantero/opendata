## Which stations ran out of bikes in June?

The maintenance team wants a list of station IDs. The file covers two months of readings and has a notes column that fills nearly half the screen. Which columns would you ask for before opening the entire file?

Think of two decisions. To choose **rows**, you need the month and the bike count. That’s the filter. To choose the **columns** in the answer, you only need the station ID. That choice is called projection.

:::predict

Choose month 06 and a bike count of zero. Leave just the station visible. Then change zero to NULL. We added station C with a missing reading so you can check the difference.

:::june

## Trace the three rows in the first case

Each row in `rows` contains a month, station ID, bike count and note. Run the starter code. B and A appear in June. Z also has zero bikes. Why does it stay off that month’s route?

Use the month supplied in `month`. Keep only readings equal to zero, remove duplicate IDs and print the list of IDs in alphabetical order. Try the case where the station lost its signal too.

:::bike-plan

## Check the Polars query plan

Open `storage.py` in the local kit. The `query` function applies the same rule to a different file. In June, station 007 has three bikes, A has no reading and B has zero. Write down which IDs you expect before running `python storage.py`.

With `pl.read_parquet(file)`, the table is already in memory when `query` starts. With `pl.scan_parquet(file)`, Polars builds a plan and can take filters into account before loading the data. Preparing a query and deferring execution this way is called **lazy evaluation**.

Find the Parquet scan in `plan.explain(optimized=True)`. Which three of the five columns does Polars need? Compare the scan with `plan.collect()`. Did a column help select rows without appearing in the result? How would a request for the notes change the scan?

:::review
