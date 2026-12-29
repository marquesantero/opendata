## One variable per question

Finding one key was enough last time. Today the library needs a **total**, so you’ll have to check every locker.

Imagine the first door is taken. Your **position** starts at 1 because that’s where you’ll look. Your **count** starts at 0 because you haven’t found a free locker yet. Which number should change after the first check?

:::decision

## When memory changes but the search stalls

In the editor, the first locker is free. Select **Go to end** before fixing anything. The program keeps counting the same free door. Since count keeps changing, the full memory never repeats. A second safeguard stops execution after 120 instructions.

Open **Follow a line** and choose line 5, which increases the count. Select **Restart** and then **Next visit** twice. What changed in memory? Write down the position on both visits.

Use **+ Instruction** at the end of **Repeat**, below both paths of the **If**. Choose **Assign**. Advance the position for both free and taken doors. If the line lands in the wrong section, undo and try another spot. After the fix, follow line 5 again and compare the positions with your notes.

:::lockers

## Check a different input

Set the row to five doors and mark all as taken. Before running, write down the final position and count. Run and check the two values separately.

:::count
