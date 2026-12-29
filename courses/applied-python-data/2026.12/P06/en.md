## An extra bike at the square

The crew counted a different number of bikes from what the trip log suggests. A van may have stopped there to move bikes. How big is the discrepancy, and what else would you need to see before attributing it to the van?

stations contains a unique code, opening stock and observed closing stock. changes contains a code and a signed change. All codes exist in the directory. Residual equals observed stock minus opening stock and net changes.

:::predict

## Reconstruct the closing count

Print a list of (code, residual) tuples only for exceptions, sorted by code. Use None for a missing closing stock. Keep stations with no movements.

**Find the unmatched rows**

In the kit `indicator=True` adds the _merge column. Look for left_only, right_only and both. Identify which side is the directory before interpreting the labels. Use `validate="one_to_one"` after grouping trips.

:::bike-balance

## Investigate each unexplained difference

Repeat with groupby and merge in the kit. Duplicate a directory key, test validate and submit exceptions with one testable hypothesis each.

:::review
