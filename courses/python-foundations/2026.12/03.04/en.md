## Each group now carries two pieces of information

Read `[3, True]` as “three people with tickets”. The first value is the size and the second tells us whether they have tickets. A line could look like `[[3, True], [1, False]]`.

In `for size, ticket in line:`, Python assigns each value in the pair to a name on each pass. This is called **unpacking**. Each entry in our line has exactly two values.

:::unpack

## Two ways to leave

If you’re still waiting on the dock, it matters whether the crew says “Next group, please” or “Boarding is closed.” `continue` skips the rest of this pass and moves to the next group. `break` takes you straight to the code after the loop.

Here you are checking a fixed maximum group size. The limit does not decrease. You’ll track available seats again in the project.

:::gate

## Where should a while loop advance?

A `for` loop fetches the next item for you. In a `while` loop with an index, consider what happens if you reach `continue` before updating the index.

:::loop
