## A list of group sizes

For now, everyone has tickets and we only want to count the line. A **list** holds values in order. In `[2, 5, 3]`, the first group has two people, the second has five and the last has three.

Walk through `for group in line:` with the crew. On the first pass `group` holds 2, then 5, then 3. Python repeats the indented instructions for each group. Follow the indentation back to the left to find what happens once the count is over.

:::visits

## Two counts in one pass

Both counters start at zero. Compare them after the first pass. Can you see why the report always shows two identical numbers?

:::count

## When nobody is waiting

The `len` function counts the elements in a list. Compare `len([])` with `len([8])`. Notice that it does not add the group sizes.

:::empty
