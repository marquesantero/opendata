## A value that changes

Picture a board with three fields. **Capacity** is the number of seats. **On board** counts passengers. **Free** shows how many more seats we can offer. The values at one moment form the **state**.

A **variable** names a value we can update. In `free ← free − group`, start on the right of the arrow. Subtract the group size from the number of free seats. The arrow tells you where to store the result. It replaces the previous value of `free`.

:::count

## Look before and after

Step forward until B boards. Step back once and compare the three numbers. Which one stayed the same?

:::crossing

:::decision

## A quick way to find mistakes

At every step of this process, `on board + free = capacity`. A relationship that must stay true is an **invariant**. You can use it as a quick check.

:::invariant
