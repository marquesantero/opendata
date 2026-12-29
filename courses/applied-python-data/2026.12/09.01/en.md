## An average that changes with batch size

Two batches arrive, `[2, 2, 2]` and `[10]`. A teammate averages the two batch means and gets 6. Would you get the same result from a single list of four readings? Which reading got extra weight?

Give every valid reading the same weight. Carry the sum and count across batches. You can discard old rows once those two numbers are updated.

:::predict

## Calculate the mean one batch at a time

Print the global mean ignoring None. Print None if no valid readings exist. Make one pass without building another list.

**A small proof**

Record (sum, count) per batch. For [2, 2, 2] and [10], combine (6, 3) and (10, 1). Divide only at the end. Repeat after moving one reading to the other batch.

:::bike-mean

## Change the batch boundaries

Repartition the same rows in the kit. When does the simple mean of means work by construction?

:::averages

:::review
