## One query per station

The team wants the number of departures at station 007. The city file is large. Ask the database for just the count at the requested station.

In SQL, SELECT picks the output, WHERE filters rows and GROUP BY forms groups. JOIN combines tables using a key. If these terms are new, start with area 03 of Data Engineering.

:::predict

## Pass the station ID as a parameter

The example creates a disposable SQLite database. Run it and add WHERE station = ? to the query. Pass (target,) as the second argument to execute. Print only the count, including codes with an apostrophe.

**What does the database receive?**

In `execute("SELECT ? + ?", (2, 3))` the question marks stand in for values. The database receives the numbers separately. Try it with fetchone() before using the station code.

:::bike-sql

## Which stations disappear when you group?

Compare rows transferred with SELECT station FROM trips. Then group by station and explain why a station without trips disappears.

:::review
