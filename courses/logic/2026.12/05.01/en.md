## The key to locker one

At the school library, every locker has a number. The first one is **1**. At the front desk you need to know whether you can hand out that key. A padlock means the locker is taken.

“Is it free?” only makes sense once you know which door to check. **position ← 1** stores the number of the first door under the name **position**. Storing a value this way is called **assignment**.

:::decision

## Find the first mistake

Select **Step** twice. The first line picks a position. The second tries to check the door. Compare the stored position with the numbers in the row.

Under **Your program**, correct the value to the right of the arrow on line one. Step again and watch which path the **If** takes. **Return** gives the answer and ends the program. Click the first door to try the other path. Then select **Test algorithm**.

:::lockers

## Two meanings of zero

The program returns **0** for “taken” and **1** for “free”. Zero is a valid answer here. The problem comes from using it as a door number.

:::count
