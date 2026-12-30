## What needs to meet for a join?

We assigned alternating rows to A and B before filtering canceled orders. Join the orders with a store directory. Pick a store and find eligible orders away from their key’s destination.

:::step-1

Trace one order to the worker responsible for its store. If the order is already there, it adds nothing to network traffic. Otherwise its move counts. This redistribution of rows by key is a shuffle.

## Move orders or copy the directory?

Start with a central directory of two stores. A shuffle sends each directory row to one destination. Broadcast copies the directory to both workers and keeps orders in place. Change the directory size.

:::step-2

Five orders cross the network during the shuffle. With two stores that means 320 + 64 bytes. Broadcast takes 2 × 64 bytes. These estimates omit compression, protocol overhead and retries. Added stores have no orders in this batch.

## The file fits. Does the in-memory table?

The team reserves 32 KiB per worker for the directory. Each expanded row costs 128 bytes in this model. Compare 256 and 257 stores. How much more space does a full copy need?

:::step-3

Row 257 exceeds the budget by 128 bytes. Revisit the strategy before forcing broadcast. Shuffle also needs memory per partition. We assume an even split and show space for both plans.

## Did the new plan preserve sales?

Compute order count and revenue by store with the SQL directory. Duplicate the 007 row inside VALUES. Does the sum still reconcile? Reset and verify the original amounts.

:::step-4

The physical plan decides how to execute. The contract defines correctness. DuckDB runs inside this browser without the simulated traffic. Duplicate directory keys affect both strategies.
