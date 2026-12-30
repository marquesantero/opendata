## How does the read reach storage?

At 6 a.m. Farol’s job fetches runs.csv to prepare a cost report. It runs on a private network. Put the steps in the order the team can observe them.

:::step-1

Trace the request for runs.csv from the compute running the job through the private endpoint, the service’s access point, to the storage holding the file. Both resources are in the same cloud region, a geographic area.

## The job timed out. Is permission missing?

Switch shifts. Trace how far the read went and choose the next evidence to request. Each simulated trace covers a single attempt.

:::step-2

A denial recorded by the service shows that this request reached it. Name resolution can fail before object access is evaluated.

## What will restore the job?

The job moved to a new network. Two things broke. Fix one at a time, retry the read and restrict the service to runs.csv. Also test the attempt to read contacts.

:::step-3

A regression test includes a read that must fail. Without it, excessive access would also make the report look healthy.

## How much data needs to cross regions?

A branch in another region needs a 2 GB daily summary. The raw batch is 80 GB. Compare moving the batch to the branch against computing at source and sending the result. Use 30 days and the fictional rate shown.

:::step-4

Compare only costs that change. Before choosing a region, also check data residency requirements, latency and available capacity.
