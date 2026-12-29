## Which day owns the trip?

The station clock is three hours behind UTC. A checkout at 02:59 UTC on May 2 still belongs to May 1 at the station. One hour can change the whole report.

Which date goes on the report when the same trip shows up on two different days? The station closes its books at local midnight. Use `fromisoformat` to read the offset included in each timestamp and `astimezone` to see that same instant on the station clock. This exercise uses a fixed offset in whole hours.

:::predict

## Which side of midnight?

Count instants whose local date equals day. The starter compares dates before conversion. Run the first case and find the trip assigned to the wrong day.

**Trace it by hand**

Write down two timestamps. Subtract three hours from each. Compare the resulting date with day. Reverse the conversion and check that you recover the same instant.

:::bike-cut

## What if the clocks change in summer?

A city changes clocks in summer. What should replace the constant offset? Also record the stock unit and your policy for a timestamp without an offset.

:::review
