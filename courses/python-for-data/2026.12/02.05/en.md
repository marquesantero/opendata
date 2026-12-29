## Does an empty visit count?

Three visits brought 8, 0 and 4 boxes. The transport team pays for every visit, including empty ones. The average per visit is the sum divided by the number of visits. Use `/` for division in Python.

:::check

## The first decimal place

Division with `/` can produce a fractional result. Python uses a decimal point in `4.0`. Floor division with `//` would discard the positive fraction. Try 9 boxes across two visits.

:::divide

## What if no one went out?

With an empty list, dividing by zero raises `ZeroDivisionError`. Our report will return `None` when there were no visits. A `return` inside the `if` exits the function before division.

:::empty

:::solve-empty

## Review the label

The dashboard shows 6 boxes for `[8, 0, 4]`. It divided 12 by 2.

:::predict
