## Seats and tickets

This time a group might have plenty of room on the ferry and still be turned away. The clerk has two questions to ask. Does the whole group fit? Do they have a **ticket**? Each answer is either yes or no, a kind of value programmers call a **Boolean**.

Take a group that fits but forgot its ticket. **AND** requires two yeses, so the group waits. **OR** would let them board with just one yes and also accepts two. **NOT** flips a single answer, turning “has a ticket” into “has no ticket.”

:::decision

## Try all four combinations

In the line, ✓ means ticketed and × means no ticket. Step forward until the rule fails, then replace **OR** with a condition that enforces both requirements. Open **Try a different line**, change a ticket and observe the next group.

:::crossing

## Build a truth table

Draw two columns for the questions and two for AND and OR. Fill in yes/yes, yes/no, no/yes and no/no. This complete list of possibilities is called a **truth table**.

:::count

:::review
