## What does the 3 mean?

Of the 14 boxes, 3 are already reserved. A week from now, which will be easier to read, `14 - 3` or `received - reserved`? Let’s name the quantities.

Think about tomorrow’s delivery. If 20 boxes arrive, you can change `received = 14` to `received = 20` and leave the calculation alone. Here `received` is a **variable**, a name you can use to look up the value you assigned with `=`.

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
