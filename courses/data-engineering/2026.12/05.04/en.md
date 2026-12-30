## Does the database change while you read?

At 10:03 a.m. the extract saved three orders in `previous`. While you read them, the source updates 1004 and removes 1002. Compare the saved and current rows side by side. How can you spot the missing order?

:::snapshot

A snapshot is a consistent view of a defined set. The setup SQL copies it before updates. In production check that pages use the same version and that the source scope is explicit.

## Two orders in the same second

In another stable copy, the last page ended at 1001 at 10:00. A timestamp-only filter skipped 1002. Resume using both sort columns.

:::ties

The pair gives a total order in this snapshot. It cannot fix backdated changes in a live table. Overlapping windows with deduplication can reduce misses. Consider CDC when every change matters.

## The order vanished without a timestamp update

The incremental read found the change to 1004. Find the ID missing from the current source. Return only the removed ID.

:::deleted

A deleted row has no updated_at left to query. This comparison justifies deletion only with complete snapshots of equal scope. A permission filter can make a row look deleted.

:::delete-note

## How do we connect a snapshot to a change log?

The snapshot covers log position 40. The CDC log records subsequent changes. This query removes deletes too soon. Pick the latest version before filtering deleted keys.

:::cdc

CDC means change data capture. Position 41 removes 1002. Discarding that delete before ranking brings the old row back. Coordinate the snapshot boundary with the log and monitor retention until copying finishes.
