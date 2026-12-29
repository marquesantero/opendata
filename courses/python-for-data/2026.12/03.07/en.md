## A file for the next team

The next team expects one row per location with columns `hub,boxes`. They compare the file with yesterday’s report. A consistent order makes that easier.

:::predict

## Write a header and data

We used `io.StringIO` to read text. With no argument it starts empty. `csv.writer` prepares the output and `writerow` writes one row. Read the result with `getvalue()`.

A loop over a dictionary visits its keys. With `sorted(totals)`, the keys come in alphabetical order.

:::write

:::solve-write

## A repeatable check

The manifest gives you an independent check on the count. Use `assert` to test for 18 boxes on every run. If you see `AssertionError`, go back to the receipts in lesson 03.01. Use them to fix the count for S and keep the test intact.

:::test

:::tip

## The missing test

A report swapped the balances, leaving 6 at N and 12 at S. The sum is still 18.

:::swap
