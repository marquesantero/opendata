## One variable per question

Now the desk needs the **total** number of available keys. Position tells us which door we are checking. Count tracks how many free doors we have found. Start at position 1 with count 0. For the first question, imagine a row where locker 1 is taken.

:::decision

## When memory changes but the search stalls

In the editor, the first locker is free. Select **Go to end** before fixing anything. The program keeps counting the same free door. Since count keeps changing, the full memory never repeats. A second safeguard stops execution after 120 instructions.

Open **Follow a line** and choose line 5, which increases the count. Select **Restart** and then **Next visit** twice. What changed in memory? Write down the position on both visits.

Use **+ Instruction** at the end of **Repeat**, below both paths of the **If**. Choose **Assign**. Advance the position for both free and taken doors. If the line lands in the wrong section, undo and try another spot. After the fix, follow line 5 again and compare the positions with your notes.

:::lockers

## Check a different input

Set the row to five doors and mark all as taken. Before running, write down the final position and count. Run and check the two values separately.

:::count
