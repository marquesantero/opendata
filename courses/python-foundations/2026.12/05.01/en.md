## Who gets the answer?

Two desks need the same balance calculation. In `def balance(free, request):`, the names in parentheses are **parameters**. An indented `return` ends the function and hands a value back to its caller.

In `balance(8, 3)`, position matches 8 with free. In `balance(request=3, free=8)`, each argument names its parameter.

:::predict

## One calculation, two calls

Open **How the panel tests your function**. The panel already prints the return values. Write only the definition. Start the line under `def` with four spaces.

Imagine the second call with a request of zero. Its result should be the original number of free seats.

:::balance

## Two integers in the wrong order

Compare `balance(8, 3)` and `balance(3, 8)`. Both arguments are integers. How could you avoid swapping them?

:::review
