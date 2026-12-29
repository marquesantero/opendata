## A list of group sizes

For now, everyone has tickets and we only want to count the line. A **list** holds values in order. In `[2, 5, 3]`, the first group has two people, the second has five and the last has three.

Read `for group in line:` as “for each group in the line”. Each time through, `group` gets the next size. The indented lines repeat. The first unindented line after the block runs when the loop is over.

:::visits

## Two counts in one pass

Both counters start at zero. Compare them after the first pass. Can you see why the report always shows two identical numbers?

:::count

## When nobody is waiting

The `len` function counts the elements in a list. Compare `len([])` with `len([8])`. Notice that it does not add the group sizes.

:::empty
