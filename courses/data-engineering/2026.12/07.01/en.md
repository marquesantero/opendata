## What can start right now?

It’s 7 am. The store wants to open its balance dashboard. Files A and B have arrived. Before releasing it, we must validate rows, compute balances and check that the delivery is complete. Advance to minute 2. Which tasks started together?

:::step-1

Follow the arrows out of validation. Apply works out a candidate balance while Audit counts validated rows. Both can start together because neither needs the other’s output. The tasks form a pipeline. This map of dependencies is a directed acyclic graph, or DAG.

## How much time did the queue add?

The report is due at 7:08. One team put audit after the calculation. Run to completion. Then try the parallel design. Which one meets the deadline?

:::step-2

Serial execution finishes at 7:09, parallel at 7:07. The audit path sets the minimum duration here. An audit of the computed balance would have to follow the calculation.

## How did a bad dashboard go live?

The final row of B is missing. The workflow started without requiring audit approval. Advance to minute 5 and then finish. Retry with the parallel design and the same failure. Try a circular dependency too.

:::step-3

The gate requires both tasks to succeed. With seven messages, E03 is missing and the balance would be $90. Keep the prior release visible. A cycle is a different failure. No task can start.

## Where is the rule in code?

Open job.py to see the full program. In the editor, each list names tasks that must finish first. Add audit to the incomplete publish list and run. The check also inspects the list because two schedules can look alike on paper.

:::step-4

The planner identifies independent tasks. The Python kit runs each group sequentially for easier debugging. The diagram uses simulated durations.
