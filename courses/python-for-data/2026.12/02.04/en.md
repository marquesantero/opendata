## The same calculation on two shifts

In the first project, you calculated how many trips a van needed. Now each shift sends a different quantity. Let’s give the rule a name so we can reuse it.

In `def trips(boxes):`, `def` introduces a function called `trips`. Each time you call it, `boxes` stands for the load you passed in. When the function reaches `return total`, it hands the trip count back to the caller.

:::call

## Returning and displaying

A driver can read a number on the screen. What can your program use to add the two shifts together? `return` ends the function and hands the result back to the caller. If the function just calls `print` and runs out of instructions, the caller gets `None`, even though you saw a number on the screen.

:::predict

## Two pickup locations

The van leaves one warehouse with 7 boxes and another with 5. Loads leave at different times and cannot share a trip. Compute each trip count before adding them.

:::separate

:::solve-separate

## A question for the team

If the van could combine both loads at the same warehouse before leaving, the business rule would change.

:::check
