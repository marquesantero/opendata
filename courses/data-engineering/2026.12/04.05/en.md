## What is an average order worth at each store?

How much does a customer spend per purchase on average? Open the definition of `store_metrics` in the setup SQL. Use the sales total and valid purchase count to calculate each store’s average. Which purchases went into the denominator?

:::store

A semantic layer organizes definitions across reports. We start with a shared view and an order value rule. Keep unrounded components. A store with no orders has no average order value.

## Should both stores get equal weight?

The starter query gives each store equal weight. Management wants the average per order across both stores. Recalculate using both sums. Change the volume in the simulator before running.

:::average

$90.83 averages the two store averages. For one vote per purchase, divide $650 by seven. The simulator repeats the second store’s whole batch. SQL keeps the original data.

## How often were deliveries on time?

Among completed deliveries, store 007 met two of three deadlines. Store 7 met both. Compare the average of the two rates with the overall rate. Which would you publish as the percentage of deliveries on time?

:::ontime

The overall rate is 80%. The simple mean of 83.33% treats each store as one observation. Including open orders would change the denominator too.

## What goes wrong when we sum balances?

Cash started at zero. Compute the balance at the end of every active day. Compare the sum of balances with the last balance. Why is MAX also misleading?

:::balances

Cash flow adds across time. A balance already includes prior days. Here arg_max picks the value at the latest date. With multiple accounts, align cutoffs before combining balances.
