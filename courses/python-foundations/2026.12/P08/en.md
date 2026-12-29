## Project · Stop at the last requested sale

At the start of a shift, an auditor checks the first two sales. The file may keep growing all day. The auditor needs the sample as soon as it is ready.

Each line holds an integer. Positive values are sales. Skip zeros and negatives. Keep order and duplicates. If the file ends early, deliver what you have.

:::predict

## Write the reader from scratch

Write `def sample(source, limit):`. The source yields **integers**, one at a time. Return a list of the first sales up to the limit. For a zero limit, do not start reading.

The panel creates a temporary file and feeds converted lines through a generator. If you ask for another record after completing the sample, the generator raises ReadAhead. Even an extra request at the end of the file counts.

Plan where to stop. Checking at the start of the next iteration may be too late. The panel prints your list and the number of records read.

:::sample

## Prove that the reader stopped

In your passing solution, try replacing `in source` with `in list(source)`. At which record does the panel stop? Undo the change and download the program.

Submit your code with notes on three examples. Include a zero limit, a short file and a sale followed by thousands of records. Explain what stays in memory and what you can discard.

Want to try a larger file? The terminal kit in the previous step includes memory.py. After creating the environment in F09, run the experiment with 1,000 and 100,000 rows and compare the read counts.

:::review
