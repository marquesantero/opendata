## How do you test the last slot?

Someone renewed twice and still got a third renewal. The team remembered testing the rule. Their example was the first renewal.

Choose three points for a two-renewal policy. With one used, allow another. With two or three used, refuse. You just defined three **test cases**.

:::predict

## Use a table of examples

Each row contains previous renewals, the limit and the expected answer. Running one check with different inputs is called **parameterizing** the test.

Loop with `for i, (n, limit, expected) in enumerate(cases, 1):`. Call the supplied function and return the positions of mismatches. The panel provides a faulty version and a correct one. An empty report is a valid result.

:::matrix

## Where did the expected answer come from?

Suppose you also called the rule under test to calculate the expected answer. Would you notice a wrong result?

:::review
