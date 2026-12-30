## What follows page 1?

The store API returns up to three orders per page. To keep reading, send back the token it gives you. Only the store knows what position the token represents. Follow start, p7k and x2q. How does the final row count compare with the number of distinct orders?

:::pages

A cursor marks where to resume. These simulated pages are stable. On real APIs, check token lifetime and whether concurrent writes can change the listing.

## The page was saved. Its acknowledgment was lost.

Commit page one. On page two fail before writing, then lose the acknowledgment after writing. Resend that page and finish. Watch the cursor and the unique ID count.

:::cursor

A checkpoint stores confirmed progress. If writes and checkpoints cannot commit together, the destination must tolerate retries. We use order keys on a stable copy.

## The server asked for three seconds. Now what?

Inject HTTP 429, advance the virtual clock and retry. Exhaust three attempts. Edit the code to honor both Retry-After and exponential backoff. The last failure must stop collection.

:::rate

Delays here are 3 s and 4 s. This example receives Retry-After in seconds. Real clients also handle HTTP dates, add jitter to spread retries and enforce a deadline. Permission errors require a different response.

## Did the full public directory arrive?

Query the World Bank API. Fetch the first page, pause and resume. Compare the final count with the service total. Use SQL to count unique codes and identify aggregates.

:::directory

The directory includes economies and groups. Treating every entry as a country would mislead. Checking IDs and totals catches some changes across pages. This exercise has no immutable source snapshot. Restart if the directory changes mid-read.
