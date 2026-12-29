## Are there any copies left?

Two schools want the same title from the island library. Before promising a delivery, the team needs to simulate a checkout. No books should leave the shelf during the quote.

Branch A has three copies and a school wants two. Can you tell the school what would be left without changing the inventory? Look up the branch in `{"A": 3, "B": 5}` and let a function work out the proposed balance.

:::predict

## Try a dry run

Accept the entire request if it is positive and fits. On refusal, return the original count. All inputs are integers and the opening count is valid.

The panel asks twice about the same branch. The second quote starts from the original count. Keep the calculation separate from the dictionary lookup. A **pure function** depends only on its arguments and changes nothing outside itself.

:::preview

## Who should keep the count?

Compare the two results in the first case. Now imagine actually checking out books and receiving a return later. Where would you keep the count between those calls?

:::review
