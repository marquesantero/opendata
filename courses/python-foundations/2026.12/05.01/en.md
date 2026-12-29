## Who gets the answer?

Two desks need the same balance calculation. In `def balance(free, request):`, the names in parentheses are **parameters**. An indented `return` ends the function and hands a value back to its caller.

Which number in `balance(8, 3)` is the seat count? You need the parameter order to tell. With `balance(request=3, free=8)`, the names do that work for you, even with the numbers in reverse order.

:::predict

## One calculation, two calls

Open **How the panel tests your function**. The panel already prints the return values. Write only the definition. Start the line under `def` with four spaces.

Imagine the second call with a request of zero. Its result should be the original number of free seats.

:::balance

## Two integers in the wrong order

Compare `balance(8, 3)` and `balance(3, 8)`. Both arguments are integers. How could you avoid swapping them?

:::review
