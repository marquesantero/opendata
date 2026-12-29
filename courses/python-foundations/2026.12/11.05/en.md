## What does the next shift need to know?

The library sends three action codes. `OUT` means a reader borrowed a copy, `IN` means they returned it, and `EXT` means they requested a renewal. First identify the action. In the next step you’ll check whether the copy is eligible for it.

If the batch finishes after skipping a row, how will the next shift know? Python’s `logging` module lets you choose how serious a message is. Here a `WARNING` flags an unrecognized row while the batch continues.

:::predict

## Log what matters

The panel supplies a logger that writes to memory. Use `log.warning("Row %s", i)`. The %s placeholder receives the number. The panel adds the level and collects the warnings in a list.

Count recognized records and warn once per invalid code. Each pair contains a fictional private reference and an action. Keep both values out of the log.

:::auditlog

## Name each responsibility

If the team changes the wording, what needs to change? Try separating action recognition into a clearly named function.

:::review
