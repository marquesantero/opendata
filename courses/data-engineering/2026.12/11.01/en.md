## How close is “near real time”?

A sale just went through. The manager needs to see the order before reassigning dispatch staff. Read the three accounts and choose a commitment the team can measure.

:::step-1

How long did the store wait? Record when the sale happened and when it appeared on the dashboard. The difference is the publication delay. Check that both clocks agree before investigating the pipeline.

## The sale missed the cutoff by a second

The 10 a.m. collection just closed. Move the sale toward either end of the interval. The next poll collects all pending orders. Processing and publication then take four minutes.

:::step-2

Delay depends on where the sale falls between polls. A conservative bound adds one full interval to four fixed minutes. Here there is no queue or contention.

## Where can a three-minute retry fit?

A temporary error adds three minutes to delivery. Adjust polling to stay within 15 minutes even when a sale just misses a poll. Watch how often the source is queried daily.

:::step-3

Polling has a cost. At the exact limit, any further delay breaks the target. Agree on how operations will see stale data.

## Does the exact boundary pass?

The function takes seconds. It approves a schedule without reserving time for a retry. Fix the calculation. Delivery at exactly 900 seconds qualifies.

:::step-4

This is a design check for a stated scenario. To monitor the service, also measure actual delivery delay.
