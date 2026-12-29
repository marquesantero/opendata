## Why count again?

The team wants to know how many visits brought boxes. The filter below searches all columns. To investigate zeros without mixing up positions and counts, sort by `boxes`.

:::visits

:::check

## Watch the loop run

Read `for n in boxes:` as “for each value in boxes, call the current value n”. The indented line repeats. The name `n` takes a new value on each pass.

:::trace

## A counter starts at zero

Eight boxes on one truck still count as just one visit. Start with `count = 0` before the loop. Inside the loop, use `if` to check for a load. Indent the line that adds one to `count` by eight spaces so it runs only when that check passes.

:::count

:::solve-count

## Trace it on paper

Now use the list `[0, 2, 0, 9]`. Write down count after each pass, even when it stays the same.

:::predict
