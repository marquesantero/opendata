## Where does a gap end?

Readings are due at 8:00, 8:15, 8:30 and 8:45 AM. The shift ends at 9 AM. Maintenance needs intervals instead of a stream of minute-by-minute alerts.

If the 8:15 and 8:30 a.m. readings are both missing, maintenance needs one interval to investigate. Group consecutive `None` values. Include the first missing index and stop just before the first index outside the gap. If the gap runs to the end of the shift, use the list length as the end boundary.

:::predict

## Mark the start and end of each outage

Print ordered (start, end) pairs. A zero reading ends a gap. Test a completely silent shift as well.

**Sketch the shift**

Mark the four slots from 0 to 3. Position 4 is the end boundary at 9 AM. Mark an observed zero with a dot and a missing reading with a space. Join only consecutive spaces.

:::bike-gaps

## Turn indices into times

Convert indices to times in the kit. Write a customer support sentence explaining what happened during the first interval.

:::review
