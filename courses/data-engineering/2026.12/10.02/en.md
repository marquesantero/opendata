## Why does the shorter run cost more?

A worker is a unit of compute Farol rents by time. Compare the first A and B runs. Each strip represents one worker allocated throughout the run.

:::step-1

A run can finish sooner and still use more worker-seconds. Add up the seconds across workers, multiply by the simulated $3 hourly rate and divide by 3,600. The three runs per configuration in runs.csv exclude startup and fixed costs.

## The report charged 3,600 times too much

The function took seconds and used an hourly rate. Run it as written and fix the conversion. Keep the result numeric so you can add runs.

:::step-2

The first A run costs $0.30. B saves one minute for an extra $0.10. The decision depends on what that minute means for the person waiting.

## One million rows of what?

Each run receives a million rows and delivers 999,000. Switch denominators and watch the cost change. Then simulate the final B run consuming compute but delivering no useful rows.

:::step-3

Sum costs and divide by total useful volume before multiplying by one million. A simple average of rates gives equal weight to runs of different sizes.

## What did three runs cost?

Return to the six original measurements. The query uses input rows. Switch to output and return setup, useful rows, total cost and cost per million to four places, ordered by setup.

:::step-4

Each setup delivered 2,997,000 rows across the trials. When each run replays one batch, this measures work performed. The store did not gain three million new records.
