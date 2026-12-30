## Which entry reduced the balance?

A customer asks when the refund came through. Payments are positive in the cash ledger and refunds are negative. Use `WITH` to name the set of refunds. Which order ID, date and amount would you give the customer?

:::refund

This named result is a **CTE**. It exists within the statement starting with WITH. The sale happened in January. The refund affected February cash.

## What was the balance after each event?

Start with a zero balance. Follow the three events on February 1. Check the balance before and after the refund.

:::balance

A **window function** keeps every entry visible. OVER defines the order. ROWS sums from the first row through the current one. The final sort determines display order.

## What if the file arrives backwards?

We loaded payments in reverse order. The window uses only the date. Add `event_id` after `posted_on` inside OVER to guarantee the same sequence.

:::ties

Our exercise orders same-day events by ID. A unique ID gives stable ordering. It reflects actual chronology only when the source guarantees it.

## What changed from one row to the next?

Subtract the previous balance to measure each change. Find the only negative change. Try replacing the default 0 in LAG with NULL.

:::change

`LAG(balance, 1, 0)` looks back one row and uses zero before the first event. The CTE computes balances. The outer query compares them.
