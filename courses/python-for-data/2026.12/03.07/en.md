## A file for the next team

The next team expects one row per location with columns `hub,boxes`. They compare the file with yesterday’s report. A consistent order makes that easier.

:::predict

## Write a header and data

We used `io.StringIO` to read text. With no argument it starts empty. `csv.writer` prepares the output and `writerow` writes one row. Read the result with `getvalue()`.

A loop over a dictionary visits its keys. With `sorted(totals)`, the keys come in alphabetical order.

:::write

:::solve-write

## A repeatable check

An `assert` statement records an expectation. If it is false, the test fails with `AssertionError`. The manifest confirms 18 boxes. Correct the balance at S using the receipts in lesson 03.01 and keep the check.

:::test

:::tip

## The missing test

A report swapped the balances, leaving 6 at N and 12 at S. The sum is still 18.

:::swap
