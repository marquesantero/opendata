## Which day owns the trip?

The station clock is three hours behind UTC. A checkout at 02:59 UTC on May 2 still belongs to May 1 at the station. One hour can change the whole report.

Each timestamp carries an offset. fromisoformat reads it. astimezone changes the clock while preserving the instant. Here we use a fixed whole-hour offset and close the day at local midnight.

:::predict

## Which side of midnight?

Count instants whose local date equals day. The starter compares dates before conversion. Run the first case and find the trip assigned to the wrong day.

**Trace it by hand**

Write down two timestamps. Subtract three hours from each. Compare the resulting date with day. Reverse the conversion and check that you recover the same instant.

:::bike-cut

## What if the clocks change in summer?

A city changes clocks in summer. What should replace the constant offset? Also record the stock unit and your policy for a timestamp without an offset.

:::review
