## What does the delivery team need?

The delivery team needs an order ID and a due date. The star brought back every column. Replace it with `order_id` and `due_on`, in that order, and check that you still see the same first two orders.

:::columns

Choosing columns is called **projection**. The source table keeps all its fields. The first order is due February 2, 2026.

## Which orders came from store 007?

A filter chooses rows. Run the query, then add `AND canceled = 0` before the sort. Which order disappeared?

:::store

Relational algebra calls filtering rows **selection**. Use `WHERE` to state the conditions. With AND, both must be true.

## Why did the search find nothing?

Three orders have no delivery date. Try `= NULL`. Replace the comparison with `IS NULL` and look at the cancellation flag.

:::missing

A comparison with NULL yields unknown. WHERE keeps only true results. `IS NULL` tests for absence directly. Two adjacent single quotes mean a known, empty string.

## Who is still waiting?

Build the open-order queue at the end of February 8, 2026. Return only order ID and due date, earliest first. Break ties by order ID.

:::pending

This file is a snapshot at the cutoff. If it grew to include later deliveries, you would need event dates and the time of cancellation.
