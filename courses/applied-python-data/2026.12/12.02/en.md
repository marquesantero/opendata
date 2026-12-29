## What needs rebuilding?

The correction arrived Tuesday but the reading belongs to Monday. Reprocessing Tuesday alone leaves Monday’s report wrong.

Each row contains local date, station, slot and revision. A partition covers one day. A higher revision or new key affects the event day. Replays and older revisions leave the report unchanged.

:::predict

## Find the days that changed

Print unique affected dates in order. history has one revision per key. Compare patch with updated state at each row.

**A decision aid**

Imagine May corrections arriving in June. List arrival dates on one sheet and changed reading dates on another. Which should drive the rewrite?

:::bike-impact

## What if the report uses seven days of history?

What if the report included a seven-day moving average? Record which dependency changes.

:::review
