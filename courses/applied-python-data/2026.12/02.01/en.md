## The zero that identifies the station

The map shows two stations, `007` and `7`. In the spreadsheet both appear as `7`. Before guessing which code needs its zeros back, open the original CSV as text. Can you still tell the stations apart?

The header must be exactly id,bikes. Each record has two fields. The code is nonempty text and bikes accepts ASCII digits only. Line numbers include the header. Each record here fits on one line.

:::predict

## Find the rejected row

Read the file with `csv.reader`. If the header is missing or differs from `id,bikes`, print only `FILE`. Otherwise, print two lists on one line. Put valid station codes in the first list and the line numbers of rejected rows in the second. The reader handles quoted fields for you.

**Inspect the CSV**

In a scratch copy, use `print(list(rows))` just after creating the reader. The output shows the parsed columns. Recreate the reader for the next attempt because converting to a list consumed it.

:::bike-csv

## Try an extra column

Add one row with a missing field and another with an extra field. Add the number of accepted codes to the number of rejected rows. Does that match the number of data rows, excluding the header? What can you verify if the program prints only `FILE`?

:::review
