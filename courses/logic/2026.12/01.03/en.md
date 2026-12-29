## A value that changes

Picture a board with three fields. **Capacity** is the number of seats. **On board** counts passengers. **Free** shows how many more seats we can offer. The values at one moment form the **state**.

A **variable** names a value we can update. Read `free ← free − group` like this. Take the previous value of free, subtract the group size and store the result in free.

:::count

## Look before and after

Step forward until B boards. Step back once and compare the three numbers. Which one stayed the same?

:::crossing

:::decision

## A quick way to find mistakes

At every step of this process, `on board + free = capacity`. A relationship that must stay true is an **invariant**. You can use it as a quick check.

:::invariant
