## One ID out of a hundred thousand

Support needs one ticket, 72459, out of 100,000 in `tickets`. The IDs run from 0 to 99999. Run that lookup, then use the count option to see how many rows match the wider filter.

:::lookup

A **selective** filter keeps a small share of the table. Looking up one key and reading 99% of rows can favor different strategies.

## Where did the database look?

Read the plan from the bottom up. Find SCAN and the table name. Compare the EXPLAIN estimate with an actual EXPLAIN ANALYZE run.

:::scan

The optimizer uses statistics to pick a plan. ANALYZE tickets refreshes statistics. EXPLAIN ANALYZE actually executes the statement and collects measurements. Use care with writes.

## Did an index change the plan?

Compare the same lookup before and after creating an index. The target is unchanged. In the measured plan, find Type and record the chosen scan.

:::index

An index is an extra structure for finding records. It costs space and write work. The plan may still prefer a scan. CREATE INDEX alone does not show that a query used it.

:::index-note

## Would you keep the index?

Compare plans for one lookup and for a filter matching 99,000 IDs. Both have the index. Who uses this report most often and how frequently?

:::range

One COUNT result may summarize thousands of rows. Separate rows returned from rows actually read and elapsed time. One browser measurement cannot predict production performance.

:::plan-note
