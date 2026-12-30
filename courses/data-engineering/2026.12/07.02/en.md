## Which day belongs to the 7 am run?

The files only contain times. For this lab the store confirmed February 3, 2026, UTC−03. The job runs the following morning. Choose the first half and find out which interval owns the 10:15 message.

:::step-1

The message at position 4 arrived at 10:15, just as the second interval opened. Excluding that instant from the first interval counts the message only once. That settles what to read. To work out B’s balance, you still need the state left by A.

## What changes if it runs tomorrow?

Reproduce the February 3 delivery. Delay the run one day and compare fixed parameters with a rule that always reads yesterday. Only the February 3 file exists.

:::step-2

A new run gets a new ID. Its logical interval can stay the same. Record source and code versions as well to reproduce an outcome.

## Two runs want the same partition

R1 and R2 both read edition 8 before starting. Publish R1 then R2. Try again with version checking on. Move R2 to a different environment.

:::step-3

Without protection the last writer replaces the earlier result using stale input. With optimistic concurrency, R2 must read again and recompute. Separate environments have independent targets.

## Why did one B row slip in?

The team expected just three rows from A. Run the query and fix the upper bound. The file covers a single local date.

:::step-4

Across days, filter on full timestamps in the agreed timezone. Time alone would mix dates.
