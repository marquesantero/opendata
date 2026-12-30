## Service is back. What was left behind?

Failure struck at 10:30. The last recoverable copy is from 10:10. The system started at 10:55 but Finance validated recovery only at 11:05. Identify both relevant intervals.

:::step-1

The gap between the backup and the failure tells you how much you could have lost. An intact, durable event history may let you rebuild that interval. Test the restore and replay together before promising that recovery.

## Can a faster restore fix both problems?

The team accepts up to 15 minutes of lost work and 45 minutes of downtime. Compare three drills with the same failure time. Pick the one meeting both goals.

:::step-2

Record the last point proven by a test. A backup schedule alone cannot establish whether files can be read and reconciled.

## Does the alert check the right window?

This datetime script returns two booleans in RPO, RTO order. Its second calculation starts at backup time. Fix the start and test recovery across midnight.

:::step-3

Verification at 11:05 is 35 minutes after failure. The time from backup to verification includes 20 minutes when service was still running.

## How will the next team understand your choice?

Write an architecture decision record (ADR). Choose a recovery plan, describe the risk you accepted and set a date to repeat the test with the owners.

:::step-4

The record preserves decision context. Keep new measurements in a later revision so the team can explain why it changed course.
