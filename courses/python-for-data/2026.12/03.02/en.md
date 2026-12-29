## What if a new location opens?

Filtering once per location works for two locations. With many locations, make a single pass that updates each location’s balance. This is called **grouping**.

:::batches

:::predict

## The first record in each group

Start with an empty dictionary, `totals = {}`. The expression `totals.get("N", 0)` looks for N. If there is no entry yet, it returns the default value 0. Assigning `totals["N"] = 8` creates or updates the entry.

:::start

## The last batch erased the first

Run the code. Only four boxes show up for N. When a new batch arrives, add its quantity to the balance already stored. Use `totals.get(hub, 0)` to look up that balance.

:::group

:::solve-group

## A second way to check

Add the boxes on all three receipts directly. Compare the result with the sum of both groups. This comparison is a **reconciliation**.

:::check
