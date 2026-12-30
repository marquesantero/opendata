## How long can we wait?

The source responds on the third call. Allow two total attempts, then three. Compare the wait. Now take the source down for the morning. When is on-call alerted?

:::step-1

The wait grows from 2 to 4 seconds between attempts. That’s backoff. If many clients retry together, a small random variation called jitter spreads their calls out. When checking the deadline, include the time spent on the calls themselves.

## Was the timeout before or after the write?

The monitor shows the same error either way. Inspect the receipt, choose an action and count what reached the consumer. Try again without checking the receipt.

:::step-2

The destination must recognize a repeated release. Use a stable key such as environment, interval and edition. Compare the content too. A mismatched receipt needs investigation.

## Should we retry with these columns?

The source renamed version to revision. Set five attempts. How many calls should the job make? Compare with a timeout.

:::step-3

A contract error blocks release until the file is fixed or a new mapping approved. Temporary unavailability may warrant bounded retries.

## When should retries stop?

A function receives the error, attempt number and receipt status. It already stops on invalid input. Fix the limit to allow at most three calls in total.

:::step-4

A matching receipt confirms success. Only a confirmed absence makes a new write eligible. If the destination itself is unavailable, stop and investigate.
