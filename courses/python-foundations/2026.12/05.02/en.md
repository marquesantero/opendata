## One name in two places

The terminal fee is 2 per person. For a group of three we need a total of 6 while the fee stays 2. **Scope** determines where Python looks up a name.

Assigning to `fee` inside a function makes it local unless explicitly declared otherwise. Reading that local before assigning it raises `UnboundLocalError`.

:::predict

## Follow the call stack

When you call `quote`, Python remembers where to resume. While `quote` waits for `calculate`, both calls are on the **stack**. Run, choose **View exception** and switch scopes.

Pass the fee as a second argument to `calculate`. Receive it in a local parameter. The return arrow shows what goes back to the caller.

:::scope

## Where does the result go?

After the fix, stop in `calculate`. Which scope contains `n`? Where does the return value go?

:::review
