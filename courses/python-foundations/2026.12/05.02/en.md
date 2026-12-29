## One name in two places

The terminal fee is 2 per person. For a group of three we need a total of 6 while the fee stays 2. **Scope** determines where Python looks up a name.

How can a fee be missing when it’s right there above the function? In this example an assignment to `fee` inside the function makes it a local name throughout the function. Reading that local name before it gets a value raises `UnboundLocalError`.

:::predict

## Follow the call stack

When you call `quote`, Python remembers where to resume. While `quote` waits for `calculate`, both calls are on the **stack**. Run, choose **View exception** and switch scopes.

Pass the fee as a second argument to `calculate`. Receive it in a local parameter. The return arrow shows what goes back to the caller.

:::scope

## Where does the result go?

After the fix, stop in `calculate`. Which scope contains `n`? Where does the return value go?

:::review
