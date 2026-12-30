## What must still be available tomorrow?

Today the team needs SQL reports. Tomorrow it may need to reprocess photos and original files. Build a path, change the request and remove a component. See which capability disappears.

:::step-1

A team can keep raw files alongside a warehouse. If someone asks for yesterday’s table, check the retention policy too. Reconstructing that version takes both the data and the metadata identifying which files belonged to it.

## A query caught half a batch

Version 1 has two files totalling 200. Both change in version 2. Publish one at a time and read mid-update. Repeat while keeping the old version visible until the new one is complete.

:::step-2

A file listing can mix versions. Here the catalog atomically switches the reference and each query pins a snapshot. Existing readers need the old files until they finish.

## Who owns this at 3 a.m.?

Compare three proposals for Farol. Check who coordinates writes, where queries compete for resources and how to switch vendors. Change a requirement and record what you could remove.

:::step-3

At 3 a.m., who can keep one expensive query from delaying the dashboard? Look for who controls the queues, what separate capacity costs and how to restore the last good version. If the team switches providers, which data and definitions can it take along?

## Can a compute test choose storage?

Use the P10 runs. The query shows the best time. Return the slowest run per setup instead, keeping worker count and total cost. Identify the missing evidence.

:::step-4

A and B in this CSV are P10 compute setups. It measures neither concurrent reads nor portability nor ingestion throughput. Do not use these timings as predictions for the P11 designs.
