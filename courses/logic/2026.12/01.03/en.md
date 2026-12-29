## A value that changes

Someone takes over at the dock halfway through boarding. What would they need to see on the board to pick up where you left off? The ferry’s **capacity**, the passengers **on board** and the seats still **free** tell them the current **state** of boarding.

Say two people board when six seats are free. You erase the 6 under `free` and write 4. We call `free` a **variable** because its value can change as we go.

Read `free ← free − group` from the right. Use the old seat count to work out the new one, then store the result where the arrow points.

:::count

## Look before and after

Step forward until B boards. Step back once and compare the three numbers. Which one stayed the same?

:::crossing

:::decision

## A quick way to find mistakes

At every step of this process, `on board + free = capacity`. A relationship that must stay true is an **invariant**. You can use it as a quick check.

:::invariant
