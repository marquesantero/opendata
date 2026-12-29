## A note for the next sale

Write `free = 8` on one line. In Python, `=` binds a name to a value. This instruction is called **assignment**.

Why does `free` appear on both sides of `free = free - 3`? On the right you’re using the count before the sale, still 8. Once Python subtracts the three seats sold, it assigns the new count to the name on the left.

:::new

## The receipt came out too soon

Run the crew’s version. Under **Line by line**, step forward to see when the balance changes. A ◆ marks new or changed values. Compare the printed output with the final value of `free`.

:::timing

## Keeping the old value

Suppose you need both balances. Start with `free = 8`. Before the sale, write `before = free`. Then run `free = free - 3`.

:::before
