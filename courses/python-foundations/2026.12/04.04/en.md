## Four ways to store tickets

A **list** keeps the order of calls. A **tuple**, such as `("A", 2)`, holds a pair in fixed positions. Read it with `code, size = pair`. You can reassign those names later, but you cannot replace a tuple item.

Sometimes the desk just needs to know whether A has checked in. Other times the crew needs the seat count for A. Compare what you can find out from `{"A", "B"}` and from `{"A": 2, "B": 3}`.

:::predict

## Two requests with one code

The first example is a **set** of unique codes. Create an empty one with `set()` and add codes with `add`. The second is a **dictionary**. Each key leads to a count, so looking up `"A"` gives you `2`.

Each row here represents **additional** seats. In `totals.get(code, 0)`, zero is used only if the key is missing. Store the sum with `totals[code] = ...`.

Turn each row into a tuple with `tuple(row)` and unpack the pair. See what happens if you only assign the latest size.

:::stock

## When is a set enough?

You only need to know whether a code appeared. What do you lose by using a set instead of the list?

:::review
