## Why was the second read empty?

You inspect the first payment before adding everything up. The total is short by exactly that first amount.

The payment list and your place in it are two separate things. The list is **iterable**, so you can start a pass over it. The **iterator** you create with `it = iter(values)` keeps track of where you are in that pass.

:::predict

## Take one and check the rest

Each `next(it)` requests one more item. At the end Python signals StopIteration. With `next(it, None)`, you choose what to get instead. Our values are all integers.

Use `list(it)` to collect what remains. Call it again and compare. The original list is still available.

:::cursor

## Go back to the start

To add everything from the beginning, would you call iter on the iterator or on the list? What if the source were an open file?

:::review
