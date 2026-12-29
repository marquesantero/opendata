## Four ways to store tickets

A **list** keeps the order of calls. A **tuple**, such as `("A", 2)`, holds a pair in fixed positions. Read it with `code, size = pair`. You can reassign those names later, but you cannot replace a tuple item.

A **set** stores distinct values. Start with `set()` and use `add`. To associate each code with a seat count, use a **dictionary**, such as `{"A": 2}`. Keys are unique.

:::predict

## Two requests with one code

Each row here represents **additional** seats. In `totals.get(code, 0)`, zero is used only if the key is missing. Store the sum with `totals[code] = ...`.

Turn each row into a tuple with `tuple(row)` and unpack the pair. See what happens if you only assign the latest size.

:::stock

## When is a set enough?

You only need to know whether a code appeared. What do you lose by using a set instead of the list?

:::review
