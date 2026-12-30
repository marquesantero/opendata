## How much did we sell in February?

Sales reported $450 for February and Finance reported $510. Before changing either report, run the two queries separately. Which date did each team use to decide what belongs in February?

:::metrics

Sales tracks eligible orders by purchase date. Finance tracks money in and out by posting date. Both reports say February, yet different dates decide which rows belong there.

## The order came in January. What about the payment?

Trace order 1002. Find its purchase date, posting ID, payment date and amount. Which January report includes it?

:::dates

$80 goes into January sales and February cash. Purchase dates help measure demand. Posting dates answer how much arrived in the bank.

## Can one order move cash twice?

Order 1001 was paid and later partially refunded. This query shows inflows only. Remove the amount filter to see both postings. How much cash remains from this order?

:::refund

This order leaves $100 in cash. Farol records refunds on their posting date and keeps gross sales in January. A measure such as sales net of returns would need its own rule.

## Could a colleague repeat your calculation?

Write down both definitions. Pick the grain and date for each measure. In your notes record the filter, sign convention, cutoff and approver. Check both totals through February 9.

:::keys

:::totals

This agreement is a **metric contract**. Dates use the store’s local days. Open the setup SQL to inspect the tables beginning with f_. In this scenario all orders were known by the 8th and E09 arrived on the 9th.

:::model-contract-note
