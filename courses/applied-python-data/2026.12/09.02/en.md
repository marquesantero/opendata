## How much fits in memory?

In our small model a machine has 1000 bytes free. The reader reserves 400 before the first row. Each record takes another 200. Should you try five rows?

How many bytes are still available after the reader starts up? Divide what’s left by the size of a row and count only whole rows. In a real process you’d also need room for buffers and copies.

:::predict

## How many rows fit in the batch?

Print the largest allowed row count. If overhead alone exceeds the budget, print zero and do not start the reader.

**Start small**

Run `python scale.py --rows 101` in a terminal. The first line identifies your environment. Compare peak in the two results. Only then increase the record count. If you see MemoryError, check the budget in bytes.

:::bike-budget

## Measure peak memory use

Run scale.py at two sizes. Record bytes, peak, time, version and machine. Reduce the budget until the guard trips. What did the measurement miss?

:::review
