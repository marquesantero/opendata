## Which queue will show the new ticket?

The official queue holds tickets A and B. A clerk wants to try adding C before confirming the booking. She writes `trial = queue` and is about to run `trial.append("C")`.

You’re watching the official queue at the next desk. Will you see C when she adds it to the trial?

:::predict

Add C in the diagram and check the list numbers. While C is still on screen, switch to `queue.copy()`. The diagram replays the steps from the start. Which setup keeps just A and B on your screen?

:::reference-map

With `trial = queue`, both names lead to the same list number. Each name holds a **reference** to that list. When the clerk calls `append` on `trial`, she’s changing the very list you see as `queue`. A change to the object itself is called a **mutation**.

## Follow the names

Run the starter code and step through to the assignment. Look for the `#` labels. The panel gives each mutable object it tracks a number. Matching numbers within a run mean you’re looking at the same object.

Try `queue.copy()` in the editor. Compare the numbers before adding C. Use `==` to compare the contents of the lists and `is` to find out whether both names refer to the same list.

:::alias

## Equal contents, same list?

Take out the `append` line for a moment. Can two lists hold the same tickets and still have different numbers in the panel? Put the line back and check that only the trial gets C.

:::review
