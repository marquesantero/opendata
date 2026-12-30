## Will a month of events fit?

Each event uses 1,000 bytes and 100 arrive every second. Size a normal day, then add a ten-minute burst at 300 per second. Compare one copy with three.

:::step-1

The estimate repeats one day 30 times and counts each full copy. What would change on disk? Weigh compression savings against space for indexes, temporary files and the older versions the team needs to keep.

## Does the queue keep growing after the sale?

The burst starts at 10:00. For ten minutes 300 events arrive each second. The rate then returns to 100. Adjust capacity and move through the chart to see when the backlog clears.

:::step-2

If service only matches new arrivals after the burst, the existing backlog never shrinks. Scaling after a sale can also take startup time.

## Does the last arrival wait ten minutes?

This queue serves in arrival order, or FIFO. Follow an event at the end of the burst. Compare its wait with the time needed to empty the whole queue.

:::step-3

This is a continuous-flow approximation with equal-sized events. Priorities, slow partitions and unequal sizes require per-queue observations.

## Can the queue go negative?

The code models a constant-rate interval. When service outpaces arrivals it can invent a negative queue. Fix the lower bound and try two consecutive intervals.

:::step-4

Unused capacity cannot be saved for future events. That is why the queue stops at zero.
