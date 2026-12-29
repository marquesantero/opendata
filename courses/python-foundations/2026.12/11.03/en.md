## A test that still works tomorrow

A test written on Friday failed on Monday. It compared a fixed date with the day the computer ran the program.

To replay Friday’s checkout on Monday, let the test supply a function that always returns Friday’s date. The library can supply its usual clock when it runs the same code. Passing in the clock this way is an example of **dependency injection**.

:::predict

## Choose the checkout date

Use `from datetime import timedelta`. If today is a date, `today + timedelta(days=2)` advances two calendar days. A zero-day loan is due the same day. The tests use ISO dates in year-month-day order.

Call the clock just once. Return a date. The check calls .isoformat() on the result and prints the number of clock calls as well.

:::clock

## What if the clock changes?

Why store the date of a transaction before calculating both the due date and the receipt header?

:::review
