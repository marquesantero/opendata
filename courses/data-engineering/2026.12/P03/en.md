## How much did each store sell?

Management wants to compare stores. Query `orders` for the store code, sales count and sales amount, in that order. Leave out canceled orders and sort by store. Check the result for store codes with leading zeros.

:::sales

Reconcile to seven sales and $650. Keep your query. Step three tests it against a missing item and two equal-price sales.

## A store dashboard is $40 short

One sale in this copy has no items. Return discrepancies only, showing order ID, sale amount and line total. Check the intact data too.

:::audit

1006 explains this exercise. A $40 discrepancy alone does not establish the cause in another system. Ask about store, period and cancellation policy.

## Can the report handle two equal-price sales?

Your report from step one is back. Run it in all three scenarios. A missing line must not lower sales. Two new $60 sales should add $120.

:::stress

One row per order simplifies the total. Compare this with aggregating lines and reconciling each order. The second approach helps locate issues. Explain when you would use each.

:::strategies-note

## Why $650 in sales and $630 in cash?

Use the original data. Return one row with eligible sales, net payments and the sum of negative postings, in that order. Explain the difference and decide whether to release the report with a missing item.

:::cash

The cash difference comes from refund E09 for $20 on order 1001. The missing item was a simulated incident in another copy. These are separate investigations. A human reviewer should evaluate your rationale.

:::handoff-note
