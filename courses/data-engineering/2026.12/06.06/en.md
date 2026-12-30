## When can we close the 10:00 window?

Farol chose a rule for this lab. Subtract five minutes from the highest event time observed. That boundary is the watermark. Advance to DELETE. Has the boundary reached the end of the first window?

:::step-1

DELETE arrived at 10:17. The latest event time was 10:16, so subtracting five minutes puts the watermark at 10:11. That clears the 10:10 boundary and closes the first window with three messages. Check the closing rule again when you change engines or operators.

## How do we handle a published window?

Start from the first close and read positions 6, 7 and 8. Identify the corrections. Why can E02 at position 7 enter normally even though it is older than the maximum?

:::step-2

Positions 6 and 8 belong to the closed window. Position 7 belongs to the second, still open. We keep the published value and corrections separate so revisions remain explainable. Late records do not disappear.

## The job stopped after row five

The Python example saves the offset, maximum event time, counts and late arrivals. It restarts one record too early. Fix the start of range and compare a full run with recovery after every position.

:::step-3

A checkpoint must pair a position and state from the same run. Here the intermediate file lives inside Python. A service also needs source and rule versions plus coordination with publication.

## What if nothing else arrives?

Read to the end with 15 minutes of tolerance. Inspect open windows. Flush manually and compare with five minutes. Which windows closed only because the test ended?

:::step-4

A watermark based solely on events can stall when a source goes quiet. The button ends a finite input. For a continuous stream define provisional updates, idle-source handling and corrections.
