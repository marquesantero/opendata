## One shift inherited another’s queue

The morning desk registered A. The afternoon desk called the same function with B, omitted the queue and found A inside. Run the example and look at list numbers in both calls.

You might read `def register(code, queue=[]):` and expect a fresh queue on every call. Python creates the default list when it runs the definition. Both shifts get that same list if they leave out the queue argument.

:::predict

## A supplied list or a new one?

Use `None` as the default. Inside the function, `if queue is None:` detects absence. Even an empty list supplied by a caller is a list they expect to see updated.

The panel calls three times. The first two omit the queue. The third supplies a list. The last two values compare identities.

The panel checks identity with `is`. Read `c is queue` as “Did I get the very list I supplied back?”

:::register

## Two shifts with the same code

In the second case the first two codes match. Why must the last result still be False?

:::review
