## The last batch stayed behind

The printer takes three tickets at a time. Even a small sale at closing time needs a receipt. Wait for a full batch while reading and deliver any remaining items at the end.

Sketch the trays for `[1, 2, 3, 4, 5]` with room for two items each. At what point would you send the tray with just one item?

:::predict

## Start the next tray

Append each item to the current batch. When `len(batch) == size`, yield the list. Start a fresh list on resumption. After the loop, yield the last batch only if it has items.

The supplied size is always positive. With a consumer that releases each batch, the producer keeps at most one batch at a time. The check retains them all for inspection.

:::batches

## Why did the first tray empty out?

Replace the new list after yield with `batch.clear()`. Try two full batches. Remember the lesson on two references to the same list?

:::review
