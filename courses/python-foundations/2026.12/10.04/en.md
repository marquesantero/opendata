## A policy for each desk

The town branch allows one renewal. The beach branch allows two. Both record the transaction the same way. Only permission varies.

In F05 you passed a function to decide which bookings would fit. Use that idea again. A **policy** is a function that takes the current count and answers True or False.

:::predict

## Pass the rule as an argument

In `renew(used, rule)`, call `rule(used)` once. If allowed, return the count plus one. Otherwise keep the current count. Inputs are nonnegative integers.

The panel supplies two policies and repeats the first on the same input. Keeping the count outside the function can let one call interfere with the next.

:::renew

## What changes on a holiday?

How could you suspend renewals on a holiday without editing renew? Write that rule and identify which tests should change.

:::review
