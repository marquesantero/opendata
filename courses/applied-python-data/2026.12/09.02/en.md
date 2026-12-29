## How much fits in memory?

In our small model a machine has 1000 bytes free. The reader reserves 400 before the first row. Each record takes another 200. Should you try five rows?

This simple budget uses bytes only. Reserve fixed overhead first. Divide the rest by the positive row size and round down. In practice, buffers and copies matter too.

:::predict

## How many rows fit in the batch?

Print the largest allowed row count. If overhead alone exceeds the budget, print zero and do not start the reader.

**Start small**

Run `python scale.py --rows 101` in a terminal. The first line identifies your environment. Compare peak in the two results. Only then increase the record count. If you see MemoryError, check the budget in bytes.

:::bike-budget

## Measure peak memory use

Run scale.py at two sizes. Record bytes, peak, time, version and machine. Reduce the budget until the guard trips. What did the measurement miss?

:::review
