## A copy inside a copy

Each group is now a list containing a code and a size. In `[["A", 2], ["B", 3]]`, position 0 holds A’s list. The expression `groups[0][1]` reaches the size 2.

Family A asks for one more seat. You try the same `copy()` trick you used for the ticket queue. This time each entry is itself a list. How far into the booking does the copy reach?

:::predict

## Copy what will change

Compare the list numbers for family A in the panel. A **shallow copy** creates a new outer list, but both versions still refer to the same booking for A. Give the simulation its own copy of that first booking before adding the seat.

These inputs always contain at least one group. Each group holds a string and an integer, both immutable.

The expression `b[1] += 1` adds one to the quantity and writes the result back at that position. Here it has the same effect as `b[1] = b[1] + 1`.

:::nested

## What if every group changes?

What would you copy if every family could change? Try a loop that starts with an empty list and adds each group with `append`.

:::review
