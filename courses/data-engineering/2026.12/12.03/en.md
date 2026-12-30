## Eight orders and nine items. Is one duplicated?

Inspect order 1001 and add its items. Inject a duplicate key and a value mismatch in separate copies. See why counting rows is insufficient.

:::step-1

Order 1003 was canceled. Validate its record so you can account for its exclusion from sales. If you drop it as soon as it arrives, how will you explain the gap in the report?

## Why do sales and cash differ by $20?

Use the February 8, 2026 cutoff. The query counts orders correctly but includes a cancellation in sales. Correct revenue while retaining all input records in the count.

:::step-2

Eight valid records yield seven sales totaling $650. A $20 refund in E09 reduces cash to $630. P05 events belong to a separate test.

## Will a rerun double the balance?

Publish v1 and repeat it. Now try reusing its ID with two changed rows. Compare the visible edition before and after each attempt.

:::step-3

The published edition remains available while the candidate is checked. A conflicting resend must not overwrite history.

## Reproduce the release in your browser

Run the program with Farol files. The resend arrives in a different order. Inspect the metrics and attempt history. Find the point where writing finished but the response was lost.

:::step-4

After ack_lost, v3 is already visible. Check the record before retrying to avoid another edition. Final approval is separate.
