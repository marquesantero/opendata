## Bookings for three crossings

The boat has five seats. Groups arrive in order `[3, 2, 1]`. The regular sailing takes anyone who fits. The last sailing holds at least one seat for the crew. A special sailing only accepts groups of a given size that fit.

You’re comparing three plans for the same queue. Reset to five seats and start with the group of three each time. Keep checking groups after a refusal. For each plan, record who gets aboard and how many seats are left.

:::predict

## One function, three policies

Write `def reserve(queue, free, rule):` in the empty editor. For each group, call `rule(size, free)` with the current balance. The policy returns a boolean. If it approves, record the size and deduct the seats.

Return the tuple `(accepted, free)`. Use a fresh list on every call and preserve the queue. Open the checks to see the supplied policies. The fourth call repeats the first. The last line shows the original queue.

Include a docstring, annotate types you know and add a worked example as a comment with `#`. Download your program for review.

For example, with queue `[6, 2]` and four seats, the regular policy rejects the first group and accepts the second. Return `([2], 2)`.

:::reserve

## A smaller boat, a new rule

Only groups of up to two may board, provided there is room. With five seats and `[3, 2, 1]`, write down who boards. Can you make this work without editing the booking loop?

This editor starts with a copy of your first solution. If it is empty, copy your function from step 2. Add `def pair(n, seats):` outside `reserve`, aligned to the left. Group sizes are positive integers.

:::limited

Download the file. Show someone else how to change the rule. Ask them to test two successive calls and explain why the first result stays intact.

:::review
