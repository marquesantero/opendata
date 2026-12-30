## How many delays fit the promise?

The team promised on-time delivery for at least 99% of 200 scheduled windows. Simulate late releases and find when the target is missed. Then test other targets.

:::step-1

At 99%, two of 200 deliveries can be late. A third leaves 197 on time, or 98.5%. Keep a missed delivery in the failure count even if nothing arrived by the deadline.

## The file arrived. Is the delay gone?

Three windows missed the deadline. The latest is pending. Record arrival and validation. Separate current status from the period commitment.

:::step-2

After validation the release can be used again. The breach remains in history. Removing delays would hide the risk of recurrence.

## What does on-call need to act?

The 7 am statement is missing. Pick the alert explaining what is blocked, who is investigating and when to expect an update. Write your own version.

:::step-3

An alert calls someone to act. History remains useful even without immediate action. Keep the channels separate.

## Why does the metric look too good?

The windows table has 200 windows. Two were late and one remains missing past its deadline. Return scheduled, on-time and percentage rounded to two decimals. Remove the filter hiding the miss.

:::step-4

The schedule supplies the denominator. Counting only present files makes missing releases disappear.
