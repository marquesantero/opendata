## Seven orders or five deliveries?

How many orders are still on their way? Exclude the cancellation and run the query. The first column counts rows and the second counts recorded delivery dates. Use those counts to add a third column with the answer.

:::count

An **aggregate** summarizes rows. COUNT(*) includes every row that passed the filter. COUNT(column) leaves out NULL values. AS gives the result column a name.

## Which store has at least four sales?

Look at both stores first. Insert `HAVING COUNT(*) >= 4` between GROUP BY and ORDER BY. See which store disappears.

:::group

GROUP BY collects orders by store. $420 plus $230 gives $650. HAVING hides the smaller group in this report. The underlying sales stay the same.

## How can 80% and 57.1% both be right?

Read CASE as a question for each order. Add 1 if it arrived by the deadline, otherwise 0. Run the counts and choose “Calculate rates” to compare the three denominators.

:::ratio

WITH names the counts totals for use in the following query. Multiplying by 100.0 makes the intent to compute a decimal percentage explicit. ROUND runs at the end.

## When should a dashboard show a dash?

VALUES creates two test stores. A has one open order. B has only one cancellation. Run the query and compare a zero rate with a rate that cannot be computed.

:::empty

`NULLIF(x, 0)` returns NULL when x is zero. B stays in view with no rate. Try changing B’s last two values to (0, 1) and compare.
