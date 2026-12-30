## You have ten minutes with both teams

Plan a demo covering normal behavior, failure and recovery. Allocate ten minutes. Pick reproducible evidence for each part.

:::step-1

Save part of the ten minutes for a failure. What can each team still look up when it happens? Close with what remains uncertain and how it might change your decision.

## The peak doubled. Does the promise hold?

Revisit P11 design B. Three workers process 300 events a second. Allow one minute for polling and seven for processing, publication and a retry. Change the burst and inspect delay after ten minutes.

:::step-2

The model assumes a working link and arrival order. Measure peak throughput and startup before committing.

## How much time did the estimate omit?

The function calculates backlog after 600 seconds but omits waiting time from the bound. Fix the result in seconds and test double the peak.

:::step-3

With 600 arrivals per second and capacity 300, the bound rises to 18 minutes. Renegotiate or revisit the design.

## Who responds if the next batch is missing?

Assign owners. Record a known limit, an improvement and the measurement that would justify the investment. Use this reasoning in the capstone.

:::step-4

A handoff works when the next person knows what to check, where the evidence lives and when to escalate.
