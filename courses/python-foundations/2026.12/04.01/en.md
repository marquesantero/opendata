## Who is on the next sailing?

Last time you walked through the whole queue. Now the crew only needs the next two tickets. In `["A", "B", "C"]`, index 0 points to A. Index -1 counts from the end and points to C.

A **slice** picks a stretch of items. In `queue[1:3]`, start at position 1 and stop before 3. The original list stays intact.

:::predict

## A moving boundary

The panel supplies the queue, the start and the requested count. Run the example. The second slice number is being treated as a count. It actually tells Python **where to stop**.

A slice may run past the end. Asking for a missing item, as in `[][0]`, raises `IndexError`.

:::window

## One ticket or a list?

For the last ticket in a possibly empty queue, compare `queue[-1]` with `queue[-1:]`. What does each produce?

:::review
