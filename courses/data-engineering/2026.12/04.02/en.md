## What does one row represent?

Follow a purchase with multiple items or cash entries. Select each fact in the diagram. What identifies one row in each table? Run the query and compare the row count with the distinct key count.

:::grain

The **grain** defines one row. A fact table records what happened. A dimension describes context such as store or day. Multiple facts can share dimensions while using dates in different roles.

## How did $120 turn into $480?

Order 1001 has two items and two postings. Inspect the pairs and then sum the amounts. How many times did the order total appear?

:::pairs

Every pair repeats $120. Net cash also doubles to $200. Order ID alone does not identify a row on either side of this join.

## How can we align all three amounts?

Read both queries inside WITH. Each summarizes one fact by order. Find the final SELECT and compare sales, lines and cash for 1001.

:::facts

The $70 book and $50 case explain the sale. The refund explains the $20 cash gap. Use lines to break down products. The payment record cannot tell you which product was refunded.

## A new store is missing from the directory

We added a $35 order from store 009. An inner join hides it. Change JOIN to LEFT JOIN and keep the sale under temporary key ?. How will you find it later?

:::unknown

Key ? points to the unknown member. Keep 009 and 1011 to retry once the directory catches up and monitor pending amounts. If only known stores are allowed, quarantine the row and disclose the amount held back.
