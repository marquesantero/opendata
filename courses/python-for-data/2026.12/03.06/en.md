## Yesterday’s file arrived today

The March report uses the delivery date. The file arrived on **April 1, 2026**. Dates are stored in year, month, day order using the ISO format `2026-03-31`.

:::days

:::check

## The month changed

The line `from datetime import date` brings in Python’s date tool. `date.fromisoformat` converts ISO text to a date. Subtracting two dates gives a time interval. Use `.days` to read the number of days.

:::elapsed

## Include the final day

The operator `<=` means “less than or equal to”. Write `start <= day <= end` to include both endpoints. Compare the code with this rule.

:::march

## A test worth keeping

Choose a record that would fail if someone removed equality at the upper boundary.

:::predict
