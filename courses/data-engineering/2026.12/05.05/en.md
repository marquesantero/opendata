## Three messages, two balances

Track the balance through the first two messages, one at a time. Before processing the third, decide whether you expect the balance to rise. Open the history after processing it. Which detail explains the program’s decision?

:::queue

An offset identifies a queue position. Here the line number belongs to a single sequence. Different positions can carry the same event. An upsert replaces a key’s balance. Adding every incoming amount would duplicate credits.

## Why did E01 return after deletion?

Start after A and process through line 6. Compare retaining the marker with removing the key. Is the 10:18 arrival new or stale?

:::tombstone

A tombstone records the delete version and blocks stale updates. Retire it only when older versions cannot return, including during a replay.

## The supplier insists the value is 95

Receive line 7. It competes with the accepted $90 at the same version. Finish B, record a decision, then test an approved version 3 correction. This correction is a separate scenario.

:::conflict

Farol keeps the first valid change and quarantines the conflict. Another policy could block the key. Keep both records and request a higher version from the source owner. Version 3 brings the total to $145.

:::conflict-note

## Does replay give the same result?

Run four independent scenarios. In [5, 8, 8], processing stops after line 5 and rereads the whole file twice while retaining state. Compare balances and unique quarantined lines.

:::replay

Idempotency means reapplying the input preserves the business effect. The log records 21 row attempts while quarantine points to a single conflicting line. Open ingest.py for the implementation.
