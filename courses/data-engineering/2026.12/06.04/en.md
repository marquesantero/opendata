## Four workers stopped. One is still busy.

One thousand orders were grouped into five store partitions. One store has 800. Compare the largest partition with the median. Reduce concentration without changing the total.

:::step-1

The busiest partition got 16 times the median load. That imbalance, known as skew, helps explain the one worker still running. In production, check bytes and task durations too. One large row can take more work than hundreds of small ones.

## Does the slowdown follow the key?

Verify the fixed 800 and 4 × 50 distribution in SQL. Each sales row represents one purchase. Return store and count, largest first, breaking ties by store.

:::step-2

The source uses four workers and the result has five groups. Increasing destinations while preserving the key still routes all 800 rows for one store together.

## How many rows have to move?

Each worker can sum sales by store before the shuffle. Compare summaries sent with original sales rows and check revenue.

:::step-3

One thousand purchases become 20 summaries. The 98% reduction is in rows. Measure bytes per representation to estimate traffic. SQL demonstrates the logical reduction without a distributed engine.

## What did the mean lose?

One store sold 800 items for $10 each. The other four sold 50 each for $30. This query weights stores equally. Fix the average per sale using the components.

:::step-4

The store mean is 26. The per-sale mean is 14. Carry sums and counts to the final grouping. Distinct counts need special handling because groups may share IDs.
