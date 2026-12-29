## When should the library refuse a renewal?

A reader just renewed a book for the third time despite a limit of two. The team’s test passed. It only ever asked for the first renewal. Where would you expect the answer to change?

A reader who has renewed once can renew again. What if they’ve used two renewals? What about three? Pair each input with the decision the library expects. Each pair is a **test case**.

:::predict

## Use a table of examples

Each row contains previous renewals, the limit and the expected answer. Running one check with different inputs is called **parameterizing** the test.

Loop with `for i, (n, limit, expected) in enumerate(cases, 1):`. Call the supplied function and return the positions of mismatches. The panel provides a faulty version and a correct one. An empty report is a valid result.

:::matrix

## Where did the expected answer come from?

Suppose you also called the rule under test to calculate the expected answer. Would you notice a wrong result?

:::review
