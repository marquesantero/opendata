## One trip with two charges

A trip may incur an unlock fee and a time charge. Finance needs trip counts and cents by station. There are two trips at A in the first case. How many rows will a JOIN produce?

If a trip gets counted twice, trace its two fees through the join. Grouping the fees by trip gives you a single total to match to each trip.

What if the load stops after writing trips but before writing fees? A SQLite **transaction** keeps the two writes together. Use `commit` to confirm pending changes or `rollback` to undo them. Both tables already exist when the load starts.

:::predict

Trips 1 and 2 left station A. Trip 3 left B free of charge. Compare LEFT JOIN and INNER JOIN, then group the charges. Which combination keeps every trip exactly once?

:::fares

## Count each trip once

If stop is true, roll back before inserting charges. Otherwise commit both writes. Print fetchall() with station, trips and cents in station order. Repair the starter query.

**Work backwards**

Before joining, run `SELECT id, COUNT(*) FROM fees GROUP BY id`. Find the trip with two rows. Replace COUNT(*) with SUM(c) and use the query on the right side of the JOIN.

:::bike-join

## What remained after the rollback?

Remove the inner aggregation. Which measure changes first? Also run the interruption and check what remains visible.

:::two-joins

:::review

:::revisit
