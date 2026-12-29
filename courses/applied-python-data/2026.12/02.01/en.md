## The zero that identifies the station

The map distinguishes 007 from 7. A spreadsheet turned both codes into the same number. You also have the original CSV. Read it as text before trying to restore the directory.

The header must be exactly id,bikes. Each record has two fields. The code is nonempty text and bikes accepts ASCII digits only. Line numbers include the header. Each record here fits on one line.

:::predict

## Find the rejected row

Use csv.reader. Print FILE for a missing or different header. Otherwise print two lists on one line, valid codes and invalid line numbers. The starter already handles quoted fields.

**Inspect the CSV**

In a scratch copy, use `print(list(rows))` just after creating the reader. The output shows the parsed columns. Recreate the reader for the next attempt because converting to a list consumed it.

:::bike-csv

## Try an extra column

Add a short row and a row with an extra column. Explain why the two list lengths measure intake only after the header passes.

:::review
