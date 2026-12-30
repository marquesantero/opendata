## Three products, how many orders?

The book and pencil case were bought together. Compare the three ways to store the data and find where that order ID appears twice. What changes when another order comes in? Add 1003 to the list to check.

:::collections

The list keeps order and duplicates. A **set** keeps one copy of each ID. `len` counts elements. In a **dictionary**, each key maps to a value. Here 1001 maps to store 007.

## How much work does one lookup take?

Finding 1003 takes three comparisons. Finding 1001 takes one. Run the code, then search for 9999 as well. It does not exist.

:::scan

The outer `for` picks a target. The inner loop goes through the orders. `+= 1` counts a comparison. `break` stops only the inner loop on a match.

## Is an index worth building?

Look up every order once. Compare 10, 100 and 1,000 orders by changing `n`. Keep index construction separate from lookups.

:::index

`range(n)` gives numbers from 0 to n − 1. The dictionary takes time and memory to build. A key lookup takes constant time on average. We count high-level operations. Wall time depends on the machine.

## Two stores claim the same order?

Assigning a second value to a dictionary key replaces the first. Make `index_by_id` reject a duplicate with `raise ValueError(key)`. The check supplies a conflict.

:::conflict

`raise` tells the caller the input violates a rule. Next we’ll record the problem and continue with the next row.
