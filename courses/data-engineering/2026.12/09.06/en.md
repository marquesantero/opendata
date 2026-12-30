## What evidence do we need?

Build an audit event for an authorized read. Keep enough to locate the decision and see whether the read completed. Keep purchase details out of the trail.

:::step-1

Who could read the audit log a month from now? Decide who gets access, how long to retain it and how to guard against changes. The technical IDs in this exercise are fictional.

## Did the read actually happen?

Temporary access ended at 11:00 UTC. Inspect the analyst’s attempts. Which event proves the queue was read after expiry? Pick a time and inspect the reason.

:::step-2

The attempt at 11:00 was denied. At 11:04 another path, an old group, allowed a read. The log confirms execution but cannot tell what the person later did with the data.

## Did removing the temporary grant help?

Replay the 11:04 decision. Remove the expired grant and test. Then remove the old membership, invalidate the simulated session and retry. Record who should assess impact.

:::step-3

The denial at 11:12 confirms the block on that path. Preserve the earlier read, bound the impact window and involve the data owner and security.

## How can we isolate completed reads?

Query audit.csv for time, identity and reason for completed analyst reads of schedule_007 at or after 11:00 UTC. Sort by time.

:::step-4

One read was completed through legacy_group. Across systems normalize time and correlate authorization with execution using a request ID.
