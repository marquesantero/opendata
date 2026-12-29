## The same calculation on two shifts

In the first project, you calculated how many trips a van needed. Now each shift sends a different quantity. Let’s give the rule a name so we can reuse it.

The word `def` starts the definition. In `def trips(boxes):`, the function is named `trips`. The name `boxes` receives a value each time you call the function. The line `return total` sends the answer back to the caller.

:::call

## Returning and displaying

A value returned with `return` can take part in another calculation. The function ends when it reaches `return`. The `print` function writes to the screen. If a function ends without an explicit return value, the result is `None`, which represents the absence of a value.

:::predict

## Two pickup locations

The van leaves one warehouse with 7 boxes and another with 5. Loads leave at different times and cannot share a trip. Compute each trip count before adding them.

:::separate

:::solve-separate

## A question for the team

If the van could combine both loads at the same warehouse before leaving, the business rule would change.

:::check
