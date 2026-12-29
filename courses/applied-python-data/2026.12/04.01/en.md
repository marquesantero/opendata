## One query per station

The team wants the number of departures at station 007. The city file is large. Ask the database for just the count at the requested station.

What should the database send back? `WHERE` narrows the trips down to the ones you need and `SELECT` specifies the result. For a count per station, use `GROUP BY`. If the details live in two tables, `JOIN` matches rows using a key. You can practice these queries in area 03 of Data Engineering before calling them from Python.

:::predict

## Pass the station ID as a parameter

The example creates a disposable SQLite database. Run it and add WHERE station = ? to the query. Pass (target,) as the second argument to execute. Print only the count, including codes with an apostrophe.

**What does the database receive?**

In `execute("SELECT ? + ?", (2, 3))` the question marks stand in for values. The database receives the numbers separately. Try it with fetchone() before using the station code.

:::bike-sql

## Which stations disappear when you group?

Compare rows transferred with SELECT station FROM trips. Then group by station and explain why a station without trips disappears.

:::review
