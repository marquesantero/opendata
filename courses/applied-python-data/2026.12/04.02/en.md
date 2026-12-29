## One trip with two charges

A trip may incur an unlock fee and a time charge. Finance needs trip counts and cents by station. There are two trips at A in the first case. How many rows will a JOIN produce?

Group charges by trip before joining. A transaction bundles both writes. In SQLite, commit confirms pending changes and rollback undoes them. Both tables exist before loading.

:::predict

## Count each trip once

If stop is true, roll back before inserting charges. Otherwise commit both writes. Print fetchall() with station, trips and cents in station order. Repair the starter query.

**Work backwards**

Before joining, run `SELECT id, COUNT(*) FROM fees GROUP BY id`. Find the trip with two rows. Replace COUNT(*) with SUM(c) and use the query on the right side of the JOIN.

:::bike-join

## What remained after the rollback?

Remove the inner aggregation. Which measure changes first? Also run the interruption and check what remains visible.

:::review
