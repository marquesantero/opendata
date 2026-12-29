## The first group is at index zero

Use an **index** to locate a group. If `line = [4, 2, 1]`, then `line[0]` is 4 and `line[2]` is 1. Index 3 is outside the list.

What keeps the program from looking up index 3? Before each pass, `while i < len(line):` checks the index against the length of the line. Start at zero and move forward one place at a time. The loop only runs while there’s a group to check.

:::index

## The same position again

Run the faulty version. The panel limits the step count. You can also select **Stop**. Compare two visits to the addition. Which name needs to change so the condition can become false?

:::walk

## A different error on the same line

Once the index advances, replace `<` with `<=` and run it. Look for **IndexError**. When i equals the list length there is no element to read. Undo the change and run again.

:::boundary
