## Two messages, one load

A connection dropped just after delivery A. The team sent the receipt again. Each batch code is unique across the network. Filter by A and compare the two rows.

:::retry

:::check

## A collection without repeats

A **set** holds unique values. Create an empty set with `set()`. Use `seen.add(code)` to store a code and `code in seen` to check whether it’s there. Set elements have no guaranteed order.

:::unique

## Validate before recording

Batch C arrived without a quantity. The supplier corrected it and sent C again. Recording the code before validation would discard the correction. Our rule accepts **the first valid row** for each batch.

:::sequence

## Prevent double counting

When a code is already in the set, skip to the next record with `continue`. All quantities in this example are already valid.

:::once

:::solve-once

:::tip
