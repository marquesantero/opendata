## Do I need to keep every value?

The till records positive sales, negative cancellations and zero-value balance inquiries. The team wants to inspect sales alone, in their original order.

You could use for, if and append. A **list comprehension** brings those operations into one expression.

:::predict

## Build a list of payments

Try reading `[n * 2 for n in queue if n > 1]` from the middle. The `for` picks up 1 from `[1, 3, 2]` and the `if` filters it out. The 3 gets through, so now you go back to the start and double it. Follow 2 through the same steps and check your result against `[6, 4]`.

This time keep each sale unchanged. Compare the size of the new list with the original.

:::positive

## What if you only need the total?

Tomorrow the cashier only wants a sum. Would you keep the filtered list? What memory would you still need?

:::review
