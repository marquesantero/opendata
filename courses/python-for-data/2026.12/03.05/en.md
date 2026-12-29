## Two messages, one load

A connection dropped just after delivery A. The team sent the receipt again. Each batch code is unique across the network. Filter by A and compare the two rows.

:::retry

:::check

## A collection without repeats

A **set** holds unique values. Create an empty set with `set()`. Use `seen.add(code)` to store a code and `code in seen` to check whether it’s there. Set elements have no guaranteed order.

:::unique

## Validate before recording

The supplier sent C twice, first with a blank count and then with the correction. What happens to the correction if C is already in `seen`? You need the **first valid row** for each batch. Where in the loop should you record its code?

:::sequence

## Prevent double counting

When a code is already in the set, skip to the next record with `continue`. All quantities in this example are already valid.

:::once

:::solve-once

:::tip
