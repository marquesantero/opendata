## The same hour occurs twice

Two New York readings both say 1:30 a.m. on the day daylight saving time ends. Before dropping one as a duplicate, compare their **offsets** from UTC. The readings could be an hour apart.

Sort by absolute instant before computing differences. Each pair contains a timestamp with an offset and an integer stock. A two-observation window uses the current and previous row. The first value has no predecessor.

:::predict

## Which reading came first?

Sort pairs by offset-aware time. Print consecutive stock changes, omitting the first position. Cross-check with pandas, pd.to_datetime with utc=True and diff in the kit.

**Time or count?**

In tables.py compare `rolling(2)` with `rolling("2h")`. One looks at two rows. The other follows the index clock. Reverse the order before diff and explain the sign of each change.

:::bike-window

## Two rows or two hours?

In the kit select the code as a string and the stock as nullable Int64. Compare a two-reading moving average with a two-hour window after removing a reading.

:::review
