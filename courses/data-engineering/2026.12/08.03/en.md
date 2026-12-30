## Which check catches each failure?

Change the copy only. Replace E02 with E99 and check the total. Then use E01 twice. Compare row count, sum, unique keys and differences by ID.

:::step-1

Try pairing the rows before comparing amounts. A key on just one side reveals a coverage gap. A key appearing twice where you expected it once fails the uniqueness check. In either case, which amount could you safely use for the comparison?

## Which payments shifted by $10?

Use bank and candidate. Return only mismatched IDs and the difference between copy and bank, in that order. Sort by event_id.

:::step-2

Net difference is zero. Absolute differences sum to $20. This measures discrepancy size without estimating financial loss.

## What can you hide from a sum?

Edit the copy, load a synthetic CSV or choose a planted fault. Keep the header and compare against payments.csv. Try changing only the order or date while preserving IDs and amounts.

:::step-3

This workbench runs the Python suite in your browser. Resolve structure and uniqueness first, then compare coverage and fields. A structural error can conceal differences until the next run.

## What did the inner join miss?

In changed, E99 replaced E02. Run the query. Return both differences labeled missing and unexpected in ID order.

:::step-4

An empty first result is deceptive. The inner join removes exactly the rows needed to diagnose coverage.
