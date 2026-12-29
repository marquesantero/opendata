## A backpack and a guitar

A student needs neighboring lockers for a backpack and a guitar. Doors 1, 3 and 4 are free. Door 2 is taken. We have three openings but only one adjacent pair. A stretch with no gaps is **contiguous**.

Door 1 counts toward the total. Can it help you put the backpack next to the guitar? Walk along the four doors and record how many free lockers in a row you’ve seen since the last occupied one.

:::decision

## The first door in the stretch

Step to door 2 and check what happened to count. Fix the **No** branch of the first **If**. Compare the answer with the pair you picked.

Read **count ≥ request** as “is the count greater than or equal to the number of lockers requested?” If so, we have enough space.

When count reaches the request, position points to the last door in the stretch. To get back to the first, use **position − count + 1**. At door 4 with two consecutive openings, that gives 4 − 2 + 1 = 3. Try requests for one and three lockers too.

:::lockers

## Both ends count

A family needs three adjacent lockers. The first stretch that fits ends at door 7. Draw the three doors and label them.

:::count
