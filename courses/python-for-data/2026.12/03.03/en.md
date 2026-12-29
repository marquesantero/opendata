## From spreadsheet to file

A **CSV** stores a table as text. In this file a comma separates fields. The first line, the header, supplies column names. In `A,N,8`, A is the batch, N is the location and 8 is the quantity.

:::file

:::check

## Read one row at a time

You can edit a line of the CSV right here. `io.StringIO` lets the CSV reader work with the text in the editor as though you’d opened a file. Use `import` to bring in these tools from Python’s standard library.

Triple quotes enclose a string that spans multiple lines. `csv.DictReader` reads the header and produces a dictionary per record. The loop reads those records in turn.

:::read

## A number that came in as text

The CSV reader supplies "8" as text. Try adding that string to the number 0. A `TypeError` indicates incompatible types for this operation. What did you use in lesson 01.03 to convert a count?

:::csv-total

:::solve-csv-total

## A comma inside a field

A supplier wrote `"A,1",N,8`. The quotes keep the batch code A,1 together in a single field. Try replacing the first data row in the reading exercise.

:::predict
