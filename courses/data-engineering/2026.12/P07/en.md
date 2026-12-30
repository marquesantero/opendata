## It’s 7 am. The job failed. Can we retry?

Reproduce yesterday’s incident. Fail before writing, then inspect the target. On attempt two lose the response after the write. Reload, inspect the receipt and confirm delivery without repeating the write.

:::step-1

Three attempts can still produce a single edition for the store. Use the run_id to investigate the execution. To check what readers actually received, look up the edition.

## The team corrected batch A

Preview impact, rebuild A and B in isolation and fail the audit. Check that v1 is still live. Then pass audit, publish v2 and practice switching back to v1.

:::step-2

The failed audit happens in staging. Publishing changes the live edition. Earlier readers may need notice even after rollback.

## Can someone else reproduce it?

Run the Python DAG. The loop walks five actions. Each call to run reads the previous state file. Compare the result with your incident. The check also tests refusal of a failed audit.

:::step-3

The editor starts with a fresh directory each time. The local kit keeps state across commands. This lab assumes a single writer. A shared target needs concurrency control.

## What does the next shift need?

Record the last confirmed edition, evidence against duplicates and the balance after each batch. State when a colleague should stop and whom to notify if a bad edition was read.

:::step-4

Share the kit and incident record. Ask a peer to reproduce the failure in an empty directory and explain when confirmation is safe.
