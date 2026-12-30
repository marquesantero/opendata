## The dashboard says $200. Can I trust it?

At 10:03 the dashboard replica loses its connection to the source. A payment changes from $80 to $90 at 10:15 at the source. Advance time and decide how to present the last copy to operations.

:::step-1

The $200 figure still describes the last snapshot if you show its cutoff time. For a decision that needs the current balance, wait for the replica to catch up. This example’s two payments and correction are separate from the replay that follows.

## The charge succeeded but the reply vanished

Checkout requested an $80 charge. The response was lost. Retry with the same key or create another. Compare with an attempt while the payment authority is unavailable.

:::step-2

A new key can cause a second charge. Reusing a key with a changed amount must fail. Retain keys throughout the retry window.

## What returns after reconnection?

Now use the eight events from events.jsonl in file order. Replay the full file, repeat it and request a corrected version from the producer. Watch the balance, deletion marker and conflict.

:::step-3

The E02 conflict stays in the audit history even after correction. This stream is independent of payments.csv. Identical IDs do not justify joining them.

## Was it resent or did the amount change?

List the ID and version pairs received more than once. Show arrivals and distinct business payloads. Fix the query that reports conflicts only.

:::step-4

E01 v1 arrived three times with one payload. E02 v2 arrived twice with different values. Dropping all repeats would hide the conflict.
