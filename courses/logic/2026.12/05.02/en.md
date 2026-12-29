## The first available key

Today we can hand out any available key, starting with the lowest number. **While position is in range** asks a question before each pass. If the answer is yes, the program runs the instructions inside **Repeat** and returns to the question.

Suppose lockers 1 and 2 are taken and locker 3 is free. How does the program know to move on after checking the first door? Watch **position** every time the search finds an occupied locker.

:::count

## A loop that goes nowhere

Select **Go to end**. Open the history and compare the two steps that reached the same line with identical memory. The program would repeat this sequence forever. The editor stops the cycle for safety.

Inside **Repeat**, below the **If** block, fix the assignment that keeps the position unchanged. Use **Play** and **Pause** to follow the memory. **position ← position + 1** reads the old value, adds one and only then stores the new value.

:::lockers

## Past the last door

Imagine three occupied doors. After the third, position becomes 4. The **While** test fails. Only now does the program reach **Return 0** outside the loop.

:::decision
