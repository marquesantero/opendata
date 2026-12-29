## Each shelf keeps its own count

A reader asks for two books. Shelf A has three copies and shelf B has one. You take both books from A. The next reader asks for two more from that same shelf. What should the system do?

Each shelf must keep its count between zero and its initial capacity, even after a request is refused. A rule that holds after every operation is called an **invariant**.

:::predict

## Follow a request in memory

Which shelf loses two books when you call `a.take(2)`? Python passes `a` as the method’s first argument, named `self` inside the method. That’s how `self._balance` finds the count for that particular shelf. Its `__init__` method set up the starting count with every copy available.

**Try it before fixing it**

Run the starter code and open the second case. Someone asks for three books when there are only two. On which line does the count go out of bounds? Select **Program** in the call list and compare `a` and `b`. The `__repr__` method helps you read the display. `Shelf(2/3)` means two of three copies are available.

**Turn down a request without changing the count**

Fix `take` and `give_back`. Each method receives an integer. Accept only positive quantities that keep the count within bounds. For a valid request, update the count and return `True`. Otherwise, return `False` and leave the shelf as it was.

:::shelves

## Who can change the count?

With `@property` you can read `a.balance` without calling a method with parentheses. This class only defines how to read the property. What happens if you try `a.balance = 50` after creating the shelf?

Now imagine someone changing `a._balance` directly. Which check in your methods would they bypass?

:::review
