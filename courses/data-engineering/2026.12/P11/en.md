## What sits between the sale and the dashboard?

Design two paths for Farol. A uses files and a warehouse. B keeps an event log and versioned tables. Set the publish interval and intake capacity for Payments on each path. Orders runs independently.

:::step-1

Compare the two designs in this project during the ten minutes when Payments takes in 300 events per second. The rate then drops back to 100. If a backlog builds up, when will it clear? Both A and B retain data for replay.

## Does one retry still fit?

Compare the peak delay bound against the 15-minute target. Allow four minutes for processing and publication plus three for one retry. Select a viable option to test. Revisit Designs to change assumptions.

:::step-2

Approval covers a connected burst. Next you will face a more severe condition. Account for every second of delay in your review.

## Payments disconnected during the peak

At 10:00 the link fails. Choose the duration and size the source buffer. Decide what stays available and recover. Eight events test replay logic on a separate timeline. The daily statement is a separate check.

:::step-3

A bound above 15 minutes means the target cannot be guaranteed for this scenario. Operations needs a visible last reliable cutoff. Passing reconciliation still requires Finance approval.

## Defend the design to Operations and Finance

Choose the recovery plan and assign responsibilities. In your note, discuss cost, the alternative, outage risk and what would make you switch. Include an assumption to measure and a review date.

:::step-4

Bring both designs, the queue trace and the record to review. Calculations are reproducible. The team must evaluate the rationale and test the assumptions with a representative workload.
