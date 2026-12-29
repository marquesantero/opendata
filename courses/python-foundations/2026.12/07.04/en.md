## A comma in the surname

The desk exported columns id, name and n. The last one is group size. Code 007 is an identifier. Turning it into 7 can make a booking impossible to find.

Suppose the name field reads `"Lee, Sam"`. Where would Sam end up if you split the row at every comma? In this CSV the quotes keep the comma inside the name. A quoted field can even contain a line break.

:::predict

## Let the reader handle quotes

Python ships with csv. Use `import csv`. Open the file in text mode with `encoding="utf-8", newline=""` so the CSV reader handles line endings itself.

In `for r in csv.DictReader(file):`, each record becomes a dictionary. The first row supplies the keys. Access `r["name"]` and convert only `r["n"]` with int. All fields are present here and n always holds an integer.

:::csvrows

## How many rows would you publish?

Open the case with a newline inside a name. Count physical lines and then data records. Which count should match the booking spreadsheet?

:::review
