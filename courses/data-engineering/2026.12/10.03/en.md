## Which time would you take to the meeting?

A colleague picked B’s 120 seconds. That was the best run. Compare all three observations on each side and pick a measure for a typical run in this sample.

:::step-1

Three runs already show some variation. They give you too little evidence to promise a p99, the time within which 99% of runs should finish. Which conditions would you repeat in the next benchmark to make the comparison fair?

## The counts and totals match. Do the orders?

Open sample.csv. This separate example uses cents. Both sides have three rows totalling 2,800. The starter query loses duplicates. Return all unmatched occurrences in both directions.

:::step-2

Two copies of (2, 800) remain in A. B has an extra (1, 1200) and (2, 400). Repeat on full outputs before switching jobs. runs.csv contains counts only.

## Was B faster or did it inherit a warm cache?

A cache retains data for reuse. In this simulation the second run in a pair saves 30 seconds if it reuses the first cache. Build three pairs and reverse the order. Compare with isolated runs.

:::step-3

Alternating order helps reveal bias. To measure compute gains, match the workload, version, concurrency and cache state. Record the actual order.

## Would you approve the switch today?

Management wants to announce that B always finishes in 130 seconds. Judge each statement using only the six original measurements. Write the test still needed before deployment.

:::step-4

Keep observations, hypotheses and the next test separate. A speedup matters only if the result is correct.
