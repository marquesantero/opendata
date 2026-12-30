## Does one day of sales need a full scan?

This slice has 12 days of 40 MB each. Select one or more days and rearrange the same 480 MB. Each block represents a file. Highlighted files must be opened with an empty cache.

:::step-1

Combining small files cuts down on file opens. Organizing them by day gives the reader another option. When a query asks for one day and the path identifies the date, it can skip the other days before opening those files. That’s pruning.

## Run the same query again. What changed?

Compare three layouts with a one-day filter. Read once, repeat without clearing the cache, then discard the local copy and try again.

:::step-2

The model counts remote storage access. Zero remote bytes can still require CPU, memory and local reads. A warm run cannot measure the gain from reorganizing cold files.

## Is rewriting the data worth $0.652?

Start with 120 mixed files. Each remote open costs $0.001 and each MB read costs $0.0001. Change the filter and read frequency until the rewrite pays for itself. Repeat with persistent caching.

:::step-3

Prices are hypothetical. Before approving a real change, count cold reads before an update invalidates the layout or cache.

## What if each new read costs more?

Find the minimum cold reads needed for payback. Inputs use tenths of a cent to avoid rounding errors. Return None if there is no saving and round up otherwise.

:::step-4

With one file per day, four one-day reads break even and the fifth saves money. With 12 mixed files, payback starts on the seventh read.
