## Each group now carries two pieces of information

Read `[3, True]` as “three people with tickets”. The first value is the size and the second tells us whether they have tickets. A line could look like `[[3, True], [1, False]]`.

In `for size, ticket in line:`, Python assigns each value in the pair to a name on each pass. This is called **unpacking**. Each entry in our line has exactly two values.

:::unpack

## Two ways to leave

The `continue` statement skips the rest of the current pass and moves to the next group. The `break` statement ends the loop. The program resumes on the first line after the loop.

Here you are checking a fixed maximum group size. The limit does not decrease. You’ll track available seats again in the project.

:::gate

## Where should a while loop advance?

A `for` loop fetches the next item for you. In a `while` loop with an index, consider what happens if you reach `continue` before updating the index.

:::loop
