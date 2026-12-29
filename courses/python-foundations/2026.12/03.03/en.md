## The first group is at index zero

Use an **index** to locate a group. If `line = [4, 2, 1]`, then `line[0]` is 4 and `line[2]` is 1. Index 3 is outside the list.

Read `while i < len(line):` as “while i is a valid index”, assuming we start at zero and move forward. The condition is tested before every pass.

:::index

## The same position again

Run the faulty version. The panel limits the step count. You can also select **Stop**. Compare two visits to the addition. Which name needs to change so the condition can become false?

:::walk

## A different error on the same line

Once the index advances, replace `<` with `<=` and run it. Look for **IndexError**. When i equals the list length there is no element to read. Undo the change and run again.

:::boundary
