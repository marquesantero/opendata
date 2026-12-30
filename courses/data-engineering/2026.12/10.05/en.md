## When do the 150 seconds start?

Operations counts from request to delivery. Engineering measured processing only. Add startup, then queueing. The vertical line marks the deadline. Finishing exactly on it counts as success.

:::step-1

The person waiting for the report feels every second of startup. Include it when checking the 150-second deadline. For the bill, look up when charging starts under the contract. You can compare both clocks in the next step.

## Does free startup fix lateness?

Use the same queue for A and B. Change who pays for startup. Compare the cost of three runs against on-time deliveries. This fictional contract excludes queue time.

:::step-2

Extra capacity can reduce compute time and still miss the deadline. Locate the delay that matters to the consumer before scaling.

## Keep workers running until the next batch?

Three B batches arrive in sequence with two equal idle gaps. Compare stopping after each batch with keeping four workers until the last one finishes. Both options start cold for 25 seconds.

:::step-3

This is the price of keeping capacity ready. The model assumes gaps after completion, instant shutdown and no contention. Test actual arrival patterns in production.

## Recompute both delivery windows

Pair each run with two startup scenarios, zero and 25 seconds. The query already charges startup but omits it from deadlines. Fix both counters for 150 and 210 seconds, with no queue.

:::step-4

At 210 seconds, A with 25 seconds of startup misses two deliveries. Revisit the baseline recommendation for a cold start.
