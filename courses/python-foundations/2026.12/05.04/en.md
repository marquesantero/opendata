## A rule can be an argument

The crew searches the same list twice. First they want groups of even size. Then they want groups of at least four. The traversal stays the same. The question changes.

With `even(6)` you’ve picked a group and asked a question. The test `6 % 2 == 0` gives you `True`. In `select_groups(groups, even)` you pass the question along as a function so it can be asked of every group.

:::predict

## Let the caller decide

Open the checks to see both functions. The parameter `rule` receives one of them. Use `rule(n)` at the decision point.

The annotation `groups: list[int]` documents the input and `-> list[int]` describes the return value. Python does not enforce these annotations automatically. A string at the start of the body, the **docstring**, explains the contract to the reader.

:::policy

## A rule that rejects everyone

Write down a test for a rule that always rejects. How would changing the original list affect the second query?

:::review
