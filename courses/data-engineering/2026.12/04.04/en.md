## Should old sales move with the store?

Store 007 moved from North to South on February 1. Find January’s sale using the current store directory. Can you tell which region was responsible at the time of sale? What question could this query answer instead?

:::current

A Type 1 slowly changing dimension keeps the updated value. It suits spelling corrections or today’s portfolio. Selecting the current row here simulates that result. To evaluate past teams, we need history.

## Who managed the store at purchase time?

The dimension keeps versions. Trace 1001, then 1004. What happens exactly on February 1?

:::history

In a Type 2 dimension the business code remains 007. Each version gets its own key. The interval [start, end) lets one version end on the day the next begins.

## How many regions matched the order?

Run the clean directory first. Then introduce both faults and run the same check. Watch February 1. If no rows appear, inspect HAVING before concluding that sales are missing.

:::intervals

Only orders without exactly one matching version appear. Two versions can double an amount. No version can hide a sale in an inner join. A left join makes the failure visible.

## Does the order check cover every day?

Simulate a gap on January 31, when store 007 had no eligible sale. Does the order check find it? Check every date from January 30 through February 2 against the calendar.

:::gaps

A fact check protects the observed report. A daily check protects the entire promised coverage period. Confirm when the store opened before calling a missing day an error.
