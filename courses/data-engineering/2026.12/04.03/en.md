## Where did February 5 go?

Only two days between February 4 and 7 had activity. Readers need to tell a quiet day from a missing date. Change the JOIN so every date in that range from `d_day` appears once.

:::calendar

The calendar dimension provides a row for every day, even without events. Here we assume all files arrived. The next step drops that assumption.

## When is zero safe?

Imagine two days with no postings. The file for the 5th arrived empty. The one for the 7th never arrived. Run the query and choose which day belongs in an average of complete days.

:::coverage

The 5th contributes zero. The 7th lacks evidence. Report coverage with the average and investigate delivery. The audit table simulates a receipt independent of event counts.

## Which date belongs in the report?

In this scenario E09 occurred on the 6th but reached the database on the 9th. Compare both dates and calculate the delay in days.

:::arrival

Posting date determines when activity belongs. Arrival date determines when the team could know about it. A delivery marked complete may still receive a late correction.

## What did we know on the 8th?

Close February cash twice. Switch the cutoff, run the query and find the date of the new row. Every other event arrived on its posting day.

:::cutoff

February cash known by the 8th totals $530. On the 9th the revised figure is $510. Store the cutoff with each release. It includes the entire local day.
