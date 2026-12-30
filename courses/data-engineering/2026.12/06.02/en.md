## Four tasks total 20 s. When is the report ready?

The file has four partitions. Each becomes a task and each slot runs one at a time. Read bars from left to right. When are all outputs ready?

:::step-1

Three tasks finish after 2 seconds. With four slots, the longest one also started at time zero and finishes at second 14. That’s when the next stage can start. Adding up 20 seconds of work counts time spent working in parallel.

## When are two slots enough?

Use two slots. Compare input order with longest first. Each task goes to the first available slot. Watch when the 14-second task starts.

:::step-2

The stage drops from 16 to 14 seconds with the same capacity. Only scheduling changed. Input sizes and task history can help choose what starts first.

## Should we split the biggest partition?

Split the 14-second task into two 7-second tasks. Add per-task startup time. Compare two and four slots. Watch unused capacity as well.

:::step-3

More partitions can spread work, at the cost of scheduling and file opens. Splitting helps only if parts run independently and their results can be combined.

## The last worker sets the deadline

The program tracks when each slot becomes free. The function returns the sum of those times. Fix the return value to measure stage duration and verify all three schedules.

:::step-4

An idle slot cannot automatically speed up a task on another worker. Before scaling up, count independent tasks that can still be scheduled.
