## Why did the original queue change?

A clerk tries an extra booking before confirming it. She writes `trial = queue` and then `trial.append("C")`. At the next desk, C already appears on the official list.

Assignment gave the same list a second name. That connection is a **reference**. The `append` method changes the list in place. We call that change a **mutation**.

:::predict

Add C to the trial. With the ticket still on screen, change the assignment to queue.copy(). Watch the number on each list. The diagram replays the operation from the start after each change.

:::reference-map

## Follow the names

Run before editing. Step to the assignment and look for the # labels. The panel numbers the mutable objects it observes. Matching numbers mean the same object in this run.

Try `queue.copy()` and compare the numbers before adding a ticket. For lists, `==` compares contents. `is` checks whether both references lead to one object.

:::alias

## Equal contents, same list?

Before adding C, can lists with identical codes have different numbers? Try temporarily removing the append line.

:::review
