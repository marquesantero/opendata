## How did two orders become three rows?

Order 1001 includes a book and a pencil case. Order 1002 has just a backpack. Select an order to preview the matches, then run the query. Which item appears beside each of the two $120 amounts?

:::items

Aliases `o` and `i` identify the source of each column. JOIN matches rows where ON is true. **Cardinality** describes how many rows can match. One order can have many items.

## Where did the extra $120 come from?

Sum the column from orders. Now replace `o.amount` with `i.amount`. Why did the sum change with the same join?

:::doubled

The first order total was repeated alongside its products. A missing item would also make the sum of line amounts unreliable. We need to reconcile both sources.

## How do we compare totals once per order?

Start inside the parentheses. They produce one row per order. See what the JOIN receives, then expand from two orders to all noncanceled orders.

:::grain

The items now have the same grain as orders. An inner join returns matching pairs only. An order present on only one side could disappear from this check.

## An item vanished. Which order lost its match?

We removed the only item of one sale from this copy. The current query finds no issues. Change JOIN to LEFT JOIN to see which order reappears.

:::unmatched

LEFT JOIN preserves rows from the left side. Unmatched right-side fields are NULL. The filter finds missing groups and amount mismatches. The source file is unchanged.
