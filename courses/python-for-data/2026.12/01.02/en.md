## What does the 3 mean?

Of the 14 boxes, 3 are already reserved. A week from now, which will be easier to read, `14 - 3` or `received - reserved`? Let’s name the quantities.

In `received = 14`, the `=` sign assigns the value on the right to the name on the left. That name is a **variable**. The next line can use the stored value.

:::free

## Line order matters

Python reads these instructions from top to bottom. To calculate `free` (available boxes), it must already know `received`. Today’s reservation is three boxes.

:::sequence

## Your first typo

Run the code once before editing. A `NameError` means Python found a name it doesn’t recognize. Compare the start of the first line with the name in parentheses.

:::name

:::solve-name

## The reservation changes

Imagine the lines `free = 11` and `free = free - 2`, in that order. The second uses the previous value and stores the result under the same name.

:::check
