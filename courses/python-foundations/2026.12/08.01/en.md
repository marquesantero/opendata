## Do I need to keep every value?

The till records positive sales, negative cancellations and zero-value balance inquiries. The team wants to inspect sales alone, in their original order.

You could use for, if and append. A **list comprehension** brings those operations into one expression.

:::predict

## Build a list of payments

Read `[n * 2 for n in queue if n > 1]` starting with for. For each n in the queue, check the condition. If it passes, put twice n in the new list. For [1, 3, 2], you get [6, 4].

This time keep each sale unchanged. Compare the size of the new list with the original.

:::positive

## What if you only need the total?

Tomorrow the cashier only wants a sum. Would you keep the filtered list? What memory would you still need?

:::review
