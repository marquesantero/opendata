## A copy inside a copy

Each group is now a list containing a code and a size. In `[["A", 2], ["B", 3]]`, position 0 holds A’s list. The expression `groups[0][1]` reaches the size 2.

A **shallow copy** duplicates the outer container. Both containers still share their inner lists. The first family wants one more seat in a simulation.

:::predict

## Copy what will change

The example names both inner references so you can compare them in the panel. Before adding a seat, replace the first inner list in the simulation with a copy.

These inputs always contain at least one group. Each group holds a string and an integer, both immutable.

The expression `b[1] += 1` adds one to the quantity and writes the result back at that position. Here it has the same effect as `b[1] = b[1] + 1`.

:::nested

## What if every group changes?

What would you copy if every family could change? Try a loop that starts with an empty list and adds each group with `append`.

:::review
