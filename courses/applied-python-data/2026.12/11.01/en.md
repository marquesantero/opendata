## An old value returns

The team corrected the 8 a.m. count. A little later the station resent the original, still incorrect, reading. Which count will the next shift see if the program always keeps the last message to arrive?

Each row carries a slot key, integer revision and stock. The key already combines station, date and time. Only a higher revision replaces an earlier one. Equal revisions here have equal values.

:::predict

## Which revision should you keep?

Combine saved and incoming. Print a list of (key, stock) pairs ordered by key. Keep the revision during comparison even though you omit it from output.

**Two clocks**

Track the reading time separately from arrival time. Write the reading key in another column. Process the new version before the old one. Reverse the order and compare.

:::bike-revision

## Two counts for the same revision

In network.py change a value without changing the revision. Observe the failure and explain why selecting the larger stock would introduce bias.

:::review
