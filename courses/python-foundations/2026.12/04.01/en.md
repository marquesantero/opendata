## Who is on the next sailing?

Last time you walked through the whole queue. Now the crew only needs the next two tickets. In `["A", "B", "C"]`, index 0 points to A. Index -1 counts from the end and points to C.

A **slice** picks a stretch of items. In `queue[1:3]`, start at position 1 and stop before 3. The original list stays intact.

:::predict

## A moving boundary

Run the example and find the first ticket that got left out. The crew gives you a starting point and a count. The second number in a slice is a **stop position**. How would you work it out if the crew started halfway through the queue?

A slice may run past the end. Asking for a missing item, as in `[][0]`, raises `IndexError`.

:::window

## One ticket or a list?

For the last ticket in a possibly empty queue, compare `queue[-1]` with `queue[-1:]`. What does each produce?

:::review
