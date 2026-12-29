## One shelf cannot lend for another

At the desk a quote has become a real transaction. After each checkout the next request must see the updated balance. It must stay between zero and the initial capacity. A condition that must remain true after every operation is an **invariant**.

The `__init__` method sets up each new shelf. In `a.take(1)`, Python supplies the shelf itself as the first argument. By convention we call that argument self.

:::predict

## Keep the count on each shelf

The editor already separates the internal count from the public view. With `@property`, you can read `a.balance` without parentheses. Direct assignment fails because the property has no setter.

Repair the two methods. Each takes an integer quantity and returns True on success or False on refusal. Check before changing anything. Starting capacity is a nonnegative integer.

The `__repr__` method controls how a shelf appears in the panel. Read Shelf(2/3) as two available copies out of three. After running, select the first case and step through the first checkout. Select Program in the call stack to see both shelves, a and b, in memory.

:::shelves

## An outside edit

Try assigning to `a.balance` after creating a shelf. Why does an internal field still require care from maintainers?

:::review
