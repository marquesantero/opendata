## Did the whole batch arrive?

Could you spot an incomplete delivery before reading any orders? The partner sends a **manifest** listing the file name, batch, record count and size in bytes. Fill in the missing measurement and check batches A and B.

:::manifest

The expected manifest must come from a trusted source. Deriving expectations from a truncated file would let it pass. Here references were computed before faults were introduced.

## Same name, same size. Same batch?

The partner resent A.jsonl. Try an identical copy, an amount change and a truncated file. Decide whether size and row count alone are enough before comparing content.

:::compare

Compare bytes for these small files. In production combine immutable object versions with a producer checksum. If a batch ID returns with different content, preserve both copies and request confirmation.

## No orders or no delivery?

A zero-byte file arrived with a zero-row manifest. Another day no file arrived. Run both cases. Try replacing the first condition with if not incoming and watch the check fail.

:::missing

Empty permits a quiet close only with confirmation. Missing leaves the window open. An empty file when three records were expected also blocks publication.

## Would you release just the first half?

The report requires A and B. Receive A, try publishing and then send a partial B. Recover the complete file and try publishing twice. How many editions are visible?

:::release

The simulation switches a single pointer to a ready edition. In production write a new version and publish its reference atomically. Record the release ID so retries after a lost acknowledgment are recognizable.

:::publish-note
