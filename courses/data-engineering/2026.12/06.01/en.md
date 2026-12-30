## The job was slow. Where do we start?

You have eight Farol orders and a complaint about a slow report. Grow the sample first. This program makes 200 copies, assigns unique IDs and times three stages. Run it twice. Which stage took longest?

:::step-1

Reading includes parsing the CSV. The calculation filters out cancellations and adds the amounts. The write saves just the total to an in-memory file. What extra time would you need to measure if that file lived on a remote drive?

## Do I need to keep every row?

Compare two ways to sum 4,000 orders. One builds the entire list. The other creates one order at a time. Confirm the totals match before comparing time and memory.

:::step-2

A generator avoids retaining 4,000 records. A list supports repeated access without recomputation. getsizeof measures the container itself and excludes the dictionaries referenced by the list. Use this as a retention clue, separate from peak memory.

## Are two workers faster than one?

Choose how many times to repeat eight orders and run with one and two workers. Each worker is a separate browser JavaScript thread. Compare the sales total and wall time to the last response.

:::step-3

Wall time includes worker startup, sending inputs and receiving sums. Each worker repeats a small in-memory sample. The browser schedules the threads. A speedup here cannot predict a cluster’s performance.

## Busy CPU or waiting?

A 100-second task spent 35 computing, 45 waiting for the source and 20 writing. Double CPU speed, then double read speed. Which change saves more wall time?

:::step-4

This model assumes sequential stages without overlap. In operation, separate CPU, network waits, storage reads and writes. For a slow source, compare transferred bytes and per-request latency to a healthy run.
